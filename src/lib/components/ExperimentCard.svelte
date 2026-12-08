<script lang="ts">
  import { ArrowUpRight } from "@lucide/svelte";

  type Props = {
    index: string;
    title: string;
    description: string;
    tags: string[];
    status: "LIVE" | "SOON" | "BETA";
    href?: string;
  };

  let { index, title, description, tags, status, href }: Props = $props();

  const statusClass = $derived(
    status === "LIVE"
      ? "text-primary"
      : status === "BETA"
        ? "text-accent"
        : "text-amber",
  );
</script>

{#snippet statusDot(active: boolean)}
  <span
    class="size-1.5 rounded-full bg-current"
    class:animate-pulse={active}
    aria-hidden="true"
  ></span>
{/snippet}

<svelte:element
  this={href ? "a" : "div"}
  {href}
  class="group relative flex h-full flex-col rounded-2xl border border-border/80 bg-card/70 p-5 transition-all duration-300 {href
    ? 'hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/30'
    : ''}"
>
  <div class="flex items-center justify-between gap-4">
    <span
      class="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground"
    >
      {index}
    </span>
    <span
      class="flex items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] {statusClass}"
    >
      {@render statusDot(status === "LIVE")}
      {status}
    </span>
  </div>

  <h3 class="mt-6 text-xl font-semibold tracking-tight">{title}</h3>
  <p class="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
    {description}
  </p>

  <div class="mt-6 flex items-end justify-between gap-4">
    <div class="flex flex-wrap gap-1.5">
      {#each tags as tag (tag)}
        <span
          class="rounded border border-border/70 bg-muted/40 px-1.5 py-0.5 font-mono text-[0.6rem] text-muted-foreground"
        >
          {tag}
        </span>
      {/each}
    </div>
    {#if href}
      <ArrowUpRight
        class="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    {/if}
  </div>
</svelte:element>
