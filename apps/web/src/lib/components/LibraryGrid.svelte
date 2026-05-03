<script lang="ts">
  import VideoCard from './VideoCard.svelte';
  import type { Video } from '$lib/types.js';

  let { videos }: { videos: Video[] } = $props();
</script>

{#if videos.length === 0}
  <div class="card-surface flex flex-col items-center justify-center py-32 px-6 gap-3 text-center rounded-[2rem]">
    <span class="font-serif italic text-8xl text-accent/55 select-none">空</span>
    <p class="font-sans text-3xl font-semibold tracking-[-0.06em] text-text">The shelf is bare</p>
    <p class="kbd-tag normal-case tracking-[0.02em]">Add videos to your Drive folder, then refresh the library.</p>
  </div>
{:else}
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-9 sm:gap-x-6">
    {#each videos as video, i (video.id)}
      <VideoCard {video} index={i} />
    {/each}
  </div>
{/if}
