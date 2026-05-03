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

<div class="flex flex-col items-center justify-center px-8 py-16 card-surface gap-5 text-center max-w-lg mx-auto mt-16 rounded-[2rem]">
  <span aria-hidden="true" class="font-serif italic text-7xl text-accent/70 leading-none glow-vermilion">
    断
  </span>

  <div class="flex flex-col gap-2">
    <p class="font-sans text-3xl font-semibold tracking-[-0.06em] text-text leading-tight">{title}</p>
    <p class="text-sm text-muted leading-relaxed">{message}</p>
  </div>

  {#if onRetry}
    <button onclick={onRetry} class="btn-accent mt-3">Try again</button>
  {/if}
</div>
