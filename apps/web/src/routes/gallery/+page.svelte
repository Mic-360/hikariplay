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
  import { onMount, onDestroy } from 'svelte';
  import type { Video, ContentType } from '$lib/types.js';
  import { gsap, ScrollTrigger } from '$lib/gsap.js';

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

  let cleanups: (() => void)[] = [];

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

    // GSAP animations
    const ctx = gsap.context(() => {
      // Gallery header stagger
      gsap.from('.gallery-header-content > *', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      });

      // Toolbar entrance
      gsap.from('.gallery-toolbar', {
        y: 40,
        opacity: 0,
        scale: 0.97,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.gallery-toolbar',
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });

      // Library grid cards stagger
      gsap.from('.gallery-grid-wrap > *', {
        y: 48,
        opacity: 0,
        scale: 0.95,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.gallery-grid-wrap',
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    });
    cleanups.push(() => ctx.revert());
  });

  onDestroy(() => {
    cleanups.forEach((fn) => fn());
  });

  const filters: { id: 'all' | ContentType; label: string; jp: string }[] = [
    { id: 'all',   label: 'All',    jp: '全' },
    { id: 'movie', label: 'Movies', jp: '映画' },
    { id: 'anime', label: 'Anime',  jp: '動画' },
  ];
</script>

<svelte:head>
  <title>Library — HikariPlay</title>
  <meta
    name="description"
    content="Browse, search, filter, and resume your private anime and movie library." />
</svelte:head>

<!-- ─── EDITORIAL HEADER ─────────────────────────────────────── -->
<section class="relative overflow-hidden aurora-bg">
  <div
    aria-hidden="true"
    class="absolute inset-0 bg-cover bg-center opacity-34 mix-blend-screen [mask-image:linear-gradient(180deg,black,transparent_85%)]"
    style="background-image: url('/generated/hikari-gallery-shelf.jpg');"
  ></div>
  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-r from-bg via-bg/84 to-bg/40"></div>

  <!-- Background giant type -->
  <div
    aria-hidden="true"
    class="absolute -bottom-10 -left-6 select-none pointer-events-none font-serif italic text-[22vw] sm:text-[16vw] leading-none text-text/[0.035] whitespace-nowrap"
  >
    Gallery
  </div>

  <div class="gallery-header-content max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 pt-16 pb-14 relative">
    <div class="flex items-center gap-4 mb-6">
      <span class="kbd-tag text-accent">{counts.all} title{counts.all === 1 ? '' : 's'}</span>
      <span class="h-px flex-1 anime-hairline max-w-[120px]"></span>
    </div>

    <div class="flex items-end justify-between flex-wrap gap-6">
      <h1 class="apple-title font-sans text-5xl sm:text-7xl font-semibold">
        Your private <span class="font-serif italic text-accent tracking-normal">shelf</span>
        <span class="font-mono text-base text-muted ml-3 align-middle tracking-normal">／ 展示室</span>
      </h1>
      <p class="text-muted max-w-md text-sm leading-relaxed text-wrap:pretty">
        Every reel, parsed and posed with quiet glass, fast search, and a direct path
        back to the projection room.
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
    <div class="gallery-toolbar mb-10 card-surface p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center rounded-[2rem]">
      <div class="lg:col-span-7">
        <SearchBar bind:value={query} />
      </div>

      <div class="lg:col-span-5 flex flex-wrap gap-2 lg:justify-end">
        {#each filters as f (f.id)}
          {@const active = typeFilter === f.id}
          <button
            type="button"
            onclick={() => (typeFilter = f.id)}
            aria-pressed={active}
            class="group relative rounded-full px-3.5 py-2 text-[0.78rem] tracking-[-0.01em] font-medium border transition-all duration-200 {active ? 'border-white/20 bg-white/10 text-text' : 'border-white/10 text-muted hover:border-white/20 hover:bg-white/5 hover:text-text'}"
          >
            <span class="font-serif italic text-[0.9rem] mr-1.5 opacity-80">{f.jp}</span>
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
      <span class="h-px flex-1 anime-hairline"></span>
      <span class="kbd-tag">{filtered.length} showing</span>
    </div>

    {#if filtered.length === 0 && videos.length > 0}
      <div class="card-surface py-24 px-6 text-center rounded-[2rem]">
        <p class="font-serif italic text-5xl text-accent/80">該当なし</p>
        <p class="mt-4 font-sans text-2xl font-semibold tracking-[-0.05em]">No matches in the archive</p>
        <p class="kbd-tag mt-3">Try another title, or clear the filter.</p>
      </div>
    {:else}
      <div class="gallery-grid-wrap">
        <LibraryGrid videos={filtered} />
      </div>
    {/if}
  {/if}
</div>