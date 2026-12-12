<script lang="ts">
  import {
    Copy,
    Download,
    Monitor,
    Pause,
    Play,
    RotateCcw,
    Share,
    Shuffle,
    Smartphone,
    Square,
  } from '@lucide/svelte';
  import { onMount, tick } from 'svelte';
  import { snapshot } from '$app/navigation';
  import { toast } from 'svelte-sonner';
  import { projects } from '#lib/catalog.ts';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import RangeField from '#lib/components/RangeField.svelte';
  import TrailPalette from '#lib/components/TrailPalette.svelte';
  import TrailView from '#lib/components/TrailView.svelte';
  import {
    defaults,
    formats,
    palettes,
    ranges,
    readRecipe,
    recipeHash,
    remix,
    type TrailSettings,
  } from '#lib/trails.ts';
  import { downloadPng } from '#lib/download.ts';
  import { playTrails } from '#lib/play-trails.ts';
  import { drawTrails } from '#lib/draw-trails.ts';

  const icons = { desktop: Monitor, phone: Smartphone, square: Square };
  const sizes = Object.keys(formats) as TrailSettings['format'][];
  let settings = $state({ ...defaults });
  const format = $derived(formats[settings.format]);
  let available = $state(false);
  let exporting = $state(false);
  let playing = $state(false);
  let shareOpen = $state(false);
  let shareInput = $state<HTMLInputElement>();
  let address = $state('');
  const link = $derived(address + recipeHash(settings));

  onMount(() => {
    address = location.origin + location.pathname;
    let lastRecipe = '';
    function applyRecipe() {
      // Returning from the skip link must not overwrite the edited draft.
      if (!location.hash.startsWith('#v=') || location.hash === lastRecipe) return;
      lastRecipe = location.hash;
      playing = false;
      settings = readRecipe(location.hash);
    }
    applyRecipe();
    window.addEventListener('hashchange', applyRecipe);
    return () => window.removeEventListener('hashchange', applyRecipe);
  });

  snapshot({
    capture: () => ({ ...settings }),
    restore: (value) => {
      settings = value;
    },
  });

  $effect(() => {
    if (playing) return playTrails(() => settings);
  });

  function change(next: TrailSettings) {
    playing = false;
    settings = next;
  }
  async function toggleShare() {
    playing = false;
    shareOpen = !shareOpen;
    if (shareOpen) {
      await tick();
      shareInput?.select();
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('已复制配方链接');
    } catch {
      shareInput?.focus();
      shareInput?.select();
      toast.info('链接已选中，请使用系统复制命令');
    }
  }
  async function download() {
    if (exporting) return;
    playing = false;
    exporting = true;
    const artwork = { ...settings };
    const { width, height } = formats[artwork.format];
    const canvas = document.createElement('canvas');
    try {
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      drawTrails(context, artwork);
      await downloadPng(canvas, `luo-trails-${artwork.palette}-${width}x${height}.png`);
    } catch {
      toast.error('生成图片失败，请切换尺寸后重试');
    } finally {
      canvas.width = 0;
      exporting = false;
    }
  }
</script>

