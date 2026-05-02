<script lang="ts">
  import { onMount } from 'svelte';
  import { getPosterClient } from '$lib/poster.js';
  import type { Video } from '$lib/types.js';

  let { video, progressPct }: { video: Video; progressPct?: number } = $props();

  let posterUrl = $state<string | null>(null);
  let posterLoaded = $state(false);
  let posterFailed = $state(false);

  function buildSubtitle(v: Video): string {
    if (v.type === 'anime' && v.episode != null) {
      const s = v.season ?? 1;
      return `S${s.toString().padStart(2, '0')}E${v.episode.toString().padStart(2, '0')}`;
    }
    if (v.type === 'movie' && v.year != null) {
      return String(v.year);
    }
    return '';
  }

  const subtitle = $derived(buildSubtitle(video));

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
  class="group block rounded-lg overflow-hidden focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02]"
  aria-label={video.parsedTitle}
>
  <!-- Poster (2:3 aspect ratio) -->
  <div class="relative w-full aspect-[2/3] bg-surface-2 rounded-lg overflow-hidden">
    {#if posterUrl && !posterFailed}
      <!-- Skeleton pulse shown until image loads -->
      {#if !posterLoaded}
        <div class="absolute inset-0 animate-pulse bg-surface-2"></div>
      {/if}
      <img
        src={posterUrl}
        alt={video.parsedTitle}
        loading="lazy"
        decoding="async"
        class="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
        class:opacity-0={!posterLoaded}
        class:opacity-100={posterLoaded}
        onload={() => (posterLoaded = true)}
        onerror={() => { posterFailed = true; posterUrl = null; }}
      />
    {:else if !posterFailed && !posterUrl}
      <!-- Loading skeleton -->
      <div class="absolute inset-0 animate-pulse bg-surface-2"></div>
    {:else}
      <!-- Fallback: no poster found -->
      <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-2">
        <span class="text-3xl text-muted opacity-40 select-none" aria-hidden="true">光</span>
      </div>
    {/if}

    <!-- Hover sheen overlay -->
    <div
      class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
    ></div>

    <!-- Play affordance on hover -->
    <div
      class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
    >
      <div class="w-10 h-10 rounded-full bg-accent/90 flex items-center justify-center shadow-[0_0_16px_var(--color-accent)]">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="#07080d" />
        </svg>
      </div>
    </div>

    <!-- Progress bar (shown when progressPct is provided) -->
    {#if progressPct != null}
      <div class="absolute inset-x-0 bottom-0 h-1 bg-border">
        <div class="h-full bg-accent" style:width="{progressPct}%"></div>
      </div>
    {/if}
  </div>

  <!-- Title + subtitle below poster -->
  <div class="mt-2 px-0.5">
    <p class="text-sm font-medium text-text leading-snug line-clamp-2">
      {video.parsedTitle}
    </p>
    {#if subtitle}
      <p class="text-xs text-muted mt-0.5">{subtitle}</p>
    {/if}
  </div>
</a>
