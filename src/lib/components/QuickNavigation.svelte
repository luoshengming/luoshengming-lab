<script lang="ts">
  import { ChevronRight } from '@lucide/svelte';
  import { page } from '$app/state';
  import { pageHref } from '#lib/links.ts';
  import { categories, projectList } from '#lib/catalog.ts';
  import { collections, scopeUrl } from '#lib/navigation.ts';
  import ToolMark from './ToolMark.svelte';

  let { close }: { close: () => void } = $props();
  const experiments = projectList.filter((p) => p.category === 'experiment');
  const tools = projectList.filter((p) => p.category === 'tool');
</script>

<nav aria-label="快捷导航">
  <div class="line">
    <h2>{categories.experiment}</h2>
    <a href={pageHref('/projects')} onclick={close}>
      项目库 <ChevronRight size={14} aria-hidden="true" />
    </a>
  </div>
  <div class="experiments">
    {#each experiments as p (p.route)}
      <a
        href={pageHref(p.route)}
        onclick={close}
        aria-current={page.route.id === p.route ? 'page' : undefined}
      >
        <span>
          {#if p.cover}<img alt="" src={p.cover} width="200" height="100" />{/if}
        </span>
        {p.title}
      </a>
    {/each}
  </div>
  <h2>{categories.tool}</h2>
  <div class="tools">
    {#each tools as p (p.route)}
      <a
        href={pageHref(p.route)}
        onclick={close}
        aria-current={page.route.id === p.route ? 'page' : undefined}
      >
        {#if p.icon}<ToolMark kind={p.icon} />{/if}
        {p.title}
      </a>
    {/each}
  </div>
  <div class="line">
    <h2>资源导航</h2>
    <a href={pageHref('/resources')} onclick={close}>
      全部资源 <ChevronRight size={14} aria-hidden="true" />
    </a>
  </div>
  <div class="collections">
    {#each collections as group (group.id)}
      <a href={scopeUrl(group.id)} onclick={close}>
        <group.icon size={16} aria-hidden="true" />{group.label}
      </a>
    {/each}
  </div>
</nav>

<style>
  nav {
    padding: 0 0.55rem 0.75rem;
  }
  .line,
  .line a,
  .experiments a,
  .tools a,
  .collections a {
    display: flex;
    align-items: center;
  }
  .line {
    justify-content: space-between;
    gap: 0.4rem;
  }
  h2,
  .line a {
    font-size: 0.85rem;
    font-weight: 620;
  }
  h2 {
    padding-inline: 0.3rem;
  }
  .line a {
    min-height: 44px;
    color: var(--primary);
    gap: 0.15rem;
  }
  .line a:hover {
    text-decoration: underline;
  }
  nav > h2 {
    margin: 1.1rem 0 0.6rem;
  }
  .experiments,
  .tools,
  .collections {
    display: grid;
    gap: 0.35rem;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .tools {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    margin-bottom: 0.5rem;
  }
  .experiments a,
  .tools a,
  .collections a {
    justify-content: center;
    gap: 0.5rem;
    border-radius: 1rem;
    padding: 0.6rem 0.25rem;
    text-align: center;
    text-wrap: balance;
    min-height: 44px;
    font-size: 0.84rem;
    font-weight: 550;
    transition:
      background-color 150ms,
      color 150ms;
  }
  .experiments a,
  .tools a {
    flex-direction: column;
  }
  .experiments a {
    padding: 0.35rem 0.35rem 0.55rem;
  }
  .experiments span {
    width: 100%;
    aspect-ratio: 1.85;
    overflow: hidden;
    border-radius: 0.73rem;
    background: var(--muted);
  }
  .experiments img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale 280ms;
  }
  .experiments a:is(:focus-visible, :hover) img {
    scale: 1.08;
  }
  .collections a {
    background: var(--background);
    border: 1px solid var(--border);
    border-radius: 0.8rem;
  }
  .collections :global(svg) {
    color: var(--accent);
    flex: none;
  }
  nav div:not(.line) a:is(:focus-visible, :hover, [aria-current]) {
    background: var(--selected);
    color: var(--primary);
  }
  [aria-current] {
    box-shadow: inset 0 0 0 1px var(--primary);
  }
  @container lab-viewport (max-width: 36em) {
    nav {
      padding: 0 0.1rem 0.25rem;
    }
    .tools {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .experiments,
    .collections {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .experiments span {
      aspect-ratio: 2.8;
    }
    .experiments a,
    .tools a,
    .collections a {
      font-size: 0.78rem;
      gap: 0.35rem;
    }
    nav > h2 {
      margin: 0.6rem 0 0.2rem;
    }
  }
  @container lab-viewport (max-width: 18em) {
    .tools,
    .collections,
    .experiments {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 6rem), 1fr));
    }
    .line {
      flex-wrap: wrap;
    }
  }
</style>