<section class="site-frame detail-page">
  <ProjectHeading project={projects.trails} />
  <div class="studio">
    <figure>
      <div
        class="stage"
        class:portrait={available && settings.format === 'phone'}
        class:square={available && settings.format === 'square'}
      >
        <div class="frame">
          <TrailView {settings} bind:available />
        </div>
      </div>
      <figcaption>
        {#if available}
          <span>{palettes[settings.palette].name} · {format.width} × {format.height} px</span>
          <button
            type="button"
            class="text-link"
            onclick={() => {
              shareOpen = false;
              playing = !playing;
            }}
          >
            {#if playing}<Pause size={16} aria-hidden="true" />暂停预览{:else}<Play
                size={16}
                aria-hidden="true"
              />预览流动{/if}
          </button>
        {:else}
          <span>静态预览 · {palettes[defaults.palette].name}</span>
        {/if}
      </figcaption>
    </figure>
    {#if available}
      <div class="panel lab-panel">
        <div class="panel-title">
          <h2>壁纸配色</h2>
          <button class="text-link" type="button" onclick={() => change({ ...defaults })}>
            <RotateCcw size={15} aria-hidden="true" />恢复默认
          </button>
        </div>
        <TrailPalette bind:selected={settings.palette} />
        <fieldset class="format-picker">
          <legend>输出尺寸</legend>
          <div class="formats">
            {#each sizes as key (key)}
              {@const Icon = icons[key]}
              <label>
                <input type="radio" name="size" value={key} bind:group={settings.format} />
                <span><Icon size={15} aria-hidden="true" />{formats[key].name}</span>
              </label>
            {/each}
          </div>
        </fieldset>
        <div class="ranges" oninput={() => (playing = false)}>
          {#each ranges as field (field.key)}
            <RangeField
              label={field.label}
              min={field.min}
              max={field.max}
              unit={field.unit}
              bind:value={settings[field.key]}
            />
          {/each}
        </div>
        <div class="actions">
          <button class="lab-button-primary" type="button" disabled={exporting} onclick={download}>
            <Download size={16} aria-hidden="true" />{exporting ? '正在生成…' : '下载 PNG'}
          </button>
          <button class="lab-button" type="button" onclick={() => change(remix(settings))}>
            <Shuffle size={16} aria-hidden="true" />换个构图
          </button>
        </div>
        <button
          class="text-link share"
          type="button"
          aria-expanded={shareOpen}
          onclick={toggleShare}
        >
          <Share size={15} aria-hidden="true" />分享配方
        </button>
        {#if shareOpen}
          <div class="recipe">
            <input readonly aria-label="配方链接" bind:this={shareInput} value={link} />
            <button class="lab-button" type="button" onclick={copy}>
              <Copy size={15} aria-hidden="true" />复制链接
            </button>
          </div>
        {/if}
      </div>
    {:else}
      <p class="static-notice">编辑和导出需要浏览器支持 Canvas。</p>
    {/if}
  </div>
</section>

<style>
  .detail-page {
    padding-top: clamp(0.85rem, 2vw, 1.5rem);
  }
  .detail-page :global(.detail-heading) {
    margin-block: 0.5rem 1.75rem;
  }
  .detail-page :global(.detail-heading h1) {
    font-size: clamp(2rem, 3.5vw, 2.75rem);
    margin-bottom: 0.4rem;
  }
  .detail-page :global(.detail-heading p) {
    text-wrap: balance;
  }
  .studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(20rem, 23rem);
    align-items: start;
    gap: clamp(1.25rem, 2.5vw, 2.25rem);
  }
  figure {
    min-width: 0;
  }
  .stage {
    border-radius: var(--radius-2xl);
    overflow: hidden;
    background: var(--muted);
    box-shadow: var(--card-shadow);
    display: grid;
    justify-items: center;
  }
  .frame {
    width: 100%;
    aspect-ratio: 16/9;
    overflow: hidden;
  }
  .portrait,
  .square {
    padding: 1rem;
    background-image: radial-gradient(var(--control-border) 0.65px, transparent 0.65px);
    background-size: 16px 16px;
  }
  .portrait .frame,
  .square .frame {
    box-shadow: var(--floating-shadow);
    border-radius: var(--radius);
  }
  .portrait .frame {
    width: min(100%, 14rem);
    aspect-ratio: 1440/3200;
  }
  .square .frame {
    width: min(100%, 30rem);
    aspect-ratio: 1;
  }
  figcaption,
  .panel-title,
  .actions,
  .recipe {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    justify-content: space-between;
    flex-wrap: wrap;
  }
  figcaption {
    font-variant-numeric: tabular-nums;
    color: var(--muted-foreground);
    font-size: 0.875rem;
    margin-top: 0.45rem;
  }
  .panel {
    min-width: 0;
    padding: 1rem 1.35rem 0.7rem;
    box-shadow: var(--card-shadow);
  }
  button {
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.65;
    cursor: wait;
  }
  .text-link {
    gap: 0.4rem;
  }
  .panel-title {
    margin-bottom: 0.5rem;
  }
  h2,
  legend {
    font-size: 1rem;
    font-weight: 650;
  }
  .format-picker {
    min-width: 0;
    margin-top: 1rem;
  }
  .formats {
    display: flex;
    flex-wrap: wrap;
    padding: 3px;
    background: var(--muted);
    border-radius: var(--radius);
  }
  legend {
    padding-bottom: 0.6rem;
  }
  .formats label {
    display: grid;
    position: relative;
    flex: 1 0 auto;
  }
  .formats span {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    gap: 0.4rem;
    font-size: 0.875rem;
    border-radius: var(--radius-md);
    padding-inline: 0.45rem;
    color: var(--muted-foreground);
  }
  .formats input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .formats input:checked + span {
    background: var(--card);
    color: var(--foreground);
    box-shadow: var(--card-shadow);
    font-weight: 650;
  }
  .formats input:focus-visible + span {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
  @media (forced-colors: active) {
    .formats input:checked + span {
      text-decoration: underline;
    }
  }
  .ranges :global(label) {
    margin-top: 0.6rem;
  }
  .ranges :global(input) {
    cursor: pointer;
  }
  .actions {
    margin-top: 1rem;
  }
  .actions button {
    flex: 1 0 auto;
  }
  .share {
    display: flex;
    width: 100%;
    margin-top: 0.3rem;
  }
  .recipe {
    padding-bottom: 0.6rem;
  }
  .recipe input {
    width: 100%;
    min-width: 0;
    flex: 1 1 9rem;
    min-height: 44px;
    border: 1px solid var(--control-border);
    background: var(--background);
    padding-inline: 0.6rem;
    font-size: 1rem;
    border-radius: var(--radius);
  }
  @media (min-width: 54rem) and (min-height: 45rem) {
    figure {
      position: sticky;
      top: calc(var(--site-toolbar-height) + 1rem);
    }
  }
  @media (max-width: 53.999rem) {
    .studio {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.5rem;
    }
    .panel {
      padding: 0.65rem 1rem;
    }
    figure {
      container-type: inline-size;
      background: var(--background);
      padding-block: 0.55rem 0.25rem;
    }
    .stage {
      --frame-height: min(56.25cqi, 27dvh);
      height: var(--frame-height);
      align-items: center;
    }
    .frame {
      width: min(100%, calc(var(--frame-height) * 16 / 9));
    }
    .portrait,
    .square {
      padding: 0.5rem;
    }
    .portrait .frame {
      width: calc((var(--frame-height) - 1rem) * 0.45);
    }
    .square .frame {
      width: calc(var(--frame-height) - 1rem);
    }
    figcaption {
      margin-top: 0;
    }
    .actions button {
      padding-inline: 0.8rem;
    }
    .detail-page :global(.detail-heading) {
      margin-bottom: 0.65rem;
    }
  }
  @media (max-width: 53.999rem) and (min-height: 38rem) and (min-width: 20rem) {
    figure {
      position: sticky;
      top: calc(var(--site-toolbar-height) + env(safe-area-inset-top));
      z-index: 5;
    }
    .panel :global(:is(input, button)) {
      scroll-margin-top: calc(27dvh + 4.5rem);
    }
  }
</style>
