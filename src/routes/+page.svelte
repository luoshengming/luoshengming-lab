<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { ChevronRight, History, X, Bookmark } from '@lucide/svelte';
  import { pageHref } from '#lib/links.ts';
  import WorkbenchHero from '#lib/components/WorkbenchHero.svelte';
  import ExperimentCard from '#lib/components/ExperimentCard.svelte';
  import { projectList, projects } from '#lib/catalog.ts';
  import ToolShelf from '#lib/components/ToolShelf.svelte';
  import ResourceIcon from '#lib/components/ResourceIcon.svelte';
  import SEO from '#lib/components/SEO.svelte';
  import { quickResources, resourceCategories } from '#lib/resources.ts';
  import { getBookmarks } from '#lib/bookmarks.svelte.ts';
  import { scopeUrl } from '#lib/navigation.ts';
  import { recentKey, recentProjects, clearRecentProjects } from '#lib/workbench.ts';

  const selection = projectList
    .filter(
      (project) => project.category === 'experiment' && project.route !== projects.trails.route,
    )
    .slice(0, 3);
  let recent = $state<ReturnType<typeof recentProjects>>([]);
  const bookmarks = getBookmarks();
  const saved = $derived(bookmarks.ids);
  let intro: HTMLHeadingElement;
  function refresh() {
    recent = recentProjects();
  }
  onMount(() => {
    refresh();
    const sync = (e: StorageEvent) => {
      if (e.key === recentKey || e.key === null) refresh();
    };
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', refresh);
    };
  });

  async function clearRecent() {
    clearRecentProjects();
    recent = [];
    await tick();
    intro.focus({ preventScroll: true });
  }
</script>

