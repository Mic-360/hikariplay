<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { getEntry, isResumable } from '$lib/continueWatching.js';
  import { getPosterClient } from '$lib/poster.js';
  import ErrorState from '$lib/components/ErrorState.svelte';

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

  let currentTime = $state(0);
  let duration = $state(0);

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

  async function copyStreamUrl() {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      copied = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied = false;
      }, 2000);
    } catch {
      // clipboard access denied — silently fail
    }
  }

  function handleLoadedMetadata() {
    if (!videoEl) return;
    const entry = getEntry(video.id);
    if (entry && isResumable(entry)) {
      videoEl.currentTime = entry.progress;
    }
  }

  function handleTimeUpdate() {
    if (!videoEl) return;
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

  function handleVideoError() {
    playbackFailed = true;
  }

  function retryPlayback() {
    playbackFailed = false;
    videoKey++;
  }

  onMount(() => {
    cwStore.load();
    window.addEventListener('beforeunload', handleBeforeUnload);
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    }
    if (copyTimer) clearTimeout(copyTimer);
  });
</script>

<div class="px-4 sm:px-6 py-8 max-w-5xl mx-auto">
  <!-- Back link -->
  <a
    href="/"
    class="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors mb-6"
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M9 2L4 7L9 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    Library
  </a>

  <!-- Title -->
  <div class="mb-5">
    <h1 class="text-2xl font-semibold tracking-tight text-text leading-snug">
      {video.parsedTitle}
    </h1>
    {#if subtitle}
      <p class="text-sm text-muted mt-1">{subtitle}</p>
    {/if}
  </div>

  <!-- Video player or error -->
  {#if !playbackFailed}
    <div class="rounded-xl overflow-hidden border border-border bg-black">
      {#key videoKey}
        <!-- svelte-ignore a11y_media_has_caption -->
        <video
          bind:this={videoEl}
          controls
          preload="none"
          src={video.streamUrl}
          class="w-full aspect-video bg-black"
          onloadedmetadata={handleLoadedMetadata}
          ontimeupdate={handleTimeUpdate}
          onended={handleEnded}
          onpause={handlePause}
          onerror={handleVideoError}
        ></video>
      {/key}
    </div>
  {:else}
    <ErrorState
      title="Playback failed"
      message="The video couldn't play in this browser. Try VLC."
      onRetry={retryPlayback}
    />
  {/if}

  <!-- Footer actions — always visible -->
  <div class="mt-5 flex flex-col gap-3">
    <div class="flex items-center gap-3">
      <button
        onclick={copyStreamUrl}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-accent text-bg hover:shadow-[0_0_12px_var(--color-accent)] transition-shadow duration-200"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3" />
          <path d="M3 10H2.5A1.5 1.5 0 0 1 1 8.5V2.5A1.5 1.5 0 0 1 2.5 1H8.5A1.5 1.5 0 0 1 10 2.5V3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
        </svg>
        {copied ? 'Copied!' : 'Copy URL for VLC'}
      </button>
    </div>

    <div class="mt-1">
      <code class="block text-xs text-muted font-mono break-all leading-relaxed">
        {absoluteUrl}
      </code>
    </div>
  </div>
</div>
