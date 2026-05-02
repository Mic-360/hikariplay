<script lang="ts">
  import Fuse from 'fuse.js';
  import LibraryGrid from '$lib/components/LibraryGrid.svelte';
  import SearchBar from '$lib/components/SearchBar.svelte';
  import ContinueWatchingRow from '$lib/components/ContinueWatchingRow.svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { onMount } from 'svelte';

  const { data } = $props();

  const videos = $derived(data.videos ?? []);

  let query = $state('');

  const fuse = $derived(
    new Fuse(videos, {
      keys: ['name', 'parsedTitle'],
      threshold: 0.35,
      ignoreLocation: true,
    })
  );

  const filtered = $derived(
    query.trim() ? fuse.search(query).map((r) => r.item) : videos
  );

  onMount(() => {
    cwStore.load();
  });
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
    <!-- Page heading row -->
    <div class="mb-4 flex items-baseline gap-3">
      <h1 class="text-xl font-semibold tracking-tight text-text">Library</h1>
      {#if videos.length > 0}
        <span class="text-sm text-muted">{videos.length} title{videos.length === 1 ? '' : 's'}</span>
      {/if}
    </div>

    <!-- Search input -->
    <div class="mb-6">
      <SearchBar bind:value={query} />
    </div>

    <!-- Continue Watching row (unaffected by search) -->
    <ContinueWatchingRow {videos} />

    <!-- Library grid (filtered by search) -->
    <LibraryGrid videos={filtered} />
  {/if}
</div>
