<script lang="ts">
  import { drawTrails } from '#lib/draw-trails.ts';
  import { formats, palettes, type TrailSettings } from '#lib/trails.ts';
  import poster from '#lib/images/trails.webp';

  let { settings, available = $bindable(false) }: { settings: TrailSettings; available?: boolean } =
    $props();
  let canvas: HTMLCanvasElement;
  $effect(() => {
    // Resizing clears the bitmap. Do it in the same effect as drawing.
    const size = formats[settings.format];
    const scale = 1440 / Math.max(size.width, size.height);
    const width = Math.round(size.width * scale);
    const height = Math.round(size.height * scale);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    drawTrails(context, settings);
    available = true;
  });
</script>

<div
  class="composition"
  role="img"
  aria-label={available
    ? `${palettes[settings.palette].name}光轨，${formats[settings.format].name}构图，光轨相位 ${settings.phase} 度`
    : '光轨壁纸静态预览'}
>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  {#if !available}<img src={poster} alt="" width="1536" height="864" fetchpriority="high" />{/if}
</div>

<style>
  .composition {
    width: 100%;
    height: 100%;
    position: relative;
  }
  canvas,
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>
