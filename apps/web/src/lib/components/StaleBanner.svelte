<script lang="ts">
  let {
    fetchedAt,
    onRetry,
  }: {
    fetchedAt?: number;
    onRetry?: () => void;
  } = $props();

  function formatRelative(ts: number): string {
    const diffMs = Date.now() - ts;
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  }

  const relative = $derived(fetchedAt != null ? formatRelative(fetchedAt) : '');
</script>

<div class="border-l-2 border-accent bg-surface/70 py-3 px-5 flex flex-wrap items-center justify-between gap-4 text-sm mb-8">
  <div class="flex items-center gap-3">
    <span class="kbd-tag text-accent">Cached</span>
    <span class="text-muted">
      Couldn't reach Drive — showing the last successful catalogue.
      {#if relative}<span class="text-text/70">Fetched {relative}.</span>{/if}
    </span>
  </div>

  {#if onRetry}
    <button onclick={onRetry} class="btn-ghost">Retry</button>
  {/if}
</div>
