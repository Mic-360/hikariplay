<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { cwStore } from '$lib/continueWatchingStore.svelte.js';
  import { gsap, ScrollTrigger, scrollScale, scrubRevealWords, staggerCards, parallax } from '$lib/gsap.js';

  const reel = [
    'HIKARI',
    'TOKYO REEL',
    'MIDNIGHT SCREENING',
    'SAISEI',
    'ARCHIVE',
    '24 FPS',
    'DRIVE STREAM',
    'NO LOGIN',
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
      body: 'Anime and movie artwork is fetched once, cached nearby, and allowed to fail gracefully into a restrained Drive thumbnail.',
    },
    {
      no: '04',
      jp: '記録',
      title: 'Progress never leaves',
      body: 'Continue watching lives on the device in IndexedDB. No account, no remote profile, no little data ghost following you around.',
    },
  ];

  const specs = [
    ['Runtime',    'SvelteKit + Cloud Run'],
    ['Storage',    'In-memory + IndexedDB'],
    ['Auth',       'None — single household'],
    ['Capacity',   '10 to 50 titles'],
    ['Posters',    'AniList + OMDb + Drive'],
    ['Player',     'HTML5 video + VLC handoff'],
  ];

  let hasResume = $state(false);
  let heroDeviceEl: HTMLElement;
  let manifestoEl: HTMLElement;
  let vlcFrameEl: HTMLElement;
  let cleanups: (() => void)[] = [];

  onMount(() => {
    cwStore.load();
    hasResume = Object.keys(cwStore.entries).length > 0;

    // Hero device parallax
    if (heroDeviceEl) {
      cleanups.push(parallax(heroDeviceEl, 0.15));
    }

    // Feature cards stagger
    cleanups.push(staggerCards('#features-grid', '#features-grid > li'));

    // Manifesto scrub-reveal
    if (manifestoEl) {
      cleanups.push(scrubRevealWords(manifestoEl));
    }

    // VLC frame scale
    if (vlcFrameEl) {
      cleanups.push(scrollScale(vlcFrameEl, { startScale: 0.9, endScale: 1 }));
    }

    // Specs rows stagger
    const ctx = gsap.context(() => {
      gsap.from('.spec-row', {
        x: -32,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.spec-sheet',
          start: 'top 78%',
          toggleActions: 'play none none none',
        },
      });

      // Final CTA scale-in
      gsap.from('.cta-final', {
        scale: 0.92,
        opacity: 0,
        y: 40,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.cta-final',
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
</script>

<svelte:head>
  <title>HikariPlay — private streaming cinema</title>
  <meta
    name="description"
    content="A refined personal cinema for anime and movies, streamed from Google Drive with local progress tracking." />
</svelte:head>

<!-- HERO -->
<section class="relative overflow-hidden aurora-bg">
  <div
    aria-hidden="true"
    class="absolute inset-0 bg-cover bg-center opacity-70 [mask-image:linear-gradient(90deg,black_0%,black_68%,transparent_100%)]"
    style="background-image: url('/generated/hikari-hero-cinema.png');"
  ></div>
  <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-r from-bg/88 via-bg/52 to-bg/35"></div>

  <!-- Background kanji that bleeds off the edge -->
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
      私設・上映室 ／ PRIVATE CINEMA ARCHIVE
    </span>
  </div>

  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 pt-20 sm:pt-28 pb-24 sm:pb-36 relative">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      <div class="lg:col-span-7">
        <!-- Headline -->
        <h1 class="reveal apple-title font-sans text-5xl sm:text-7xl lg:text-[7.5rem] font-semibold max-w-5xl [animation-delay:140ms]">
          Your anime and movie archive,<br>
          lit like a
          <span class="font-serif italic text-accent glow-vermilion tracking-normal">premiere</span>.
        </h1>

        <!-- Subhead -->
        <div class="reveal mt-9 grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl [animation-delay:240ms]">
          <p class="md:col-span-8 body-copy text-lg sm:text-xl text-text/82 font-sans font-light">
            <span class="font-medium text-text">HikariPlay</span> turns one Google Drive folder into a calm,
            poster-rich screening room for streaming anime and movies, along with the rare file your browser politely refuses.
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
      <div class="reveal lg:col-span-5 relative [animation-delay:260ms]" bind:this={heroDeviceEl}>
        <div class="absolute -inset-8 rounded-[3rem] bg-accent/15 blur-3xl"></div>
        <div class="card-surface relative overflow-hidden rounded-[2.4rem] p-3 hero-float">
          <div class="aspect-[4/5] rounded-[1.75rem] bg-gradient-to-br from-white/[0.12] via-surface to-bg overflow-hidden relative">
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_64%_24%,rgba(243,95,85,0.22),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.09),rgba(17,21,28,0.92)_44%,rgba(7,9,13,1))]"></div>
            <div class="absolute -left-16 top-28 h-28 w-[125%] rotate-[-11deg] bg-gradient-to-r from-white/30 via-white/8 to-transparent blur-sm"></div>
            <div class="absolute inset-x-8 bottom-24 h-px bg-accent/65 shadow-[0_0_26px_rgba(243,95,85,0.9)]"></div>
            <div class="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/14 to-transparent"></div>
            <div class="absolute left-5 right-5 top-5 flex items-center justify-between">
              <span class="kbd-tag text-text/70">SCREEN 01</span>
              <span class="size-2 rounded-full bg-accent shadow-[0_0_20px_var(--color-accent)] pulse-dot"></span>
            </div>
            <div class="absolute inset-x-5 top-20 grid grid-cols-3 gap-3">
              <div class="group h-48 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl rotate-[-5deg] overflow-hidden backdrop-blur-sm hero-card-1">
                <img
                  src="/generated/hikari-card-crimson.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div class="group h-56 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl translate-y-6 overflow-hidden backdrop-blur-sm hero-card-2">
                <img
                  src="/generated/hikari-card-moon.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div class="group h-48 rounded-3xl border border-white/15 bg-white/[0.04] p-1 shadow-2xl rotate-[5deg] overflow-hidden backdrop-blur-sm hero-card-3">
                <img
                  src="/generated/hikari-card-gold.svg"
                  alt=""
                  class="h-full w-full rounded-[1.25rem] object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>
            <div class="absolute inset-x-5 bottom-5 rounded-[1.5rem] bg-bg/65 p-4 backdrop-blur-xl border border-white/10">
              <p class="kbd-tag text-accent mb-2">Now playing</p>
              <p class="font-sans text-2xl font-semibold tracking-[-0.06em]">Midnight cel theatre</p>
              <div class="mt-4 h-1 rounded-full bg-white/15 overflow-hidden">
                <div class="h-full w-[42%] rounded-full bg-accent progress-shimmer"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Marquee strip -->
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

<!-- FEATURES -->
<section id="how" class="relative">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-28 sm:py-40">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16 items-end">
      <div class="lg:col-span-5">
        <h2 class="apple-title font-sans text-4xl sm:text-6xl font-semibold max-w-xl">
          Four quiet moving parts.
        </h2>
      </div>
      <p class="lg:col-span-6 lg:col-start-7 text-muted body-copy">
        HikariPlay is deliberately small. One SvelteKit app. One Drive folder. A handful of public
        APIs to dress the shelf. The rest is restraint, quick feedback, and respect for your time.
      </p>
    </div>

    <ol id="features-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {#each features as f, i (f.no)}
        <li class="card-surface p-7 sm:p-8 flex flex-col gap-5 group transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_34px_82px_-42px_var(--color-accent)]">
          <div class="flex items-baseline justify-between">
            <span class="font-mono text-accent text-sm tracking-widest">{f.no}</span>
            <span class="font-serif italic text-3xl text-muted/60 group-hover:text-accent transition-colors duration-500">
              {f.jp}
            </span>
          </div>
          <h3 class="font-sans text-2xl font-semibold tracking-[-0.05em] leading-tight">{f.title}</h3>
          <p class="text-sm text-muted leading-relaxed">{f.body}</p>
          <div class="mt-auto h-px w-8 bg-accent group-hover:w-full transition-[width] duration-700 ease-out"></div>
        </li>
      {/each}
    </ol>
  </div>
</section>

<!-- MANIFESTO -->
<section class="relative border-y border-white/10 bg-white/[0.025]">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-28 sm:py-40 grid grid-cols-1 lg:grid-cols-12 gap-12">
    <!-- Left: oversized pull quote with scrub reveal -->
    <div class="lg:col-span-7 relative">
      <blockquote
        bind:this={manifestoEl}
        class="font-sans text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.06em] leading-[1.08] text-wrap:balance"
      >
        Streaming services rent films the way restaurants rent forks.
        HikariPlay is just the dining room
        you already had — with the lights done right.
      </blockquote>
      <div class="mt-8 flex items-center gap-3">
        <span class="h-px w-10 bg-text"></span>
        <span class="kbd-tag">a household manifesto</span>
      </div>
    </div>

    <!-- Right: spec sheet -->
    <aside class="spec-sheet lg:col-span-5 lg:pl-10 lg:border-l lg:border-white/10">
      <p class="kbd-tag mb-6">Tech sheet</p>
      <dl class="divide-y divide-white/10">
        {#each specs as [k, v] (k)}
          <div class="spec-row flex items-baseline justify-between gap-6 py-3.5">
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

<!-- VLC HANDOFF -->
<section class="relative">
  <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-28 sm:py-40">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div class="lg:col-span-5">
        <h2 class="apple-title font-sans text-4xl sm:text-6xl font-semibold">
          Browser, or<br><span class="italic text-accent">VLC.</span>
        </h2>
        <p class="mt-6 text-muted body-copy max-w-md">
          Some files behave in a browser. Some demand a real player.
          Every title page hands you a one-tap copy of the stream URL —
          paste it into VLC's <em class="font-serif">"Open Network Stream"</em>
          and you are done.
        </p>
      </div>

      <!-- Mock player frame with scroll-scale -->
      <div class="lg:col-span-7" bind:this={vlcFrameEl}>
        <div class="vignette card-surface overflow-hidden rounded-[2rem]">
          <div class="aspect-video relative overflow-hidden bg-bg grain">
            <img
              src="/generated/hikari-vlc-handoff.png"
              alt=""
              class="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div class="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-bg/18"></div>
          </div>
          <div class="p-5 flex flex-wrap items-center gap-3 border-t border-border">
            <span class="btn-accent pointer-events-none">Open in VLC</span>
            <span class="btn-ghost pointer-events-none">Copy URL</span>
            <code class="ml-auto hidden sm:block font-mono text-[0.7rem] text-muted truncate max-w-[14rem]">
              https://drive.google.com/uc...
            </code>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- FINAL CTA -->
<section class="relative border-t border-white/10 overflow-hidden aurora-bg">
  <div
    aria-hidden="true"
    class="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-screen [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]"
    style="background-image: url('/generated/hikari-hero-cinema.png');"
  ></div>
  <div aria-hidden="true" class="absolute inset-0 bg-bg/50"></div>
  <div class="cta-final max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-32 sm:py-44 text-center">
    <h2 class="apple-title font-sans text-5xl sm:text-7xl lg:text-[7rem] font-semibold">
      Lights down.<br>
      <span class="font-serif italic text-accent tracking-normal">再生</span> begins.
    </h2>
    <p class="mt-8 text-muted max-w-md mx-auto">
      Your archive is ready. The room is quiet. The popcorn remains your department.
    </p>
    <a href="/gallery" class="btn-accent mt-10">
      Walk into the gallery
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </a>
  </div>
</section>

<style>
  /* Hero device gentle float */
  .hero-float {
    animation: heroFloat 6s ease-in-out infinite;
  }
  @keyframes heroFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-12px); }
  }

  /* Staggered card entrance */
  .hero-card-1 { animation: cardSlide 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both; }
  .hero-card-2 { animation: cardSlide 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.55s both; }
  .hero-card-3 { animation: cardSlide 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.7s both; }
  @keyframes cardSlide {
    from {
      opacity: 0;
      transform: translateY(30px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  /* Pulsing live dot */
  .pulse-dot {
    animation: pulseDot 2s ease-in-out infinite;
  }
  @keyframes pulseDot {
    0%, 100% { box-shadow: 0 0 20px var(--color-accent); }
    50% { box-shadow: 0 0 36px var(--color-accent), 0 0 60px var(--color-accent); }
  }

  /* Progress bar shimmer */
  .progress-shimmer {
    position: relative;
    overflow: hidden;
  }
  .progress-shimmer::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    animation: shimmer 3s ease-in-out infinite;
  }
  @keyframes shimmer {
    0% { left: -100%; }
    100% { left: 200%; }
  }
</style>
