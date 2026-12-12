<script lang="ts">
  import { Binary, Braces, Clock3, Palette, Regex } from '@lucide/svelte';
  import type { Project } from '#lib/catalog.ts';

  let { kind, poster = false }: { kind: NonNullable<Project['icon']>; poster?: boolean } = $props();
  const icons = { json: Braces, regex: Regex, time: Clock3, codec: Binary, color: Palette };
  const Icon = $derived(icons[kind]);
</script>

<span aria-hidden="true" class="tile {kind}" class:poster>
  <span class="symbol"><Icon strokeWidth={1.75} /></span>
  {#if poster}
    {#if kind === 'color'}
      <span class="chips">
        {#each [0, 1, 2, 3, 4] as i}<i style:--step={i}></i>{/each}
      </span>
    {:else if kind === 'time'}
      <span class="dial"></span>
    {:else}
      <code>{kind === 'regex' ? '^ ([a–z]+)  .*  [0–9]  $' : '01  11  00  10  01  00  11'}</code>
    {/if}
  {/if}
</span>

<style>
  .tile {
    --tone: var(--primary);
    --glint: var(--cyan);
    display: grid;
    flex: none;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    background: linear-gradient(145deg, var(--glint), var(--tone) 83%);
    border-radius: 27%;
    color: var(--primary-foreground);
    position: relative;
    overflow: hidden;
    isolation: isolate;
  }
  .json {
    --tone: var(--cyan);
    --glint: var(--lime);
  }
  .regex {
    --tone: var(--accent);
    --glint: var(--primary);
  }
  .time {
    --tone: var(--primary);
    --glint: var(--cyan);
  }
  .codec {
    --tone: var(--cyan);
    --glint: var(--accent);
  }
  .color {
    --tone: var(--accent);
    --glint: var(--amber);
  }
  .symbol {
    display: grid;
    place-items: center;
    width: 56%;
    aspect-ratio: 1;
  }
  .symbol :global(svg) {
    width: 100%;
    height: 100%;
  }
  .poster {
    border-radius: 0;
    width: 100%;
    height: 100%;
    container-type: inline-size;
    background:
      radial-gradient(
        ellipse at 18% 20%,
        color-mix(in srgb, var(--glint) 64%, transparent),
        transparent 70%
      ),
      var(--tone);
  }
  .poster .symbol {
    width: 17%;
    padding: 3%;
    border-radius: 28%;
    position: relative;
    z-index: 1;
    background: var(--tone);
    box-shadow:
      0 2cqi 8cqi color-mix(in srgb, var(--experiment-surface) 36%, transparent),
      inset 0 0 0 1px color-mix(in srgb, currentColor 25%, transparent);
  }
  .poster code {
    position: absolute;
    rotate: -12deg;
    opacity: 0.48;
    font: 500 8cqi/1 var(--font-mono);
    white-space: pre;
  }
  .dial {
    position: absolute;
    width: 63%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: repeating-conic-gradient(currentColor 0deg 1deg, transparent 1deg 6deg);
    mask-image: radial-gradient(closest-side, transparent 77%, currentColor 78%);
    opacity: 0.65;
  }
  .time.poster .symbol {
    width: 47%;
    background: none;
    box-shadow: none;
  }
  .time.poster :global(svg) {
    stroke-width: 0.8;
  }
  .chips {
    position: absolute;
    display: flex;
    gap: 2cqi;
    rotate: -16deg;
  }
  .chips i {
    width: 15cqi;
    height: 32cqi;
    background: color-mix(in srgb, var(--glint) calc(var(--step) * 23%), var(--primary-foreground));
    border-radius: 3cqi;
  }
</style>
