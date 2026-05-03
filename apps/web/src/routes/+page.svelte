<script lang="ts">
  import Fuse from 'fuse.js';
  import LibraryGrid from '$lib/components/LibraryGrid.svelte';
  import SearchBar from '$lib/components/SearchBar.svelte';
  import ContinueWatchingRow from '$lib/components/ContinueWatchingRow.svelte';
  import ErrorState from '$lib/components/ErrorState.svelte';
  import StaleBanner from '$lib/components/StaleBanner.svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { readVideoList, writeVideoList } from '$lib/idb.js';
  import { invalidateAll } from '$app/navigation';
  import { onMount } from 'svelte';
  import type { Video } from '$lib/types.js';

  const { data } = $props();

  // svelte-ignore state_referenced_locally
  let videos = $state<Video[]>(data.videos ?? []);
  let stale = $state(false);
  let staleAt = $state<number | undefined>();
  let fatalError = $state(false);

  // Mirror data.videos into reactive videos when a successful retry updates data.
  $effect(() => {
    if (!data.error) {
      videos = data.videos ?? [];
      stale = false;
      staleAt = undefined;
      fatalError = false;
    }
  });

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

  async function retry() {
    await invalidateAll();
  }

  onMount(async () => {
    cwStore.load();

    if (data.error) {
      const cached = await readVideoList();
      if (cached) {
        videos = cached.videos;
        stale = true;
        staleAt = cached.fetchedAt;
      } else {
        fatalError = true;
      }
    } else {
      await writeVideoList({ videos: data.videos ?? [], fetchedAt: Date.now() });
    }
  });
</script>

<div class="px-4 sm:px-6 py-8 max-w-screen-2xl mx-auto">
  {#if fatalError}
    <ErrorState onRetry={retry} />
  {:else}
    {#if stale}
      <StaleBanner fetchedAt={staleAt} onRetry={retry} />
    {/if}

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
