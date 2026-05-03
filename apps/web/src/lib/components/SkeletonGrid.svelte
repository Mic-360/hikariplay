<script lang="ts">
  let { count = 12 }: { count?: number } = $props();
</script>

<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
  {#each { length: count } as _, i (i)}
    <div class="block rounded-[1.55rem] overflow-hidden animate-pulse">
      <!-- Poster skeleton (2:3) -->
      <div class="w-full aspect-[2/3] bg-gradient-to-br from-white/10 via-surface-2 to-bg rounded-[1.55rem]"></div>
      <!-- Title skeleton -->
      <div class="mt-2 px-0.5 space-y-1.5">
        <div class="h-3 bg-white/10 rounded-full w-4/5"></div>
        <div class="h-3 bg-white/10 rounded-full w-3/5"></div>
        <div class="h-2.5 bg-white/10 rounded-full w-2/5 mt-0.5"></div>
      </div>
    </div>
  {/each}
</div>
