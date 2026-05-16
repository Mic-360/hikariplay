<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { getEntry, isResumable } from '$lib/continueWatching.js';
  import { getPosterClient } from '$lib/poster.js';
  import ErrorState from '$lib/components/ErrorState.svelte';
  import { gsap } from '$lib/gsap.js';

  let { data } = $props();

  const video = $derived(data.video);

  let copied = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;

  let posterUrl = $state<string | null>(null);

  // Build absolute URL so VLC can resolve it from outside the browser tab.
  const absoluteUrl = $derived(
    typeof location !== 'undefined'
      ? new URL(video.streamUrl, location.href).href
      : video.streamUrl,
  );

  // VLC mobile deep-link (iOS / Android both honor `vlc://`).
  const vlcUrl = $derived(`vlc://${absoluteUrl}`);

  let videoEl = $state<HTMLVideoElement | null>(null);
  let lastSave = 0;

  let videoKey = $state(0);
  let playbackFailed = $state(false);
  let playbackErrorKind = $state<'codec' | 'quota' | 'generic'>('generic');

  let currentTime = $state(0);
  let duration = $state(0);

  // ─── Codec detection from filename ────────────────────────────
  // HEVC/x265/H.265 are NOT natively supported by most browsers (only Safari
  // on Apple hardware). Detect early so we can skip the <video> attempt and
  // jump straight to VLC handoff with an informative message.
  const HEVC_PATTERN = /\b(?:hevc|h\.?265|x\.?265)\b/i;
  const isLikelyHEVC = $derived(HEVC_PATTERN.test(video.name));

  // If HEVC is detected, we don't even bother with browser playback — go
  // straight to the "use VLC" state.  The user can still click "Try anyway"
  // to attempt native playback (some Safari+hardware combos handle it).
  let forceVlcMode = $state(false);

  function buildSubtitle(): string {
    if (video.type === 'anime' && video.episode != null) {
      const s = video.season ?? 1;
      return `S${s.toString().padStart(2, '0')} · E${video.episode.toString().padStart(2, '0')}`;
    }
    if (video.type === 'movie' && video.year != null) {
      return String(video.year);
    }
    return '';
  }

  const subtitle = $derived(buildSubtitle());
  const typeLabel = $derived(video.type === 'anime' ? 'Anime' : 'Movie');

  function fmtTime(s: number): string {
    if (!Number.isFinite(s) || s < 0) return '00:00';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    const mm = m.toString().padStart(2, '0');
    const ss = sec.toString().padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  async function copyStreamUrl() {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      copied = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => (copied = false), 2000);
    } catch {
      // clipboard denied — silently fail
    }
  }

  function handleLoadedMetadata() {
    if (!videoEl) return;
    duration = videoEl.duration;
    const entry = getEntry(video.id);
    if (entry && isResumable(entry)) {
      videoEl.currentTime = entry.progress;
    }
  }

  function handleTimeUpdate() {
    if (!videoEl) return;
    currentTime = videoEl.currentTime;
    const now = Date.now();
    if (now - lastSave > 3000) {
      lastSave = now;
      cwStore.set(video.id, videoEl.currentTime, videoEl.duration);
    }
  }

  function handleEnded() {
    cwStore.remove(video.id);
  }

  function handlePause() {
    if (!videoEl) return;
    cwStore.set(video.id, videoEl.currentTime, videoEl.duration);
  }

  function handleBeforeUnload() {
    if (!videoEl) return;
    cwStore.set(video.id, videoEl.currentTime, videoEl.duration);
  }

  async function handleVideoError() {
    playbackFailed = true;
    // Fast path: if the filename explicitly marks it as HEVC, assume codec issue.
    if (isLikelyHEVC) {
      playbackErrorKind = 'codec';
      return;
    }

    // Otherwise, we need to distinguish between a real codec issue (server returned 200/206 but browser can't play it)
    // and a server/network issue (Google Drive blocked the request, 500 error, 503 quota, etc).
    try {
      const res = await fetch(video.streamUrl, { method: 'HEAD' });
      if (!res.ok) {
        if (res.status === 503) {
          playbackErrorKind = 'quota';
        } else {
          playbackErrorKind = 'generic'; // Could be 500, 502, 404, etc.
        }
        return;
      }
    } catch (e) {
      // Network failed entirely
      playbackErrorKind = 'generic';
      return;
    }

    if (videoEl?.error) {
      const code = videoEl.error.code;
      // MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED = 4
      // MediaError.MEDIA_ERR_DECODE = 3
      if (code === 4 || code === 3) {
        playbackErrorKind = 'codec';
      } else {
        playbackErrorKind = 'generic';
      }
    }
  }

  function retryPlayback() {
    playbackFailed = false;
    playbackErrorKind = 'generic';
    forceVlcMode = false;
    videoKey++;
  }

  function tryAnywayInBrowser() {
    forceVlcMode = false;
    videoKey++;
  }

  const progressPct = $derived(duration > 0 ? Math.round((currentTime / duration) * 100) : 0);

  // Computed error strings for different error kinds
  const errorTitle = $derived(
    playbackErrorKind === 'codec'
      ? 'Unsupported codec'
      : playbackErrorKind === 'quota'
        ? 'Drive limit reached'
        : 'Playback failed',
  );

  const errorMessage = $derived(
    playbackErrorKind === 'codec'
      ? 'This file uses HEVC/x265 which most browsers cannot decode. Use VLC or re-encode to H.264 for browser playback.'
      : playbackErrorKind === 'quota'
        ? 'Google Drive is rate-limiting this file. The stream will resume when the quota resets — or open in VLC now.'
        : 'The browser refused this codec. Open it in VLC instead — the buttons below have you covered.',
  );

  let gsapCleanup: (() => void) | null = null;

  onMount(() => {
    cwStore.load();
    window.addEventListener('beforeunload', handleBeforeUnload);

    getPosterClient(video).then((r) => {
      if (r.url) posterUrl = r.url;
    });

    // Auto-enter VLC mode for HEVC files
    if (isLikelyHEVC) {
      forceVlcMode = true;
    }

    // GSAP entrance animations
    const ctx = gsap.context(() => {
      // Breadcrumb fade
      gsap.from('.watch-breadcrumb', {
        y: -16,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
      });

      // Header entrance
      gsap.from('.watch-header', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        delay: 0.1,
        ease: 'power3.out',
      });

      // Player scale-in
      gsap.from('.watch-player', {
        scale: 0.94,
        opacity: 0,
        y: 24,
        duration: 1,
        delay: 0.2,
        ease: 'power3.out',
      });

      // Sidebar slide
      gsap.from('.watch-sidebar', {
        x: 40,
        opacity: 0,
        duration: 0.8,
        delay: 0.35,
        ease: 'power3.out',
      });

      // Action bar scroll reveal
      gsap.from('.watch-actions', {
        y: 48,
        opacity: 0,
        scale: 0.97,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.watch-actions',
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });
    gsapCleanup = () => ctx.revert();
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    }
    if (copyTimer) clearTimeout(copyTimer);
    gsapCleanup?.();
  });
