<script lang="ts">
  import VideoCard from './VideoCard.svelte';
  import type { Video } from '$lib/types.js';

  let { videos }: { videos: Video[] } = $props();
</script>

{#if videos.length === 0}
  <div class="flex flex-col items-center justify-center py-32 gap-3">
    <span class="font-serif italic text-7xl text-muted/40 select-none">空</span>
    <p class="font-serif italic text-2xl text-muted">The shelf is bare.</p>
    <p class="kbd-tag">Add videos to your Drive folder, then refresh.</p>
  </div>
{:else}
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-10 sm:gap-x-6">
    {#each videos as video, i (video.id)}
      <VideoCard {video} index={i} />
    {/each}
  </div>
{/if}
