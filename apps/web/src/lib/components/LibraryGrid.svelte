<script lang="ts">
  import VideoCard from './VideoCard.svelte';
  import type { Video } from '$lib/types.js';

  let { videos }: { videos: Video[] } = $props();
</script>

{#if videos.length === 0}
  <div class="flex items-center justify-center py-24">
    <p class="text-muted text-sm">No videos in your library yet.</p>
  </div>
{:else}
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
    {#each videos as video (video.id)}
      <VideoCard {video} />
    {/each}
  </div>
{/if}
