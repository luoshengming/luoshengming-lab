<script lang="ts">
  import { Search, X } from '@lucide/svelte';
  import ViewSwitch from './ViewSwitch.svelte';
  import { snapshot } from '$app/navigation';
  import { onMount } from 'svelte';
  import { pageHref } from '#lib/links.ts';
  import { categories, filterProjects, projectList, type Category } from '#lib/catalog.ts';
  import ExperimentCard from './ExperimentCard.svelte';
  let interactive = $state(false);
  onMount(() => {
    interactive = true;
  });

  let query = $state('');
  let category = $state<Category | 'all'>('all');
  let compact = $state(false);
  let input = $state<HTMLInputElement>();
  snapshot({
    capture: () => ({ query, category, compact }),
    restore: (saved) => {
      query = saved.query;
      category = saved.category;
      compact = saved.compact;
    },
  });
  const filters = [
    { value: 'all', label: '全部' },
    { value: 'tool', label: categories.tool },
    { value: 'experiment', label: categories.experiment },
  ] as const;
  const visible = $derived(filterProjects(query, category));

  function clearFilters() {
    query = '';
    category = 'all';
    input?.focus();
  }
</script>

<section id="projects" class="project-index" aria-labelledby="index-heading">
  <div class="index-heading">
    <div class="section-title">
      <h2 id="index-heading">全部项目</h2>
    </div>
    {#if interactive}
      <div class="local-search" role="search" aria-label="项目搜索">
        <Search size={18} aria-hidden="true" />
        <input
          aria-label="搜索项目"
          placeholder="搜索项目…"
          type="search"
          bind:this={input}
          bind:value={query}
        />
        {#if query}<button
            type="button"
            aria-label="清空搜索"
            onclick={() => {
              query = '';
              input?.focus();
            }}
          >
            <X size={14} />
          </button>{/if}
      </div>
    {/if}
  </div>
  {#if interactive}
    <div class="index-toolbar">
      <div class="filter-bar" role="group" aria-label="项目分类">
        {#each filters as item (item.value)}
          <button
            type="button"
            aria-pressed={category === item.value}
            onclick={() => (category = item.value)}
          >
            {item.label}<span>
              {item.value === 'all'
                ? projectList.length
                : projectList.filter((p) => p.category === item.value).length}
            </span>
          </button>
        {/each}
      </div>
      <ViewSwitch label="项目视图" bind:compact />
    </div>
  {/if}
  <span class="sr-only" role="status">{visible.length} 个匹配项目</span>
  {#if visible.length}
    <div class="project-grid" class:list-view={compact}>
      {#each visible as project (project.route)}
        <ExperimentCard {project} href={pageHref(project.route)} {compact} />
      {/each}
    </div>
  {:else}
    <div class="empty-state">
      <Search size={24} aria-hidden="true" />
      <h3>没有找到匹配的项目</h3>
      <button type="button" class="lab-button" onclick={clearFilters}> 清除筛选 </button>
    </div>
  {/if}
</section>

<style>
  .project-index {
    margin-top: 1.8rem;
  }
  .index-heading,
  .index-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  button {
    cursor: pointer;
  }
  .index-toolbar {
    flex-wrap: wrap;
    margin: 1.25rem 0 1rem;
  }
  .filter-bar {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .filter-bar button {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 44px;
    border: 1px solid transparent;
    border-radius: 0.7rem;
    padding: 0.37rem 0.62rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }
  .filter-bar button span {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }
  .filter-bar {
    padding: 3px;
    background: var(--muted);
    border-radius: 0.85rem;
    gap: 0;
  }
  .filter-bar button[aria-pressed='true'] {
    color: var(--foreground);
    background: var(--card);
    box-shadow: var(--card-shadow);
    font-weight: 650;
  }
  .filter-bar button:hover {
    color: var(--foreground);
  }
  .project-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 16.5rem), 1fr));
    gap: 1rem;
  }
  .project-grid.list-view {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }
  .empty-state {
    min-height: 12rem;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 1rem;
    color: var(--muted-foreground);
    border: 1px dashed var(--border);
    border-radius: 0.5rem;
  }

  @media (max-width: 850px) {
    .project-grid {
      gap: 0.75rem;
    }
  }
  @media (max-width: 43.75rem) {
    .project-index {
      margin-top: 2rem;
    }
    .index-heading {
      flex-wrap: wrap;
    }
    .local-search {
      width: 100%;
    }
    .index-toolbar {
      margin: 0.9rem 0;
      gap: 0.5rem;
    }
    .filter-bar {
      gap: 0;
    }
    .filter-bar button {
      gap: 0.25rem;
      padding: 0.4rem 0.45rem;
      font-size: 0.8125rem;
    }
    .project-grid {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
    }
  }
</style>
