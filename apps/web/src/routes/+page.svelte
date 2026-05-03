<script lang="ts">
  import { onMount } from 'svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';

  // Decorative film catalog entries for the marquee.
  const reel = [
    'NO.001 · 光 HIKARI',
    'NO.002 · TOKYO REEL',
    'NO.003 · MIDNIGHT FILM',
    'NO.004 · 再生 SAISEI',
    'NO.005 · ARCHIVE PRINT',
    'NO.006 · 24 FPS',
    'NO.007 · DRIVE STREAM',
    'NO.008 · NO LOGIN',
  ];
  const marquee = [...reel, ...reel];

  const features = [
    {
      no: '01',
      jp: '索引',
      title: 'Drive becomes a shelf',
      body: 'Point HikariPlay at one public folder. It walks the tree, reads the names, and arranges every file like a quiet collector would.',
    },
    {
      no: '02',
      jp: '映写',
      title: 'Projection stays simple',
      body: 'Watch in the browser when the codec behaves. Send the same reel to VLC when the cut is heavy, old, or wonderfully inconvenient.',
    },
    {
      no: '03',
      jp: '装丁',
      title: 'Posters arrive softly',
      body: 'Anime and film artwork is fetched once, cached nearby, and allowed to fail gracefully into a restrained Drive thumbnail.',
    },
    {
      no: '04',
      jp: '記録',
      title: 'Progress never leaves',
      body: 'Continue watching lives on the device in IndexedDB. No account, no remote profile, no little data ghost following you around.',
    },
  ];

  const specs = [
    ['Runtime',    'SvelteKit · Node 20 · Cloud Run'],
    ['Storage',    'In-memory + IndexedDB'],
    ['Auth',       'None — single household'],
    ['Capacity',   '10–50 titles · 1–4 viewers'],
    ['Posters',    'AniList · OMDb · Drive'],
    ['Player',     'HTML5 video · VLC handoff'],
  ];

  let hasResume = $state(false);

  onMount(() => {
    cwStore.load();
    hasResume = Object.keys(cwStore.entries).length > 0;
  });
</script>

<svelte:head>
  <title>HikariPlay — private anime cinema</title>
  <meta
    name="description"
    content="A refined personal cinema for anime and film archives, streamed from Google Drive with local progress tracking." />
</svelte:head>

