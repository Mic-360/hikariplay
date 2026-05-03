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
  import type { Video, ContentType } from '$lib/types.js';

  const { data } = $props();

  // svelte-ignore state_referenced_locally
  let videos = $state<Video[]>(data.videos ?? []);
  let stale = $state(false);
  let staleAt = $state<number | undefined>();
  let fatalError = $state(false);

  $effect(() => {
    if (!data.error) {
      videos = data.videos ?? [];
      stale = false;
      staleAt = undefined;
      fatalError = false;
    }
  });

  let query = $state('');
  let typeFilter = $state<'all' | ContentType>('all');

  const fuse = $derived(
    new Fuse(videos, {
      keys: ['name', 'parsedTitle'],
      threshold: 0.35,
      ignoreLocation: true,
    }),
  );

  const searched = $derived(
    query.trim() ? fuse.search(query).map((r) => r.item) : videos,
  );

  const filtered = $derived(
    typeFilter === 'all' ? searched : searched.filter((v) => v.type === typeFilter),
  );

  const counts = $derived({
    all: videos.length,
    movie: videos.filter((v) => v.type === 'movie').length,
    anime: videos.filter((v) => v.type === 'anime').length,
  });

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

  const filters: { id: 'all' | ContentType; label: string; jp: string }[] = [
    { id: 'all',   label: 'All',    jp: '全' },
    { id: 'movie', label: 'Films',  jp: '映画' },
    { id: 'anime', label: 'Anime',  jp: '動画' },
  ];
</script>

<!-- ─── EDITORIAL HEADER ─────────────────────────────────────── -->
<section class="relative border-b border-border overflow-hidden">
  <!-- Background giant type -->
  <div
    aria-hidden="true"
    class="absolute -bottom-10 -left-6 select-none pointer-events-none font-serif italic text-[22vw] sm:text-[16vw] leading-none text-text/[0.04] whitespace-nowrap"
  >
    Gallery
  </div>

  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 pt-14 pb-10 relative">
    <div class="flex items-center gap-4 mb-6">
      <span class="kbd-tag">§ ii — The Catalogue</span>
      <span class="h-px flex-1 bg-border max-w-[120px]"></span>
      <span class="kbd-tag text-accent">{counts.all} title{counts.all === 1 ? '' : 's'}</span>
    </div>

    <div class="flex items-end justify-between flex-wrap gap-6">
      <h1 class="font-serif text-5xl sm:text-7xl leading-none tracking-tight">
        The <span class="italic text-accent">Gallery</span>
        <span class="font-mono text-base text-muted ml-3 align-middle">／ 展示室</span>
      </h1>
      <p class="text-muted max-w-md text-sm leading-relaxed">
        Every reel, parsed and posed. Hover for the play hint, click to enter
        the projection room.
      </p>
    </div>
  </div>
</section>

<!-- ─── BODY ─────────────────────────────────────────────────── -->
<div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-10">
  {#if fatalError}
    <ErrorState onRetry={retry} />
  {:else}
    {#if stale}
      <StaleBanner fetchedAt={staleAt} onRetry={retry} />
    {/if}

    <!-- Toolbar: search + filter chips -->
    <div class="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
      <div class="lg:col-span-7">
        <SearchBar bind:value={query} />
      </div>

      <div class="lg:col-span-5 flex flex-wrap gap-2 lg:justify-end">
        {#each filters as f (f.id)}
          {@const active = typeFilter === f.id}
          <button
            type="button"
            onclick={() => (typeFilter = f.id)}
            class="group relative px-3.5 py-2 text-[0.72rem] tracking-[0.16em] uppercase font-medium border transition-colors"
            class:border-accent={active}
            class:text-text={active}
            class:border-border={!active}
            class:text-muted={!active}
            class:hover:text-text={!active}
            class:hover:border-text={!active}
          >
            <span class="font-mono text-[0.6rem] mr-1.5 opacity-70">{f.jp}</span>
            {f.label}
            <span class="ml-2 font-mono text-[0.6rem] opacity-60">
              {f.id === 'all' ? counts.all : counts[f.id]}
            </span>
          </button>
        {/each}
      </div>
    </div>

    <!-- Continue watching, full-width -->
    <ContinueWatchingRow {videos} />

    <!-- Section divider -->
    <div class="flex items-center gap-4 mb-6 mt-2">
      <span class="kbd-tag">All titles</span>
      <span class="h-px flex-1 bg-border"></span>
      <span class="kbd-tag">{filtered.length} showing</span>
    </div>

    {#if filtered.length === 0 && videos.length > 0}
      <div class="py-24 text-center">
        <p class="font-serif italic text-3xl text-muted">No matches in the archive.</p>
        <p class="kbd-tag mt-3">Try a different word, or clear the filter.</p>
      </div>
    {:else}
      <LibraryGrid videos={filtered} />
    {/if}
  {/if}
</div>