<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronDown, Lightbulb, ArrowRight } from '@lucide/svelte';
  import type { Project } from '#lib/catalog.ts';
  import { pageHref } from '#lib/links.ts';
  import CopyButton from './CopyButton.svelte';

  let { project }: { project: Project } = $props();
  let link = $state('');
  // Share a clean entry point. Tool inputs and recipe fragments stay private.
  onMount(() => {
    link = new URL(pageHref(project.route), location.origin).href;
  });
</script>

<details>
  <summary>
    <Lightbulb size={16} aria-hidden="true" />玩法与实现 <ChevronDown
      class="chevron"
      size={15}
      aria-hidden="true"
    />
  </summary>
  <div class="guide">
    <div class="prompt">
      <h2>试试看</h2>
      <p>{project.guide.tryIt}</p>
    </div>
    <div>
      <h2>{project.guide.tech}</h2>
      <p>{project.guide.method}</p>
    </div>
    <div>
      <h2>设计取舍</h2>
      <p>{project.guide.tradeoff}</p>
    </div>
    <div class="links">
      <a class="text-link" href={pageHref('/about') + '#tour'}>
        作品导览 <ArrowRight size={15} aria-hidden="true" />
      </a>
      <CopyButton text={link} label="复制作品链接" />
    </div>
  </div>
</details>

<style>
  details {
    margin-top: 0.5rem;
  }
  summary,
  .links {
    display: flex;
    align-items: center;
    gap: 0.42rem;
  }
  summary {
    width: fit-content;
    cursor: pointer;
    color: var(--primary);
    list-style: none;
    min-height: 44px;
    font-size: 0.9rem;
    font-weight: 570;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary :global(.chevron) {
    transition: rotate 0.2s;
  }
  details[open] summary :global(.chevron) {
    rotate: 180deg;
  }
  .guide {
    background: var(--card);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 2rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-2xl);
    padding: clamp(1rem, 2.5vw, 1.6rem);
    font-size: 0.95rem;
  }
  .prompt,
  .links {
    grid-column: 1/-1;
  }
  .prompt {
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border);
  }
  h2 {
    font-weight: 650;
    margin-bottom: 0.3rem;
  }
  p {
    color: var(--muted-foreground);
    line-height: 1.8;
    text-wrap: pretty;
  }
  .links {
    justify-content: space-between;
    flex-wrap: wrap;
  }
  @media (max-width: 43.75rem) {
    .guide {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
