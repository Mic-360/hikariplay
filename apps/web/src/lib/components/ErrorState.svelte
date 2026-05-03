<script lang="ts">
  let {
    title = 'Something went wrong.',
    message = "We couldn't load your library.",
    onRetry,
  }: {
    title?: string;
    message?: string;
    onRetry?: () => void;
  } = $props();
</script>

<div class="flex flex-col items-center justify-center p-10 card-surface gap-4 text-center max-w-sm mx-auto mt-16">
  <!-- Broken-circle icon -->
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    class="text-accent-2 opacity-60"
  >
    <circle
      cx="24"
      cy="24"
      r="19"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-dasharray="30 90"
    />
    <path
      d="M24 16V24"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
    />
    <circle cx="24" cy="31" r="1.5" fill="currentColor" />
  </svg>

  <div class="flex flex-col gap-1.5">
    <p class="text-lg font-semibold text-text">{title}</p>
    <p class="text-sm text-muted">{message}</p>
  </div>

  {#if onRetry}
    <button
      onclick={onRetry}
      class="btn-accent mt-2 hover:shadow-[0_0_12px_var(--color-accent)] transition-shadow"
    >
      Try again
    </button>
  {/if}
</div>
