<script lang="ts">
  let { value = $bindable('') }: { value?: string } = $props();
</script>

<label class="group flex items-center gap-3 rounded-full border border-white/10 focus-within:border-white/25 focus-within:bg-white/[0.07] transition-all duration-200 px-4 py-3 bg-white/[0.035]">
  <span class="font-mono text-[0.68rem] tracking-[0.13em] text-muted shrink-0">Search ／ 検索</span>
  <span class="h-4 w-px bg-white/10 shrink-0"></span>
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="text-muted shrink-0">
    <circle cx="6" cy="6" r="4.25" stroke="currentColor" stroke-width="1.4" />
    <path d="M9.5 9.5L12 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
  </svg>
  <input
    type="search"
    placeholder="title, filename, episode…"
    bind:value
    class="min-w-0 flex-1 bg-transparent text-text placeholder:text-muted/70 focus:outline-none font-sans text-base tracking-[-0.02em]"
  />
  {#if value}
    <button
      type="button"
      onclick={() => (value = '')}
      class="kbd-tag rounded-full px-2 py-1 hover:bg-white/8 hover:text-accent transition-colors"
      aria-label="Clear search"
    >
      ✕ Clear
    </button>
  {/if}
</label>
