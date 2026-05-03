<script lang="ts">
  import { onMount } from 'svelte';
  import { getPosterClient } from '$lib/poster.js';
  import type { Video } from '$lib/types.js';

  let {
    video,
    progressPct,
    index,
  }: { video: Video; progressPct?: number; index?: number } = $props();

  let posterUrl = $state<string | null>(null);
  let posterLoaded = $state(false);
  let posterFailed = $state(false);

  function buildSubtitle(v: Video): string {
    if (v.type === 'anime' && v.episode != null) {
      const s = v.season ?? 1;
      return `S${s.toString().padStart(2, '0')} · E${v.episode.toString().padStart(2, '0')}`;
    }
    if (v.type === 'movie' && v.year != null) {
      return String(v.year);
    }
    return '';
  }

  const subtitle = $derived(buildSubtitle(video));

  const catalogNo = $derived(
    index != null
      ? `N°${(index + 1).toString().padStart(3, '0')}`
      : `N°${video.id.slice(-3).toUpperCase()}`,
  );

  const typeLabel = $derived(video.type === 'anime' ? 'ANIME' : 'FILM');

  onMount(() => {
    getPosterClient(video).then((result) => {
      if (result.url) {
        posterUrl = result.url;
      } else {
        posterFailed = true;
      }
    });
  });
</script>

<a
  href="/watch/{video.id}"
  class="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
  aria-label={video.parsedTitle}
>
  <div class="relative w-full aspect-[2/3] bg-surface-2 overflow-hidden border border-border group-hover:border-accent transition-colors duration-300">
    {#if posterUrl && !posterFailed}
      {#if !posterLoaded}
        <div class="absolute inset-0 animate-pulse bg-surface-2"></div>
      {/if}
      <img
        src={posterUrl}
        alt={video.parsedTitle}
        loading="lazy"
        decoding="async"
        class="absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.04]"
        class:opacity-0={!posterLoaded}
        class:opacity-100={posterLoaded}
        onload={() => (posterLoaded = true)}
        onerror={() => { posterFailed = true; posterUrl = null; }}
      />
    {:else if !posterFailed && !posterUrl}
      <div class="absolute inset-0 animate-pulse bg-surface-2"></div>
    {:else}
      <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-2 to-bg">
        <span class="font-serif italic text-6xl text-accent/40 select-none" aria-hidden="true">光</span>
        <span class="kbd-tag">No poster</span>
      </div>
    {/if}

    <!-- Catalog tag -->
    <div class="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-bg/80 backdrop-blur-sm px-1.5 py-0.5">
      <span class="font-mono text-[0.6rem] tracking-[0.18em] text-accent">{catalogNo}</span>
    </div>

    <!-- Type badge -->
    <div class="absolute top-2 right-2 z-10">
      <span class="font-mono text-[0.55rem] tracking-[0.22em] px-1.5 py-0.5 bg-text/90 text-bg">
        {typeLabel}
      </span>
    </div>

    <!-- Hover gradient -->
    <div class="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-300 pointer-events-none"></div>

    <!-- Hover play affordance -->
    <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
      <div class="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-[0_0_30px_rgba(255,59,47,0.7)]">
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="#0a0908" />
        </svg>
      </div>
    </div>

    <!-- Title overlay -->
    <div class="absolute inset-x-0 bottom-0 p-2.5 z-10">
      <p class="font-serif italic text-lg leading-tight text-text line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
        {video.parsedTitle}
      </p>
      {#if subtitle}
        <p class="font-mono text-[0.62rem] tracking-[0.14em] text-text/70 mt-1">{subtitle}</p>
      {/if}
    </div>

    {#if progressPct != null}
      <div class="absolute inset-x-0 bottom-0 h-[3px] bg-bg/70 z-20">
        <div class="h-full bg-accent" style:width="{progressPct}%"></div>
      </div>
    {/if}
  </div>
</a>
