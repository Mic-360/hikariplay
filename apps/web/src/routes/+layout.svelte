<script lang="ts">
  import "../app.css";
  import { page } from '$app/state';

  const { children } = $props();

  const nav = [
    { href: '/',        label: 'Home',    jp: '光' },
    { href: '/gallery', label: 'Library', jp: '棚' },
  ];

  function isActive(href: string): boolean {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }
</script>

<div class="grain min-h-screen flex flex-col bg-bg text-text selection:bg-accent selection:text-bg">
  <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 btn-accent">
    Skip to content
  </a>

  <header class="sticky top-3 z-40 px-3 sm:px-5">
    <div class="glass-nav max-w-screen-2xl mx-auto px-3.5 sm:px-4 py-2.5 flex items-center gap-5 rounded-full">
      <!-- Wordmark -->
      <a href="/" class="group flex items-center gap-2.5 shrink-0 pl-1" aria-label="HikariPlay home">
        <span class="grid size-8 place-items-center rounded-full bg-accent text-bg shadow-[0_16px_34px_-20px_var(--color-accent)] font-serif italic text-xl leading-none glow-vermilion">光</span>
        <span class="font-sans text-[0.95rem] font-semibold leading-none tracking-[-0.04em]">
          Hikari<span class="text-muted font-medium">Play</span>
        </span>
        <span class="kbd-tag hidden md:inline ml-1">private cinema</span>
      </a>

      <!-- Nav -->
      <nav class="ml-auto flex items-center gap-1 rounded-full bg-white/[0.035] p-1" aria-label="Primary navigation">
        {#each nav as item}
          {@const active = isActive(item.href)}
          <a
            href={item.href}
            aria-current={active ? 'page' : undefined}
            class="relative rounded-full px-3.5 py-2 text-[0.8rem] font-medium tracking-[-0.02em] transition-all duration-200 {active ? 'bg-white/[0.09] text-text shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'text-muted hover:bg-white/[0.045] hover:text-text'}"
          >
            <span class="font-serif italic text-[0.95rem] mr-1.5 opacity-75">{item.jp}</span>
            {item.label}
          </a>
        {/each}
      </nav>
    </div>
  </header>

  <main id="main-content" class="flex-1 pt-3">
    {@render children()}
  </main>

  <footer class="mt-16 px-4 pb-6">
    <div class="card-surface max-w-screen-2xl mx-auto px-5 sm:px-8 py-7 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end rounded-[2rem]">
      <div class="font-sans font-semibold tracking-[-0.04em]">
        光 HikariPlay <span class="text-muted font-normal">— private archive cinema</span>
      </div>
      <div class="kbd-tag sm:text-center normal-case tracking-[0.02em]">
        No login · local resume data · Drive streams
      </div>
      <div class="kbd-tag sm:text-right normal-case tracking-[0.02em]">
        © {new Date().getFullYear()} · personal use only
      </div>
    </div>
  </footer>
</div>
