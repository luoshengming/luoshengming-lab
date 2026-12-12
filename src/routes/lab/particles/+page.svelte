<script lang="ts">
  import { Download, Pause, Play, RotateCcw } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import { projects } from '#lib/catalog.ts';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import RangeField from '#lib/components/RangeField.svelte';
  import { downloadPng } from '#lib/download.ts';
  import { defaults, drawParticles, focusAt, presets } from '#lib/particles.ts';

  let canvas: HTMLCanvasElement;
  let context = $state.raw<CanvasRenderingContext2D | null>(null);
  let settings = $state({ ...defaults });
  let playing = $state(false);
  let visible = $state(false);
  let inView = $state(true);
  let exporting = $state(false);
  let time = $state(0);

  onMount(() => {
    // Keep the backing size stable across orientation changes and while exporting.
    canvas.width = canvas.clientWidth < 500 ? 960 : 1280;
    canvas.height = (canvas.width * 5) / 8;
    if (!window.Path2D) return;
    context = canvas.getContext('2d', { alpha: false });
    if (!context) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    playing = !motion.matches;
    visible = !document.hidden;

    function updateMotion() {
      if (motion.matches) playing = false;
    }
    function updateVisibility() {
      visible = !document.hidden;
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', updateVisibility);
    motion.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
      motion.removeEventListener('change', updateMotion);
    };
  });

  $effect(() => {
    if (context) drawParticles(context, $state.snapshot(settings), time);
  });

  $effect(() => {
    if (!playing || !visible || !inView) return;
    let last = performance.now();
    function advance(now: number) {
      const delta = now - last;
      if (delta >= 32) {
        time += (Math.min(delta, 80) * settings.speed) / 100000;
        last = now;
      }
      frame = requestAnimationFrame(advance);
    }
    let frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  });

  function drag(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
    } else if (!canvas.hasPointerCapture(event.pointerId)) return;
    const rect = canvas.getBoundingClientRect();
    settings.focus = focusAt(
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
    );
  }

  function move(event: KeyboardEvent) {
    const { x, y } = settings.focus;
    const step = event.shiftKey ? 0.01 : 0.05;
    switch (event.key) {
      case 'ArrowLeft':
        settings.focus = focusAt(x - step, y);
        break;
      case 'ArrowRight':
        settings.focus = focusAt(x + step, y);
        break;
      case 'ArrowUp':
        settings.focus = focusAt(x, y - step);
        break;
      case 'ArrowDown':
        settings.focus = focusAt(x, y + step);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function reset() {
    settings = { ...defaults };
    time = 0;
  }

  async function download() {
    if (exporting) return;
    exporting = true;
    try {
      await downloadPng(canvas, `luo-particles-${settings.preset}.png`);
    } catch {
      toast.error('生成图片失败，请重试');
    } finally {
      exporting = false;
    }
  }
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.particles} />
  <div class="studio">
    <figure>
      <button
        class="frame"
        type="button"
        aria-label={context ? '移动涡心' : '星涡静态预览'}
        aria-describedby="particle-help"
        disabled={!context}
        onpointerdown={drag}
        onpointermove={drag}
        onkeydown={move}
        onclick={(event) => {
          if (!event.detail) settings.focus = defaults.focus;
        }}
      >
        <canvas width="1280" height="800" bind:this={canvas} aria-hidden="true"></canvas>
        {#if !context}
          <img src={projects.particles.cover} alt="星涡静态预览" width="1280" height="800" />
        {:else}
          <span
            aria-hidden="true"
            class="target"
            style:left={settings.focus.x * 100 + '%'}
            style:top={settings.focus.y * 100 + '%'}
          ></span>
        {/if}
      </button>
      <figcaption id="particle-help">
        {#if context}
          <span>拖动或按方向键移动涡心，回车居中。</span>
          <button class="text-link" type="button" onclick={() => (playing = !playing)}>
            {#if playing}<Pause size={16} aria-hidden="true" />暂停{:else}<Play
                size={16}
                aria-hidden="true"
              />播放{/if}
          </button>
        {:else}
          <span>星涡静态预览 · 交互和导出需要浏览器支持 Canvas。</span>
        {/if}
      </figcaption>
    </figure>

    {#if context}
      <div class="lab-panel panel">
        <div class="panel-title">
          <h2 id="preset-heading">流场预设</h2>
          <button type="button" class="text-link" onclick={reset}>
            <RotateCcw size={15} aria-hidden="true" />恢复默认
          </button>
        </div>
        <fieldset aria-labelledby="preset-heading">
          {#each presets as preset (preset.id)}
            <label>
              <input type="radio" name="preset" value={preset.id} bind:group={settings.preset} />
              <span>
                <i
                  aria-hidden="true"
                  style:background={`linear-gradient(135deg, ${preset.ink[3]}, ${preset.ink[2]}, ${preset.ink[0]})`}
                ></i>{preset.name}
              </span>
            </label>
          {/each}
        </fieldset>
        <RangeField label="涡旋强度" min={0} max={100} unit="%" bind:value={settings.strength} />
        <RangeField label="拖尾长度" min={1} max={100} unit="%" bind:value={settings.trail} />
        <RangeField label="流动速度" min={10} max={200} unit="%" bind:value={settings.speed} />
        <button class="lab-button-primary" type="button" onclick={download} disabled={exporting}>
          <Download size={16} aria-hidden="true" />{exporting ? '正在生成…' : '下载 PNG'}
        </button>
      </div>
    {/if}
  </div>
</section>

<style>
  .tool-page {
    container-type: inline-size;
  }
  .studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(19rem, 21rem);
    align-items: start;
    gap: clamp(1rem, 2.5vw, 2rem);
  }
  figure,
  .panel,
  fieldset {
    min-width: 0;
  }
  button,
  .panel :global(input) {
    cursor: pointer;
  }
  .frame {
    display: block;
    position: relative;
    width: 100%;
    aspect-ratio: 8/5;
    border-radius: var(--radius-2xl);
    overflow: hidden;
    background: var(--experiment-surface);
    box-shadow: var(--card-shadow);
    cursor: crosshair;
    touch-action: pinch-zoom;
    user-select: none;
  }
  .frame:disabled {
    cursor: default;
    touch-action: auto;
  }
  canvas,
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .target {
    position: absolute;
    display: none;
    pointer-events: none;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    border: 2px solid var(--experiment-ink);
    box-shadow: 0 0 0 2px var(--scrim);
  }
  .frame:is(:focus-visible, :active) .target {
    display: block;
  }
  figcaption,
  .panel-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.25rem 0.5rem;
  }
  figcaption {
    margin-top: 0.35rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }
  .text-link {
    gap: 0.35rem;
  }
  .panel {
    padding: 0.75rem min(1.25rem, 4vw) 1.25rem;
    box-shadow: var(--card-shadow);
  }
  h2 {
    font-weight: 650;
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.5rem;
  }
  fieldset label {
    position: relative;
    flex: 1 0 auto;
  }
  fieldset input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
  }
  fieldset span {
    display: flex;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding-inline: 0.4rem;
    font-size: 0.875rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
  }
  i {
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
  }
  fieldset input:checked + span {
    background: var(--selected);
    border-color: var(--primary);
    font-weight: 650;
  }
  fieldset input:focus-visible + span {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  @media (forced-colors: active) {
    fieldset input:checked + span {
      text-decoration: underline;
    }
  }
  .lab-button-primary {
    margin-top: 1rem;
    width: 100%;
  }
  @container (max-width: 50rem) {
    .studio {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.5rem;
    }
  }
  @media (min-height: 44rem) {
    @container (18rem <= width <= 50rem) {
      figure {
        position: sticky;
        top: calc(var(--site-toolbar-height) + env(safe-area-inset-top));
        z-index: 5;
        background: var(--background);
        padding-top: 0.5rem;
      }
      .frame {
        max-width: 48dvh;
        margin-inline: auto;
      }
      .panel :global(:is(input, button)) {
        scroll-margin-top: calc(30dvh + 5rem);
      }
    }
  }
</style>
