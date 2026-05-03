<script lang="ts">
  let { value = $bindable('') }: { value?: string } = $props();
</script>

<label class="group flex items-center gap-3 border border-border focus-within:border-accent transition-colors px-4 py-3 bg-surface/60">
  <span class="font-mono text-[0.7rem] tracking-[0.2em] text-muted shrink-0">SEARCH ／ 検索</span>
  <span class="h-4 w-px bg-border shrink-0"></span>
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="text-muted shrink-0">
    <circle cx="6" cy="6" r="4.25" stroke="currentColor" stroke-width="1.4" />
    <path d="M9.5 9.5L12 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
  </svg>
  <input
    type="search"
    placeholder="title, filename, episode…"
    bind:value
    class="flex-1 bg-transparent text-text placeholder:text-muted/70 placeholder:italic placeholder:font-serif focus:outline-none font-sans text-base"
  />
  {#if value}
    <button
      type="button"
      onclick={() => (value = '')}
      class="kbd-tag hover:text-accent transition-colors"
      aria-label="Clear search"
    >
      ✕ Clear
    </button>
  {/if}
</label>
