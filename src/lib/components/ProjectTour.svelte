<script lang="ts">
  import { ArrowRight, ChevronRight } from '@lucide/svelte';
  import { snapshot } from '$app/navigation';
  import { onMount } from 'svelte';
  import { projects } from '#lib/catalog.ts';
  import { pageHref } from '#lib/links.ts';

  const selection = [projects.particles, projects.trails, projects.terrain, projects.json];
  let selected = $state(0);
  let ready = $state(false);
  const work = $derived(selection[selected]);
  snapshot({
    capture: () => work.route,
    restore: (route) => {
      selected = Math.max(
        0,
        selection.findIndex((p) => p.route === route),
      );
    },
  });
  onMount(() => {
    ready = true;
  });
</script>

<section id="tour" aria-labelledby="tour-title">
  <div class="section-row">
    <h2 id="tour-title">作品导览</h2>
    <a class="text-link" href={pageHref('/projects')}>
      全部项目 <ChevronRight size={15} aria-hidden="true" />
    </a>
  </div>
  <div class="showcase">
    <div class="reel" role="group" aria-label="选择作品">
      {#each selection as entry, index (entry.route)}
        {#snippet thumbnail()}
          <img src={entry.cover} width="80" height="60" alt="" />
          <span>{entry.title}</span>
        {/snippet}
        {#if ready}
          <button
            type="button"
            aria-pressed={index === selected}
            onclick={() => (selected = index)}
          >
            {@render thumbnail()}
          </button>
        {:else}
          <a href={pageHref(entry.route)}>{@render thumbnail()}</a>
        {/if}
      {/each}
    </div>
    <div class="stage" aria-live="polite" aria-atomic="true">
      {#key work.route}
        <div class="scene">
          <img src={work.cover} width="1088" height="460" alt="" />
          <div class="script">
            <span class="number">
              {String(selected + 1).padStart(2, '0')} / {String(selection.length).padStart(
                2,
                '0',
              )}　·　{work.guide.tech}
            </span>
            <h3>{work.title}</h3>
            <p>{work.guide.tryIt}</p>
            <a href={pageHref(work.route)}>
              体验{work.title}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div class="notes">
          <div>
            <h4>怎么实现</h4>
            <p>{work.guide.method}</p>
          </div>
          <div>
            <h4>设计取舍</h4>
            <p>{work.guide.tradeoff}</p>
          </div>
        </div>
      {/key}
    </div>
  </div>
</section>

<style>
  .section-row {
    flex-wrap: wrap;
  }
  .showcase {
    border-radius: 1.7rem;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border);
    background: var(--card);
    overflow: hidden;
  }
  .reel {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.55rem;
    padding: 0.75rem;
  }
  .reel :is(button, a),
  .scene a {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    justify-content: center;
    font-weight: 600;
    min-height: 44px;
    font-size: 0.95rem;
  }
  .reel :is(button, a) {
    padding: 0.55rem;
    border-radius: 1rem;
    transition: background 0.2s;
  }
  .reel button:hover,
  .reel a:hover {
    background: var(--muted);
  }
  .reel button[aria-pressed='true'] {
    background: var(--selected);
    color: var(--primary);
    box-shadow: inset 0 0 0 1px var(--primary);
  }
  .reel img {
    width: clamp(2.5rem, 4.2vw, 3.8rem);
    height: 2.3rem;
    object-fit: cover;
    border-radius: 0.55rem;
  }
  .scene {
    isolation: isolate;
    position: relative;
    background: var(--experiment-surface);
    color: var(--experiment-ink);
  }
  .scene img,
  .scene::after {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -2;
  }
  .scene::after {
    content: '';
    z-index: -1;
    background: linear-gradient(
      90deg,
      var(--experiment-surface) 0%,
      color-mix(in srgb, var(--experiment-surface) 91%, transparent) 34%,
      transparent 74%
    );
  }
  .script {
    padding: clamp(1.5rem, 4vw, 3.25rem);
    max-width: min(50%, 31rem);
  }
  .number {
    font: 550 0.8rem var(--font-mono);
    letter-spacing: 0.045em;
    color: var(--experiment-secondary);
  }
  h3 {
    font-size: clamp(2rem, 4vw, 3.15rem);
    letter-spacing: -0.04em;
    font-weight: 680;
    line-height: 1.3;
    margin: 0.6rem 0;
  }
  p {
    line-height: 1.75;
    text-wrap: pretty;
    font-size: 0.95rem;
  }
  .script p {
    color: var(--experiment-secondary);
  }
  .scene a {
    margin-top: 1.5rem;
    border-radius: 2rem;
    background: var(--experiment-ink);
    color: var(--experiment-surface);
    width: fit-content;
    padding: 0.65rem 1.25rem;
    outline-color: var(--experiment-ink);
  }
  .scene a:is(:hover, :focus-visible) {
    background: var(--experiment-secondary);
  }
  .notes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(1rem, 3.5vw, 3rem);
    padding: clamp(1.2rem, 2.9vw, 2rem);
  }
  .notes p {
    color: var(--muted-foreground);
  }
  h4 {
    font-weight: 650;
    font-size: 1.05rem;
    margin-bottom: 0.45rem;
  }
  @media (prefers-reduced-motion: no-preference) {
    .scene img {
      animation: develop 0.4s ease-out;
    }
    @keyframes develop {
      from {
        opacity: 0.55;
      }
    }
  }
  @container lab-viewport (max-width: 48em) {
    .script {
      max-width: none;
      padding: 1.5rem;
      padding-top: 38%;
    }
    .scene img,
    .scene::after {
      height: auto;
      aspect-ratio: 2.25;
    }
    .scene::after {
      background: linear-gradient(0deg, var(--experiment-surface), transparent 60%);
    }
    .notes {
      grid-template-columns: minmax(0, 1fr);
    }
    .reel :is(button, a) {
      flex-direction: column;
      gap: 0.4rem;
      font-size: 0.82rem;
      padding: 0.45rem 0.1rem;
    }
  }
  @container lab-viewport (max-width: 26em) {
    .reel {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.15rem;
      padding: 0.5rem;
    }
    .reel :is(button, a) {
      flex-direction: row;
      flex-wrap: wrap;
    }
    .reel img {
      width: 1.9rem;
      height: 1.6rem;
    }
    .script {
      padding-inline: 1.15rem;
    }
  }
</style>
