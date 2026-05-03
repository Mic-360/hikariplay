<script lang="ts">
  import VideoCard from './VideoCard.svelte';
  import type { Video } from '$lib/types.js';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { isResumable } from '$lib/continueWatching.js';

  let { videos }: { videos: Video[] } = $props();

  const resumable = $derived(
    videos
      .filter((v) => {
        const entry = cwStore.entries[v.id];
        return entry != null && isResumable(entry);
      })
      .sort((a, b) => {
        const ea = cwStore.entries[a.id];
        const eb = cwStore.entries[b.id];
        return (eb?.lastWatched ?? 0) - (ea?.lastWatched ?? 0);
      })
      .slice(0, 12),
  );
</script>

{#if resumable.length > 0}
  <section class="mb-14">
    <div class="flex items-end justify-between gap-4 mb-5">
      <div>
        <p class="kbd-tag mb-1">§ i — Pick up where you left</p>
        <h2 class="font-sans text-3xl sm:text-5xl font-semibold tracking-[-0.06em] leading-none">
          Continue <span class="font-serif italic text-accent tracking-normal">watching</span>
        </h2>
      </div>
      <span class="kbd-tag hidden sm:inline">{resumable.length} reel{resumable.length === 1 ? '' : 's'}</span>
    </div>

    <div class="flex gap-5 overflow-x-auto pb-3 scrollbar-thin -mx-2 px-2">
      {#each resumable as video, i (video.id)}
        {@const entry = cwStore.entries[video.id]}
        <div class="flex-none w-[clamp(170px,18vw,230px)]">
          <VideoCard
            {video}
            index={i}
            progressPct={entry && entry.duration > 0
              ? Math.round((entry.progress / entry.duration) * 100)
              : undefined}
          />
        </div>
      {/each}
    </div>
  </section>
{/if}
