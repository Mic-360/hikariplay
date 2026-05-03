<script lang="ts">
  import { page } from '$app/state';
</script>

<svelte:head>
  <title>{page.status} — HikariPlay</title>
  <meta name="description" content="HikariPlay could not find that screening room." />
</svelte:head>

<section class="max-w-screen-2xl mx-auto px-5 sm:px-8 lg:px-16 py-20 sm:py-28">
  <div class="card-surface relative overflow-hidden rounded-[2.5rem] px-6 py-20 text-center">
    <div aria-hidden="true" class="absolute -top-20 left-1/2 size-80 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"></div>
    <p class="kbd-tag text-accent">Screening room {page.status}</p>
    <h1 class="apple-title mt-5 font-sans text-5xl sm:text-7xl font-semibold">
      This reel is missing.
    </h1>
    <p class="body-copy mx-auto mt-6 text-muted">
      The page moved, the Drive file changed, or the projectionist took the long way around the building.
    </p>
    <div class="mt-10 flex flex-wrap justify-center gap-3">
      <a href="/gallery" class="btn-accent">Return to library</a>
      <a href="/" class="btn-ghost">Go home</a>
    </div>
  </div>
</section>