</script>

<svelte:head>
  <title>{video.parsedTitle} — HikariPlay</title>
  <meta name="description" content="Watch {video.parsedTitle} in the HikariPlay private projection room." />
</svelte:head>

<div aria-hidden="true" class="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
  <div
    class="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-screen blur-sm scale-105"
    style="background-image: url('/generated/hikari-hero-cinema.png');"
  ></div>
  <div class="absolute inset-0 bg-bg/86"></div>
</div>

<!-- ─── BACKDROP — blurred poster behind everything ────────── -->
{#if posterUrl}
  <div aria-hidden="true" class="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <img
      src={posterUrl}
      alt=""
      class="absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-30"
    />
    <div class="absolute inset-0 bg-bg/82"></div>
  </div>
{/if}

<div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-16">

  <!-- Breadcrumb -->
  <div class="watch-breadcrumb flex items-center gap-3 text-[0.72rem] tracking-[0.18em] uppercase font-mono text-muted mb-8 flex-wrap">
    <a href="/" class="hover:text-accent transition-colors">光 Home</a>
    <span class="opacity-50">／</span>
    <a href="/gallery" class="hover:text-accent transition-colors">棚 Library</a>
    <span class="opacity-50">／</span>
    <span class="text-text/80 truncate">再生 Now Playing</span>
  </div>

  <!-- Header strip -->
  <header class="watch-header grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7 items-end">
    <div class="lg:col-span-9">
      <div class="flex items-center gap-3 mb-3 flex-wrap">
        <span class="kbd-tag text-accent">● Now Playing</span>
        <span class="kbd-tag">{typeLabel}</span>
        {#if subtitle}
          <span class="kbd-tag text-text/70">{subtitle}</span>
        {/if}
        {#if isLikelyHEVC}
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.65rem] font-mono tracking-widest uppercase bg-amber-500/15 text-amber-400 border border-amber-500/25">
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 1L1 14h14L8 1z" stroke="currentColor" stroke-width="1.4" fill="none"/>
              <path d="M8 6v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              <circle cx="8" cy="12" r="0.8" fill="currentColor"/>
            </svg>
            HEVC · VLC required
          </span>
        {/if}
      </div>
      <h1 class="apple-title font-sans text-4xl sm:text-5xl lg:text-7xl font-semibold max-w-5xl">
        {video.parsedTitle}
      </h1>
    </div>
    <div class="lg:col-span-3 lg:text-right">
      <p class="kbd-tag mb-1">Reel ID</p>
      <p class="font-mono text-sm text-text/80 break-all">{video.id.slice(0, 18)}…</p>
    </div>
  </header>

  <!-- Projection room -->
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
    <!-- Player column -->
    <div class="watch-player lg:col-span-9">
      <div aria-hidden="true" class="filmstrip h-3"></div>

      <div class="vignette relative bg-black border-x border-white/10 rounded-[1.75rem] overflow-hidden shadow-[0_40px_120px_-60px_rgba(0,0,0,0.95)]">
        {#if forceVlcMode}
          <!-- HEVC detected: skip browser playback entirely -->
          <div class="aspect-video flex items-center justify-center p-6">
            <div class="flex flex-col items-center justify-center px-8 py-16 gap-5 text-center max-w-lg mx-auto">
              <span aria-hidden="true" class="font-serif italic text-7xl text-amber-400/80 leading-none" style="text-shadow: 0 0 28px rgba(245, 158, 11, 0.35);">
                符
              </span>

              <div class="flex flex-col gap-2">
                <p class="font-sans text-3xl font-semibold tracking-[-0.06em] text-text leading-tight">
                  HEVC / x265 detected
                </p>
                <p class="text-sm text-muted leading-relaxed max-w-md">
                  This file is encoded with <strong class="text-text/90">HEVC (H.265)</strong> which most browsers can't decode natively.
                  Use VLC for instant playback, or re-encode to H.264 for browser support.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3 mt-3">
                <a href={vlcUrl} class="btn-accent" rel="noopener">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="currentColor" />
                  </svg>
                  Open in VLC
                </a>
                <button onclick={tryAnywayInBrowser} type="button" class="btn-ghost">
                  Try browser anyway
                </button>
              </div>
            </div>
          </div>
        {:else if !playbackFailed}
          {#key videoKey}
            <!-- svelte-ignore a11y_media_has_caption -->
            <video
              bind:this={videoEl}
              controls
              preload="metadata"
              src={video.streamUrl}
              poster={posterUrl ?? undefined}
              class="block w-full aspect-video bg-black relative z-[2]"
              onloadedmetadata={handleLoadedMetadata}
              ontimeupdate={handleTimeUpdate}
              onended={handleEnded}
              onpause={handlePause}
              onerror={handleVideoError}
            ></video>
          {/key}
        {:else}
          <div class="aspect-video flex items-center justify-center p-6">
            <div class="flex flex-col items-center justify-center px-8 py-16 gap-5 text-center max-w-lg mx-auto">
              <span aria-hidden="true" class="font-serif italic text-7xl leading-none {playbackErrorKind === 'codec' ? 'text-amber-400/70' : 'text-accent/70 glow-vermilion'}">
                {playbackErrorKind === 'codec' ? '符' : playbackErrorKind === 'quota' ? '限' : '断'}
              </span>

              <div class="flex flex-col gap-2">
                <p class="font-sans text-3xl font-semibold tracking-[-0.06em] text-text leading-tight">{errorTitle}</p>
                <p class="text-sm text-muted leading-relaxed">{errorMessage}</p>
              </div>

              <div class="flex flex-wrap items-center gap-3 mt-2">
                {#if playbackErrorKind === 'codec'}
                  <a href={vlcUrl} class="btn-accent" rel="noopener">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="currentColor" />
                    </svg>
                    Open in VLC
                  </a>
                {/if}
                <button onclick={retryPlayback} class="btn-ghost">Try again</button>
              </div>
            </div>
          </div>
        {/if}

        <!-- HUD strip beneath video -->
        <div class="bg-bg/82 backdrop-blur-xl border-t border-white/10 px-4 py-2.5 flex items-center gap-4 font-mono text-[0.7rem] tracking-widest text-text/80 relative z-[2]">
          <span class="text-accent">REEL</span>
          <span>{fmtTime(currentTime)}</span>
          <div class="flex-1 h-1 rounded-full bg-white/12 relative overflow-hidden">
            <div class="absolute inset-y-0 left-0 rounded-full bg-accent" style:width="{progressPct}%"></div>
          </div>
          <span class="text-text/60">{fmtTime(duration)}</span>
          <span class="hidden sm:inline text-muted">{progressPct.toString().padStart(2, '0')}%</span>
        </div>
      </div>

      <div aria-hidden="true" class="filmstrip h-3"></div>

      <!-- Action bar -->
      <section class="watch-actions mt-8 card-surface p-5 sm:p-6 rounded-[2rem]">
        <div class="flex items-center gap-3 mb-4">
          <span class="kbd-tag text-accent">External projection</span>
          <span class="h-px flex-1 anime-hairline"></span>
          <span class="kbd-tag">VLC handoff</span>
        </div>

        <p class="text-text/85 mb-5 max-w-2xl leading-relaxed text-lg font-light">
          For 4K rips, exotic codecs, or just bigger sound — hand the stream to a real player.
        </p>

        <div class="flex flex-wrap items-center gap-3 mb-5">
          <a href={vlcUrl} class="btn-accent" rel="noopener">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="currentColor" />
            </svg>
            Play in VLC
          </a>

          <button onclick={copyStreamUrl} type="button" class="btn-ghost">
            {#if copied}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2.5 7.5L6 11L12 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              Copied to clipboard
            {:else}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3" />
                <path d="M3 10H2.5A1.5 1.5 0 0 1 1 8.5V2.5A1.5 1.5 0 0 1 2.5 1H8.5A1.5 1.5 0 0 1 10 2.5V3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
              </svg>
              Copy stream URL
            {/if}
          </button>

          <span class="kbd-tag ml-auto hidden md:inline">
            ↳ paste into VLC ▸ Open Network Stream
          </span>
        </div>

        <!-- URL display -->
        <label class="block">
          <span class="kbd-tag">Stream URL</span>
          <div class="mt-1.5 flex items-stretch rounded-2xl border border-white/10 bg-bg/65 overflow-hidden">
            <code class="flex-1 px-3 py-2.5 font-mono text-[0.72rem] text-text/90 break-all leading-relaxed">
              {absoluteUrl}
            </code>
            <button
              type="button"
              onclick={copyStreamUrl}
              class="px-3 border-l border-white/10 text-muted hover:text-accent hover:bg-white/8 transition-colors shrink-0"
              aria-label="Copy URL"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3" />
                <path d="M3 10H2.5A1.5 1.5 0 0 1 1 8.5V2.5A1.5 1.5 0 0 1 2.5 1H8.5A1.5 1.5 0 0 1 10 2.5V3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        </label>
      </section>
    </div>

    <!-- Metadata sidebar -->
    <aside class="watch-sidebar lg:col-span-3 lg:pl-2">
      <div class="card-surface p-5 rounded-[2rem]">
        <p class="kbd-tag mb-4">Programme notes</p>

        <dl class="divide-y divide-white/10 text-sm">
          <div class="py-3 flex items-baseline justify-between gap-3">
            <dt class="kbd-tag">Type</dt>
            <dd class="text-text/90 font-sans">{typeLabel}</dd>
          </div>
          {#if video.type === 'anime'}
            <div class="py-3 flex items-baseline justify-between gap-3">
              <dt class="kbd-tag">Season</dt>
              <dd class="text-text/90 font-mono">S{(video.season ?? 1).toString().padStart(2, '0')}</dd>
            </div>
            {#if video.episode != null}
              <div class="py-3 flex items-baseline justify-between gap-3">
                <dt class="kbd-tag">Episode</dt>
                <dd class="text-text/90 font-mono">E{video.episode.toString().padStart(2, '0')}</dd>
              </div>
            {/if}
          {/if}
          {#if video.year != null}
            <div class="py-3 flex items-baseline justify-between gap-3">
              <dt class="kbd-tag">Year</dt>
              <dd class="text-text/90 font-mono">{video.year}</dd>
            </div>
          {/if}
          <div class="py-3 flex items-baseline justify-between gap-3">
            <dt class="kbd-tag">Source</dt>
            <dd class="text-text/90 font-mono">Drive</dd>
          </div>
          {#if isLikelyHEVC}
            <div class="py-3 flex items-baseline justify-between gap-3">
              <dt class="kbd-tag">Codec</dt>
              <dd class="text-amber-400 font-mono text-xs">HEVC / x265</dd>
            </div>
          {/if}
          <div class="py-3">
            <dt class="kbd-tag mb-1">Path</dt>
            <dd class="text-text/80 font-mono text-[0.72rem] break-all leading-relaxed">{video.path || '/'}</dd>
          </div>
          <div class="py-3">
            <dt class="kbd-tag mb-1">Filename</dt>
            <dd class="text-text/70 font-mono text-[0.7rem] break-all leading-relaxed">{video.name}</dd>
          </div>
        </dl>

        <a href="/gallery" class="btn-ghost w-full justify-center mt-5">
          ← Back to gallery
        </a>
      </div>

      <!-- Decorative tategaki strip -->
      <div class="hidden lg:flex justify-end mt-6 pr-1">
        <span class="tategaki font-serif italic text-2xl text-accent/70">
          上映中 · 光
        </span>
      </div>
    </aside>
  </div>
</div>
