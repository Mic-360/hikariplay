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

<!-- ─── HERO ─────────────────────────────────────────────────── -->
<section class="relative overflow-hidden border-b border-border">
  <!-- Background type that bleeds off the edge -->
  <div
    aria-hidden="true"
    class="absolute -top-10 -right-12 sm:-right-24 select-none pointer-events-none font-serif italic text-[28vw] sm:text-[22vw] leading-none text-text/[0.04] whitespace-nowrap"
  >
    Hikari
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

  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 pt-16 sm:pt-24 pb-20 sm:pb-28 relative">
    <!-- Catalog header -->
    <div class="reveal flex items-center gap-4 mb-10" style="animation-delay: 60ms">
      <span class="kbd-tag">Catalogue · Vol. I</span>
      <span class="h-px w-16 bg-border"></span>
      <span class="kbd-tag text-accent">Now Reeling</span>
    </div>

    <!-- Headline -->
    <h1 class="reveal font-serif text-5xl sm:text-7xl lg:text-[8rem] leading-[0.95] tracking-tight max-w-5xl" style="animation-delay: 140ms">
      A private<br>
      <span class="italic">cinema</span> for the
      <span class="relative inline-block">
        <span class="italic text-accent glow-vermilion">films</span>
        <svg class="absolute -bottom-2 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 6 Q 50 1, 100 6 T 198 5" stroke="currentColor" stroke-width="1.5" fill="none" class="text-accent" />
        </svg>
      </span><br>
      you actually own.
    </h1>

    <!-- Subhead -->
    <div class="reveal mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl" style="animation-delay: 240ms">
      <p class="md:col-span-7 text-lg sm:text-xl leading-relaxed text-text/85 font-sans font-light">
        <span class="font-serif italic text-2xl text-accent-2">HikariPlay</span>
        turns a single Google Drive folder into a Netflix-shaped salon for one to four people.
        Index your rips, let posters rain in, hit play in the browser — or copy the stream
        straight into VLC when you mean business.
      </p>
      <div class="md:col-span-5 flex flex-col gap-3 md:items-end md:justify-end">
        <p class="kbd-tag text-right">No accounts. No tracking. No buffering excuses.</p>
      </div>
    </div>

    <!-- CTAs -->
    <div class="reveal mt-12 flex flex-wrap items-center gap-4" style="animation-delay: 360ms">
      <a href="/gallery" class="btn-accent">
        {hasResume ? 'Resume watching' : 'Open the gallery'}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </a>
      <a href="#how" class="btn-ghost">How it works</a>
      <span class="kbd-tag ml-2 hidden sm:inline">↳ scroll the catalogue</span>
    </div>
  </div>

  <!-- Marquee strip — perforated filmstrip feel -->
  <div class="border-y border-border bg-text text-bg overflow-hidden">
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
        <h2 class="font-serif text-4xl sm:text-5xl leading-tight">
          Four simple <span class="italic text-accent-2">moving parts</span>.
        </h2>
      </div>
      <p class="lg:col-span-6 lg:col-start-7 text-muted leading-relaxed">
        HikariPlay is deliberately small. One SvelteKit app. One Drive folder. A handful of public
        APIs to dress the shelf. The rest is just careful typography and respect for your time.
      </p>
    </div>

    <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
      {#each features as f, i (f.no)}
        <li class="bg-bg p-7 sm:p-8 flex flex-col gap-5 group hover:bg-surface transition-colors duration-300">
          <div class="flex items-baseline justify-between">
            <span class="font-mono text-accent text-sm tracking-widest">N°{f.no}</span>
            <span class="font-serif italic text-3xl text-muted/60 group-hover:text-accent-2 transition-colors">
              {f.jp}
            </span>
          </div>
          <h3 class="font-serif text-2xl leading-snug">{f.title}</h3>
          <p class="text-sm text-muted leading-relaxed">{f.body}</p>
          <div class="mt-auto h-px w-8 bg-accent group-hover:w-full transition-[width] duration-500"></div>
        </li>
      {/each}
    </ol>
  </div>
</section>

<!-- ─── SPECS — editorial two column ─────────────────────────── -->
<section class="relative border-t border-border bg-surface/40">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
    <!-- Left: oversized pull quote -->
    <div class="lg:col-span-7 relative">
      <p class="kbd-tag mb-6">§ iii — Manifesto</p>
      <blockquote class="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.15]">
        <span class="text-accent text-6xl leading-none align-top mr-1 font-serif italic">“</span>
        Streaming services rent films the way restaurants rent forks.
        <span class="italic text-accent-2">HikariPlay</span> is just the dining room
        you already had — with the lights done right.
      </blockquote>
      <div class="mt-8 flex items-center gap-3">
        <span class="h-px w-10 bg-text"></span>
        <span class="kbd-tag">— a household manifesto</span>
      </div>
    </div>

    <!-- Right: spec sheet -->
    <aside class="lg:col-span-5 lg:pl-10 lg:border-l lg:border-border">
      <p class="kbd-tag mb-6">Tech sheet · v1.0</p>
      <dl class="divide-y divide-border">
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
