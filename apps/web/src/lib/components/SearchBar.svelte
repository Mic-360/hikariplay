<script lang="ts">
  let { value = $bindable('') }: { value?: string } = $props();
</script>

<div class="w-full max-w-xl">
  <input
    type="search"
    placeholder="Search your library…"
    bind:value
    class="w-full bg-surface border border-border rounded-md px-3 py-2 text-text placeholder:text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 transition-colors"
  />
</div>
