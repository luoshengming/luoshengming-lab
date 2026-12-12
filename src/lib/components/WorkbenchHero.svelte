<script lang="ts">
  import { ArrowRight, Orbit, Shuffle, Play, Pause } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { playTrails } from '#lib/play-trails.ts';
  import { projects } from '#lib/catalog.ts';
  import { pageHref } from '#lib/links.ts';
  import { defaults, palettes, recipeHash, remix } from '#lib/trails.ts';
  import TrailPalette from './TrailPalette.svelte';
  import TrailView from './TrailView.svelte';

  let settings = $state({ ...defaults });
  let available = $state(false);
  let playing = $state(false);
  let visible = $state(true);
  let stage: HTMLElement;

  onMount(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(stage);
    return () => observer.disconnect();
  });
  $effect(() => {
    if (available && playing && visible) return playTrails(() => settings);
  });
</script>

<section class="feature" bind:this={stage} aria-labelledby="studio-title">
  <div class="artwork" aria-hidden="true">
    <TrailView {settings} bind:available />
  </div>
  <div class="plot" aria-hidden="true"></div>
  <div class="copy">
    <p class="caption">
      <Orbit size={17} aria-hidden="true" />生成艺术 <span aria-hidden="true">/</span> CANVAS 2D
    </p>
    <h2 id="studio-title">{projects.trails.title}</h2>
    <p class="description">用曲线和光，画一张 4K 壁纸。</p>
    <div class="colors" class:invisible={!available}>
      <TrailPalette bind:selected={settings.palette} compact />
    </div>
    <div class="actions">
      <a
        onpointerdown={() => (playing = false)}
        onclick={() => (playing = false)}
        href={pageHref(projects.trails.route) + (available ? recipeHash(settings) : '')}
      >
        开始创作 <ArrowRight size={17} aria-hidden="true" />
      </a>
      {#if available}
        <button
          type="button"
          onclick={() => {
            playing = false;
            settings = remix(settings);
          }}
        >
          <Shuffle size={16} aria-hidden="true" />换个构图
        </button>
      {/if}
    </div>
  </div>
  {#if available}
    <div class="phase">
      <button
        type="button"
        aria-label={playing ? '暂停光轨' : '播放光轨'}
        title={playing ? '暂停光轨' : '播放光轨'}
        onclick={() => (playing = !playing)}
      >
        {#if playing}<Pause size={17} aria-hidden="true" fill="currentColor" />{:else}<Play
            size={16}
            aria-hidden="true"
            fill="currentColor"
          />{/if}
      </button>
      <label>
        <span class="reading">
          <span>{palettes[settings.palette].name}</span> <span>{settings.phase}°</span>
        </span>
        <input
          type="range"
          min="0"
          max="360"
          step="1"
          aria-label="光轨相位"
          aria-valuetext={settings.phase + ' 度'}
          bind:value={settings.phase}
          oninput={() => (playing = false)}
          onpointerdown={() => (playing = false)}
        />
      </label>
    </div>
  {/if}
</section>

<style>
  .feature {
    position: relative;
    background: var(--experiment-surface);
    color: var(--experiment-ink);
    isolation: isolate;
    border-radius: calc(var(--radius) * 2.4);
    box-shadow: 0 12px 35px -14px color-mix(in srgb, var(--accent) 48%, transparent);
    overflow: hidden;
  }
  .artwork {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .plot {
    pointer-events: none;
    position: absolute;
    inset: 0;
    z-index: -1;
    background: radial-gradient(
        color-mix(in srgb, var(--experiment-ink) 22%, transparent) 0.8px,
        transparent 1px
      )
      0 0/20px 20px;
    mask-image: linear-gradient(110deg, transparent 35%, black);
  }
  .artwork::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        90deg,
        var(--experiment-surface),
        color-mix(in srgb, var(--experiment-surface) 84%, transparent) 24%,
        transparent 62%
      ),
      linear-gradient(
        0deg,
        color-mix(in srgb, var(--experiment-surface) 60%, transparent),
        transparent 21%
      );
  }
  .copy {
    padding: clamp(2rem, 4.6vw, 3.85rem) clamp(1.8rem, 4.4vw, 3.5rem);
    width: max-content;
    max-width: 100%;
  }
  .caption,
  .actions,
  .actions > *,
  .colors {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
  }
  .caption {
    font: 550 0.78rem/1.5 var(--font-mono);
    color: var(--experiment-secondary);
    letter-spacing: 0.08em;
  }
  h2 {
    margin: 1rem 0 0.45rem;
    font-size: clamp(2.85rem, 5.15vw, 4.25rem);
    line-height: 1.2;
    font-weight: 690;
    letter-spacing: -0.035em;
  }
  .description {
    color: var(--experiment-secondary);
    font-size: 1.06rem;
    text-wrap: balance;
  }
  .colors {
    margin: 1.15rem 0 1.4rem -0.55rem;
  }
  .invisible {
    visibility: hidden;
  }
  .actions {
    gap: 0.75rem;
  }
  .actions > * {
    min-height: 44px;
    border-radius: 3rem;
    justify-content: center;
    padding: 0.55rem 1.1rem;
    font-size: 0.91rem;
    font-weight: 610;
    cursor: pointer;
  }
  .actions a {
    background: var(--experiment-ink);
    color: var(--experiment-surface);
  }
  .actions button {
    border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
    background: color-mix(in srgb, var(--experiment-ink) 8%, var(--experiment-surface));
  }
  .actions > *:focus-visible {
    outline-color: var(--experiment-ink);
  }
  .actions > *:is(:hover, :active) {
    background: var(--experiment-secondary);
    color: var(--experiment-surface);
  }
  .phase {
    display: flex;
    align-items: center;
    position: absolute;
    bottom: clamp(1.5rem, 4.6vw, 3.85rem);
    right: clamp(1.5rem, 4.4vw, 3.5rem);
    width: min(35%, 21rem);
    border: 1px solid color-mix(in srgb, var(--experiment-ink) 28%, transparent);
    border-radius: 3rem;
    background: color-mix(in srgb, var(--experiment-surface) 82%, transparent);
    padding: 0 0.95rem 0 0.05rem;
    color: var(--experiment-ink);
  }
  .phase button {
    display: grid;
    place-items: center;
    cursor: pointer;
    width: 44px;
    height: 44px;
    flex: none;
    border-radius: 50%;
  }
  .phase button:hover {
    background: color-mix(in srgb, currentColor 16%, transparent);
  }
  .phase label,
  .reading {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  .phase label {
    flex: 1;
    min-width: 0;
    flex-direction: row-reverse;
  }
  .reading {
    font: 500 0.78rem var(--font-mono);
    gap: 0.55rem;
    white-space: nowrap;
  }
  .reading span:last-child {
    width: 4ch;
    text-align: right;
  }
  .phase input {
    appearance: none;
    background: transparent;
    min-width: 0;
    width: 100%;
    height: 44px;
    cursor: ew-resize;
    accent-color: var(--experiment-ink);
    background-image: repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 5px);
    background-repeat: no-repeat;
    background-position: center;
    background-size: 100% 8px;
  }
  .phase input::-webkit-slider-thumb {
    appearance: none;
    width: 7px;
    height: 23px;
    border-radius: 10px;
    background: var(--experiment-ink);
    box-shadow: 0 0 0 2px var(--experiment-surface);
  }
  .phase input::-moz-range-thumb {
    width: 7px;
    height: 23px;
    border-radius: 10px;
    background: var(--experiment-ink);
    border: 2px solid var(--experiment-surface);
  }
  .phase :focus-visible {
    outline-color: currentColor;
    outline-offset: -3px;
  }
  @media (forced-colors: active) {
    .phase input {
      appearance: auto;
    }
  }
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    .phase {
      background: var(--experiment-surface);
    }
  }
  @media (max-width: 46rem) {
    .artwork {
      bottom: auto;
      aspect-ratio: 2.15;
    }
    .artwork::after {
      background: linear-gradient(0deg, var(--experiment-surface), transparent 58%);
    }
    .copy {
      width: 100%;
      padding: clamp(1.1rem, 5vw, 1.75rem);
      padding-top: 41%;
    }
    .phase {
      position: static;
      margin: 0 clamp(1.1rem, 5vw, 1.75rem) clamp(1.1rem, 5vw, 1.75rem);
      width: auto;
      background: color-mix(in srgb, var(--experiment-ink) 6%, var(--experiment-surface));
    }
    .description {
      font-size: 0.96rem;
    }
    .plot {
      bottom: 50%;
    }
    .caption {
      font-size: 0.74rem;
    }
    h2 {
      margin-top: 0.65rem;
      font-size: clamp(2.2rem, 7vw, 2.85rem);
    }
    .colors {
      margin-block: 0.7rem 1rem;
    }
    .actions > * {
      font-size: 0.85rem;
      padding: 0.5rem 0.9rem;
    }
  }
  @media (max-width: 22rem) {
    .actions {
      gap: 0.45rem;
    }
    .actions > * {
      padding-inline: 0.65rem;
      gap: 0.25rem;
    }
  }
</style>
