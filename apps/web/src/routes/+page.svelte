<script lang="ts">
  import LibraryGrid from '$lib/components/LibraryGrid.svelte';

  const { data } = $props();
</script>

<div class="px-4 sm:px-6 py-8 max-w-screen-2xl mx-auto">
  {#if data.error}
    <div class="flex flex-col items-center justify-center py-24 gap-4">
      <p class="text-muted text-sm">{data.error}</p>
      <button
        onclick={() => location.reload()}
        class="text-sm text-accent hover:text-text transition-colors underline underline-offset-2"
      >
        Try again
      </button>
    </div>
  {:else}
    <div class="mb-6 flex items-baseline gap-3">
      <h1 class="text-xl font-semibold tracking-tight text-text">Library</h1>
      {#if data.videos.length > 0}
        <span class="text-sm text-muted">{data.videos.length} title{data.videos.length === 1 ? '' : 's'}</span>
      {/if}
    </div>

    <LibraryGrid videos={data.videos} />
  {/if}
</div>
