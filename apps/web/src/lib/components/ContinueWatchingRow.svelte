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
      .slice(0, 12)
  );
</script>

{#if resumable.length > 0}
  <section class="mb-8">
    <!-- Heading -->
    <div class="mb-3">
      <h2 class="text-xl font-semibold tracking-tight text-text">Continue Watching</h2>
      <div class="mt-1 h-px w-12 bg-accent/60"></div>
    </div>

    <!-- Horizontal scroll row -->
    <div class="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
      {#each resumable as video (video.id)}
        {@const entry = cwStore.entries[video.id]}
        <div class="flex-none w-[clamp(160px,18vw,220px)]">
          <VideoCard
            {video}
            progressPct={entry && entry.duration > 0
              ? Math.round((entry.progress / entry.duration) * 100)
              : undefined}
          />
        </div>
      {/each}
    </div>
  </section>
{/if}
