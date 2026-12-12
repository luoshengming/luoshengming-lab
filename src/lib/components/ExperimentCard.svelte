<script lang="ts">
  import ToolMark from './ToolMark.svelte';
  import { ChevronRight } from '@lucide/svelte';
  import { categories, type Project } from '#lib/catalog.ts';
  let {
    project,
    href,
    compact = false,
  }: { project: Project; href: string; compact?: boolean } = $props();
</script>

<a {href} class="project-card group" class:compact>
  {#if !compact}
    <div class="project-cover">
      {#if project.cover}<img
          src={project.cover}
          alt=""
          width="800"
          height="360"
          loading="lazy"
          decoding="async"
        />{:else if project.icon}<ToolMark kind={project.icon} poster />{:else}<span
          class="cover-placeholder"
        >
          {project.english}
        </span>{/if}
    </div>
  {/if}
  <div class="project-info">
    <p class="project-kind">
      <i class:tool={project.category === 'tool'} aria-hidden="true"></i>{categories[
        project.category
      ]} <span>/ {project.english}</span>
    </p>
    <div class="project-title">
      <h3>{project.title}</h3>
      <ChevronRight size={19} aria-hidden="true" />
    </div>
    <p class="project-desc">{project.description}</p>
  </div>
</a>

<style>
  .project-card {
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 1.25rem;
    box-shadow: var(--card-shadow);
    overflow: hidden;
    background: var(--card);
    display: flex;
    flex-direction: column;
    transition:
      border-color 180ms,
      box-shadow 180ms;
  }
  .project-card:is(:focus-visible, :active) {
    border-color: var(--primary);
  }
  @media (hover: hover) {
    .project-card:hover {
      border-color: color-mix(in srgb, var(--primary) 30%, var(--border));
      box-shadow: var(--floating-shadow);
    }
  }
  .project-cover {
    overflow: hidden;
    border-bottom: 1px solid var(--border);
    aspect-ratio: 2.22;
    background: var(--muted);
  }
  .project-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .project-cover img {
      transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .project-card:hover img {
      transform: scale(1.035);
    }
  }
  .cover-placeholder {
    display: grid;
    place-items: center;
    height: 100%;
    font-family: var(--font-mono);
    color: var(--primary);
  }
  .project-info {
    padding: 1.05rem 1.15rem 1.15rem;
  }
  .project-kind,
  .project-title {
    display: flex;
    align-items: center;
  }
  .project-kind {
    gap: 0.4rem;
    color: var(--muted-foreground);
    font: 0.78rem var(--font-sans);
    line-height: 1.5;
  }
  .project-kind i {
    width: 5px;
    height: 5px;
    background: var(--accent);
    border-radius: 50%;
  }
  .project-kind .tool {
    background: var(--primary);
  }
  .project-kind span {
    letter-spacing: 0.02em;
  }
  .project-title {
    justify-content: space-between;
    gap: 1rem;
    margin: 0.55rem 0 0.35rem;
  }
  .project-title h3 {
    font-size: 1.23rem;
    font-weight: 640;
    letter-spacing: -0.025em;
  }
  .project-title :global(svg) {
    color: var(--muted-foreground);
  }
  .project-card:hover .project-title :global(svg) {
    color: var(--primary);
  }
  .project-desc {
    color: var(--muted-foreground);
    font-size: 0.875rem;
    text-wrap: balance;
    line-height: 1.75;
  }
  .compact .project-info {
    display: grid;
    grid-template-columns: 1fr 1.6fr;
    column-gap: 1rem;
    align-items: center;
  }
  .compact .project-kind {
    grid-column: 1 / -1;
  }
  @media (max-width: 600px) {
    .compact .project-info {
      display: block;
    }
  }
</style>
