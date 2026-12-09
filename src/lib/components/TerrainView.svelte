<script lang="ts">
  import { drawTerrain, type TerrainSettings } from "#lib/terrain.ts";
  import { themeState } from "#lib/theme.svelte.js";
  import poster from "#lib/images/surface.webp";

  let { settings }: { settings: TerrainSettings } = $props();
  let canvas: HTMLCanvasElement;
  let ready = $state(false);
  $effect(() => {
    // Redraw the canvas when the active CSS palette changes.
    const colors = getComputedStyle(canvas);
    const dark = themeState.current === "dark";
    drawTerrain(
      canvas,
      settings,
      colors.getPropertyValue(dark ? "--lime" : "--primary").trim(),
      colors.getPropertyValue("--card").trim(),
    );
    ready = Boolean(canvas.getContext("2d"));
  });
</script>

<div
  class="terrain-view"
  role="img"
  aria-label={`线框地形，高度 ${settings.height}，网格密度 ${settings.density}，视角 ${settings.rotation} 度`}
>
  {#if !ready}<img src={poster} alt="" />{/if}
  <canvas width="1280" height="640" bind:this={canvas} aria-hidden="true"
  ></canvas>
</div>

<style>
  .terrain-view {
    position: relative;
  }
  img,
  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 2;
  }
  img {
    position: absolute;
    inset: 0;
  }
  :global(html:not(.dark)) img {
    filter: invert(0.89) hue-rotate(135deg);
  }
</style>
