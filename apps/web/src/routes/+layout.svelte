<script lang="ts">
  import "../app.css";
  import { page } from '$app/state';

  const { children } = $props();

  const nav = [
    { href: '/',        label: 'Index',   jp: '索引' },
    { href: '/gallery', label: 'Gallery', jp: '展示' },
  ];

  function isActive(href: string): boolean {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }
</script>

<div class="grain min-h-screen flex flex-col bg-bg text-text">
  <header class="sticky top-0 z-40 backdrop-blur-md bg-bg/75 border-b border-border">
    <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 py-3 flex items-center gap-8">
      <!-- Wordmark -->
      <a href="/" class="group flex items-baseline gap-2.5 shrink-0" aria-label="HikariPlay home">
        <span class="font-serif italic text-2xl leading-none text-accent glow-vermilion">光</span>
        <span class="font-serif italic text-xl leading-none tracking-tight">
          Hikari<span class="text-muted">Play</span>
        </span>
        <span class="kbd-tag hidden sm:inline ml-1">EST·MMXXVI</span>
      </a>

      <!-- Nav -->
      <nav class="ml-auto flex items-center gap-1 sm:gap-2">
        {#each nav as item}
          <a
            href={item.href}
            class="relative px-3 py-1.5 text-[0.78rem] tracking-[0.16em] uppercase font-medium transition-colors"
            class:text-text={isActive(item.href)}
            class:text-muted={!isActive(item.href)}
          >
            <span class="font-mono text-[0.6rem] mr-1.5 opacity-60">{item.jp}</span>
            {item.label}
            {#if isActive(item.href)}
              <span class="absolute left-3 right-3 -bottom-0.5 h-px bg-accent"></span>
            {/if}
          </a>
        {/each}
      </nav>
    </div>
  </header>

  <main class="flex-1">
    {@render children()}
  </main>

  <footer class="border-t border-border mt-16">
    <div class="max-w-screen-2xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
      <div class="font-serif italic text-xl">
        光 — <span class="text-muted">a private cinema</span>
      </div>
      <div class="kbd-tag sm:text-center">
        Reel·001 · No Login · No Tracking
      </div>
      <div class="kbd-tag sm:text-right">
        © {new Date().getFullYear()} HikariPlay
      </div>
    </div>
  </footer>
</div>