<SEO />
<div class="site-frame home">
  <div class="intro">
    <h1 bind:this={intro} tabindex="-1">探索工作台</h1>
    {#if recent.length}
      <nav class="recent" aria-label="最近使用">
        <span><History size={15} aria-hidden="true" />最近使用</span>
        {#each recent as project (project.route)}
          <a href={pageHref(project.route)}>{project.title}</a>
        {/each}
        <button type="button" aria-label="清除最近使用" title="清除最近使用" onclick={clearRecent}>
          <X size={16} aria-hidden="true" />
        </button>
      </nav>
    {/if}
    <a class="author" href={pageHref('/about') + '#tour'}>
      <span>luoshengming</span> 作品导览 <ChevronRight size={14} aria-hidden="true" />
    </a>
  </div>
  <WorkbenchHero />
  <ToolShelf />
  <section id="projects" aria-labelledby="featured-projects">
    <div class="section-row">
      <h2 id="featured-projects">项目选集</h2>
      <a class="text-link" href={pageHref('/projects')}>
        浏览项目库 <ChevronRight size={15} aria-hidden="true" />
      </a>
    </div>
    <div class="project-preview">
      {#each selection as project (project.route)}
        <ExperimentCard {project} href={pageHref(project.route)} />
      {/each}
    </div>
  </section>
  <section class="quick" aria-labelledby="quick-heading">
    <div class="section-row">
      <h2 id="quick-heading">快速访问</h2>
      <div class="library-links">
        {#if saved.length}
          <a class="text-link" href={scopeUrl('saved')}>
            <Bookmark size={15} aria-hidden="true" />我的收藏
          </a>
        {/if}
        <a class="text-link" href={pageHref('/resources')}>
          浏览资源库 <ChevronRight size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
    {#if bookmarks.temporary}<p class="tool-hint" role="status">
        收藏仅在当前标签页有效，刷新后会丢失本次更改。
      </p>{/if}
    <div class="quick-grid">
      {#each quickResources(saved) as resource (resource.id)}
        <a href={resource.url} target="_blank" rel="noreferrer">
          <ResourceIcon {resource} /><span>
            <b>{resource.short}</b><small>
              {saved.includes(resource.id) ? '已收藏' : resourceCategories[resource.category]}
            </small>
          </span>
        </a>
      {/each}
    </div>
  </section>
</div>

<style>
  .home {
    padding-block: clamp(0.85rem, 1.9vw, 1.6rem) 1rem;
  }
  .intro,
  .author {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }
  .intro {
    justify-content: space-between;
    column-gap: 0.75rem;
    margin-bottom: clamp(0.65rem, 1.1vw, 1rem);
  }
  .intro h1 {
    font-size: clamp(1.4rem, 2.65vw, 1.9rem);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: -0.04em;
  }
  .author {
    min-height: 44px;
    font: 600 0.9rem var(--font-sans);
    color: var(--primary);
    gap: 0.35rem;
  }
  .author span {
    color: var(--muted-foreground);
    font: 500 0.8rem var(--font-mono);
    margin-right: 0.4rem;
  }
  .recent {
    order: 2;
  }
  @media (min-width: 60rem) {
    .recent {
      order: 0;
    }
  }
  @media (max-width: 38rem) {
    .author span {
      display: none;
    }
  }
  .author:hover {
    text-decoration: underline;
  }
  .library-links,
  .recent,
  .recent > * {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }
  .library-links {
    column-gap: 1rem;
  }
  .quick .section-row {
    flex-wrap: wrap;
    row-gap: 0;
  }
  .recent {
    max-width: 100%;
    column-gap: 0.3rem;
    color: var(--muted-foreground);
    font-size: 0.84rem;
  }
  .recent > * {
    min-height: 44px;
    gap: 0.4rem;
    overflow-wrap: anywhere;
  }
  .recent span {
    margin-right: 0.3rem;
  }
  .recent a {
    color: var(--primary);
    padding-inline: 0.55rem;
    font-weight: 550;
    border-radius: var(--radius);
  }
  .recent button {
    cursor: pointer;
    width: 44px;
    justify-content: center;
    border-radius: 50%;
  }
  .recent a:hover,
  .recent button:hover {
    background: var(--muted);
  }
  @media (max-width: 60rem) {
    .recent {
      column-gap: 0.1rem;
    }
  }
  @media (max-width: 36rem) {
    .author {
      font-size: 0.85rem;
    }
    .recent {
      width: 100%;
      gap: 0.3rem;
    }
    .recent a {
      padding-inline: 0.2rem;
    }
    .recent button {
      margin-left: auto;
    }
    .recent a:not(:first-of-type) {
      display: none;
    }
  }
  .quick {
    margin-block: clamp(1.25rem, 2.95vw, 2.4rem);
  }
  #projects {
    margin-top: clamp(1.4rem, 2.8vw, 2.4rem);
  }
  .project-preview {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }
  .quick-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    padding: 0.45rem;
    background: var(--card);
    border-radius: var(--radius-2xl);
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border);
  }
  .quick-grid a {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    padding: 0.85rem clamp(0.5rem, 1.1vw, 1rem);
    border-radius: var(--radius-xl);
    outline-offset: -2px;
    transition: background-color 160ms;
  }
  .quick-grid b,
  .quick-grid small {
    display: block;
    overflow-wrap: anywhere;
  }
  .quick-grid b {
    font-size: 0.9rem;
    font-weight: 620;
    letter-spacing: -0.02em;
    line-height: 1.3;
  }
  .quick-grid small {
    font-size: 0.78rem;
    color: var(--muted-foreground);
    margin-top: 0.2rem;
  }
  .quick-grid a:active {
    background: var(--selected);
  }
  @media (hover: hover) {
    .quick-grid a:hover {
      background: var(--muted);
    }
  }
  @media (max-width: 69rem) {
    .quick-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 44rem) {
    .project-preview {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 38rem) {
    .home {
      padding-top: 0.65rem;
    }
    .quick-grid a {
      flex-direction: column;
      text-align: center;
      gap: 0.45rem;
      padding: 0.8rem 0.1rem;
    }
    .quick-grid b {
      font-size: 0.8125rem;
    }
    .quick-grid small {
      display: none;
    }
  }
  @media (max-width: 18rem) {
    .quick-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
