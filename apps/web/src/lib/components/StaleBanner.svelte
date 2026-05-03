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

<div
  class="bg-surface-2 border-l-2 border-accent-2 rounded-md py-2 px-4 flex items-center justify-between text-sm mb-4"
>
  <span class="text-muted">
    Showing cached library — couldn't reach Drive.{#if relative}&nbsp;Cached {relative}.{/if}
  </span>

  {#if onRetry}
    <button
      onclick={onRetry}
      class="text-accent hover:underline ml-4 shrink-0"
    >
      Retry
    </button>
  {/if}
</div>