<!-- ─── HERO ─────────────────────────────────────────────────── -->
<section class="relative overflow-hidden aurora-bg">
  <div
    aria-hidden="true"
    class="absolute inset-0 bg-cover bg-center opacity-70 [mask-image:linear-gradient(90deg,black_0%,black_68%,transparent_100%)]"
    style="background-image: url('/generated/hikari-hero-cinema.png');"
  ></div>
  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-r from-bg/88 via-bg/52 to-bg/35"></div>

  <!-- Background type that bleeds off the edge -->
  <div
    aria-hidden="true"
    class="absolute -top-12 -right-12 sm:-right-24 select-none pointer-events-none font-serif italic text-[28vw] sm:text-[22vw] leading-none text-text/[0.035] whitespace-nowrap"
  >
    光
  </div>

  <!-- Vertical Japanese label, far left -->
  <div
    aria-hidden="true"
    class="hidden md:flex absolute left-6 top-24 bottom-24 items-start"
  >
    <span class="tategaki font-mono text-[0.7rem] text-muted">
      私設・上映室 ／ PRIVATE · CINEMA · ARCHIVE
    </span>
  </div>

  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 pt-14 sm:pt-20 pb-20 sm:pb-28 relative">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      <div class="lg:col-span-7">
        <!-- Catalog header -->
        <div class="reveal flex items-center gap-4 mb-9 [animation-delay:60ms]">
          <span class="kbd-tag">Catalogue · Vol. I</span>
          <span class="h-px w-16 anime-hairline"></span>
          <span class="kbd-tag text-accent">Now reeling</span>
        </div>

        <!-- Headline -->
        <h1 class="reveal apple-title font-sans text-5xl sm:text-7xl lg:text-[7.5rem] font-semibold max-w-5xl [animation-delay:140ms]">
          Your anime archive,<br>
          lit like a
          <span class="font-serif italic text-accent glow-vermilion tracking-normal">premiere</span>.
        </h1>

        <!-- Subhead -->
        <div class="reveal mt-9 grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl [animation-delay:240ms]">
          <p class="md:col-span-8 body-copy text-lg sm:text-xl text-text/82 font-sans font-light">
            <span class="font-medium text-text">HikariPlay</span> turns one Google Drive folder into a calm,
            poster-rich screening room for anime nights, film rips, and the rare file your browser politely refuses.
          </p>
          <div class="md:col-span-4 flex flex-col gap-3 md:items-end md:justify-end">
            <p class="kbd-tag md:text-right">No accounts · no tracking · local progress</p>
          </div>
        </div>

        <!-- CTAs -->
        <div class="reveal mt-11 flex flex-wrap items-center gap-4 [animation-delay:360ms]">
          <a href="/gallery" class="btn-accent">
            {hasResume ? 'Resume watching' : 'Open library'}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a href="#how" class="btn-ghost">See how it works</a>
        </div>
      </div>

      <!-- Apple-like hero device -->
      <div class="reveal lg:col-span-5 relative [animation-delay:260ms]">
        <div class="absolute -inset-8 rounded-[3rem] bg-accent/15 blur-3xl"></div>
        <div class="card-surface relative overflow-hidden rounded-[2.4rem] p-3">
          <div class="aspect-[4/5] rounded-[1.75rem] bg-gradient-to-br from-white/[0.12] via-surface to-bg overflow-hidden relative">
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_64%_24%,rgba(243,95,85,0.22),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.09),rgba(17,21,28,0.92)_44%,rgba(7,9,13,1))]"></div>
            <div class="absolute -left-16 top-28 h-28 w-[125%] rotate-[-11deg] bg-gradient-to-r from-white/30 via-white/8 to-transparent blur-sm"></div>
            <div class="absolute inset-x-8 bottom-24 h-px bg-accent/65 shadow-[0_0_26px_rgba(243,95,85,0.9)]"></div>
            <div class="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/14 to-transparent"></div>
            <div class="absolute left-5 right-5 top-5 flex items-center justify-between">
              <span class="kbd-tag text-text/70">光 SCREEN 01</span>
              <span class="size-2 rounded-full bg-accent shadow-[0_0_20px_var(--color-accent)]"></span>
            </div>
            <div class="absolute inset-x-5 top-20 grid grid-cols-3 gap-3">
              <div class="group h-48 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl rotate-[-5deg] overflow-hidden backdrop-blur-sm">
                <img
                  src="/generated/hikari-card-crimson.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div class="group h-56 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl translate-y-6 overflow-hidden backdrop-blur-sm">
                <img
                  src="/generated/hikari-card-moon.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div class="group h-48 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl rotate-[5deg] overflow-hidden backdrop-blur-sm">
                <img
                  src="/generated/hikari-card-gold.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>
            <div class="absolute inset-x-5 bottom-5 rounded-[1.5rem] bg-bg/65 p-4 backdrop-blur-xl border border-white/10">
              <p class="kbd-tag text-accent mb-2">Now playing</p>
              <p class="font-sans text-2xl font-semibold tracking-[-0.06em]">Midnight cel theatre</p>
              <div class="mt-4 h-1 rounded-full bg-white/15 overflow-hidden">
                <div class="h-full w-[42%] rounded-full bg-accent"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Marquee strip — perforated filmstrip feel -->
  <div class="border-y border-white/10 bg-text text-bg overflow-hidden">
    <div class="marquee py-3">
      {#each marquee as item, i (i)}
        <div class="flex items-center gap-6 px-6 font-mono text-xs tracking-[0.25em] uppercase shrink-0">
          <span>{item}</span>
          <span class="text-accent">●</span>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ─── FEATURES ─────────────────────────────────────────────── -->
<section id="how" class="relative">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-20 sm:py-28">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14 items-end">
      <div class="lg:col-span-5">
        <p class="kbd-tag mb-3">§ ii — Mechanism</p>
        <h2 class="apple-title font-sans text-4xl sm:text-6xl font-semibold max-w-xl">
          Four quiet moving parts.
        </h2>
      </div>
      <p class="lg:col-span-6 lg:col-start-7 text-muted body-copy">
        HikariPlay is deliberately small. One SvelteKit app. One Drive folder. A handful of public
        APIs to dress the shelf. The rest is restraint, quick feedback, and respect for your time.
      </p>
    </div>

    <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {#each features as f, i (f.no)}
        <li class="card-surface p-7 sm:p-8 flex flex-col gap-5 group transition-transform duration-300 hover:-translate-y-1">
          <div class="flex items-baseline justify-between">
            <span class="font-mono text-accent text-sm tracking-widest">N°{f.no}</span>
            <span class="font-serif italic text-3xl text-muted/60 group-hover:text-accent transition-colors">
              {f.jp}
            </span>
          </div>
          <h3 class="font-sans text-2xl font-semibold tracking-[-0.05em] leading-tight">{f.title}</h3>
          <p class="text-sm text-muted leading-relaxed">{f.body}</p>
          <div class="mt-auto h-px w-8 bg-accent group-hover:w-full transition-[width] duration-500"></div>
        </li>
      {/each}
    </ol>
  </div>
</section>

<!-- ─── SPECS — editorial two column ─────────────────────────── -->
<section class="relative border-y border-white/10 bg-white/[0.025]">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
    <!-- Left: oversized pull quote -->
    <div class="lg:col-span-7 relative">
      <p class="kbd-tag mb-6">§ iii — Manifesto</p>
      <blockquote class="font-sans text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.06em] leading-[1.08] text-wrap:balance">
        <span class="text-accent text-6xl leading-none align-top mr-1 font-serif italic">“</span>
        Streaming services rent films the way restaurants rent forks.
        <span class="font-serif italic text-accent tracking-normal">HikariPlay</span> is just the dining room
        you already had — with the lights done right.
      </blockquote>
      <div class="mt-8 flex items-center gap-3">
        <span class="h-px w-10 bg-text"></span>
        <span class="kbd-tag">— a household manifesto</span>
      </div>
    </div>

    <!-- Right: spec sheet -->
    <aside class="lg:col-span-5 lg:pl-10 lg:border-l lg:border-white/10">
      <p class="kbd-tag mb-6">Tech sheet · v1.0</p>
      <dl class="divide-y divide-white/10">
        {#each specs as [k, v] (k)}
          <div class="flex items-baseline justify-between gap-6 py-3.5">
            <dt class="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">{k}</dt>
            <dd class="text-right text-text/90 font-sans">{v}</dd>
          </div>
        {/each}
      </dl>

      <a href="/gallery" class="btn-accent mt-8">
        Enter the gallery
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </a>
    </aside>
  </div>
</section>

<!-- ─── HOW TO PLAY (VLC handoff) ────────────────────────────── -->
<section class="relative border-t border-border">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-20 sm:py-28">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div class="lg:col-span-5">
        <p class="kbd-tag mb-3">§ iv — Two ways to project</p>
        <h2 class="font-serif text-4xl sm:text-5xl leading-tight">
          Browser, or<br><span class="italic text-accent">VLC.</span>
        </h2>
        <p class="mt-6 text-muted leading-relaxed max-w-md">
          Some files behave in a browser. Some demand a real player.
          Every title page hands you a one-tap copy of the stream URL —
          paste it into VLC's <em class="font-serif">“Open Network Stream”</em>
          and you are done.
        </p>
      </div>

      <!-- Mock player frame -->
      <div class="lg:col-span-7 vignette card-surface overflow-hidden">
        <div class="aspect-video bg-gradient-to-br from-surface-2 via-surface to-bg relative grain">
          <!-- centre play -->
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="w-20 h-20 rounded-full border border-text/30 backdrop-blur-sm bg-bg/30 flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="currentColor" class="text-text" />
              </svg>
            </div>
          </div>
          <!-- corner timecode -->
          <span class="absolute top-3 left-3 kbd-tag text-text/70">REEL · 01:24:08</span>
          <span class="absolute top-3 right-3 kbd-tag text-accent">● REC</span>
          <!-- bottom progress -->
          <div class="absolute inset-x-3 bottom-3 flex items-center gap-3 z-10">
            <span class="font-mono text-[0.65rem] text-text/70">00:23:14</span>
            <div class="flex-1 h-px bg-text/20 relative">
              <div class="absolute inset-y-0 left-0 w-1/3 bg-accent"></div>
              <div class="absolute -top-[3px] left-1/3 w-[7px] h-[7px] rounded-full bg-accent"></div>
            </div>
            <span class="font-mono text-[0.65rem] text-text/70">01:48:00</span>
          </div>
        </div>
        <!-- footer with VLC + copy buttons mock -->
        <div class="p-5 flex flex-wrap items-center gap-3 border-t border-border">
          <span class="btn-accent pointer-events-none">▶ Open in VLC</span>
          <span class="btn-ghost pointer-events-none">⧉ Copy URL</span>
          <code class="ml-auto hidden sm:block font-mono text-[0.7rem] text-muted truncate max-w-[14rem]">
            https://drive.google.com/uc…
          </code>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ─── FINAL CTA — oversized ──────────────────────────────── -->
<section class="relative border-t border-border overflow-hidden">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-24 sm:py-32 text-center">
    <p class="kbd-tag mb-6">§ v — The doors are open</p>
    <h2 class="font-serif text-5xl sm:text-7xl lg:text-[7rem] leading-none">
      Lights. <span class="italic text-accent">Camera.</span><br>
      <span class="italic text-accent-2">再生.</span>
    </h2>
    <p class="mt-8 text-muted max-w-md mx-auto">
      Your archive is ready. The seats are velvet. The popcorn is your problem.
    </p>
    <a href="/gallery" class="btn-accent mt-10">
      Walk into the gallery
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </a>
  </div>
</section>
