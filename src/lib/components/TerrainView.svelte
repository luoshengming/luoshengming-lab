<script lang="ts">
  import { drawTerrain, type TerrainSettings } from '#lib/terrain.ts';
  import { themeState } from '#lib/theme.svelte.js';
  import poster from '#lib/images/surface.webp';

  let { settings, rotate }: { settings: TerrainSettings; rotate: (angle: number) => void } =
    $props();
  let origin = 0;
  let initial = 0;
  function drag(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      origin = event.clientX;
      initial = settings.rotation;
    } else if (canvas.hasPointerCapture(event.pointerId)) {
      rotate(initial + Math.round(((event.clientX - origin) * 360) / canvas.clientWidth));
    }
  }
  let canvas: HTMLCanvasElement;
  let ready = $state(false);
  $effect(() => {
    // Redraw the canvas when the active CSS palette changes.
    const colors = getComputedStyle(canvas);
    const dark = themeState.current === 'dark';
    drawTerrain(
      canvas,
      settings,
      colors.getPropertyValue(dark ? '--lime' : '--primary').trim(),
      colors.getPropertyValue('--card').trim(),
      colors.getPropertyValue('--accent').trim(),
    );
    ready = Boolean(canvas.getContext('2d'));
  });
</script>

<button
  class="terrain-view"
  type="button"
  disabled={!ready}
  aria-label={ready ? '旋转地形' : '地形静态预览'}
  aria-describedby="terrain-help"
  onpointerdown={drag}
  onpointermove={drag}
  onclick={(event) => {
    if (event.detail === 0) rotate(0);
  }}
  onkeydown={(event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      rotate(settings.rotation + (event.key === 'ArrowRight' ? 5 : -5));
    }
  }}
>
  {#if !ready}<img src={poster} alt="" />{/if}
  <canvas width="1600" height="800" bind:this={canvas} aria-hidden="true"></canvas>
</button>

<style>
  .terrain-view {
    position: relative;
    display: block;
    width: 100%;
    cursor: grab;
    touch-action: pan-y;
  }
  .terrain-view:active {
    cursor: grabbing;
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
