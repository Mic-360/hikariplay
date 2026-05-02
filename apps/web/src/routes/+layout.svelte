<script lang="ts">
  import "../app.css";

  const { children } = $props();
</script>

<header class="border-b border-border bg-surface px-4 py-3">
  <a href="/" class="glow text-accent text-lg font-semibold tracking-wide">
    光 HikariPlay
  </a>
</header>

<main class="min-h-screen bg-bg text-text">
  {@render children()}
</main>
