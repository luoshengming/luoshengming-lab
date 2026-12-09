<script lang="ts">
  import { Grid2x2, List, Search, X } from "@lucide/svelte";
  import { snapshot } from "$app/navigation";
  import { onMount } from "svelte";
  import { pageHref } from "#lib/links.ts";
  import {
    categories,
    filterProjects,
    projectList,
    type Category,
  } from "#lib/catalog.ts";
  import ExperimentCard from "./ExperimentCard.svelte";
  let interactive = $state(false);
  onMount(() => {
    interactive = true;
  });

  let query = $state("");
  let category = $state<Category | "all">("all");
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
    { value: "all", label: "全部" },
    { value: "tool", label: categories.tool },
    { value: "experiment", label: categories.experiment },
  ] as const;
  const visible = $derived(filterProjects(query, category));

  function clearFilters() {
    query = "";
    category = "all";
    input?.focus();
  }
</script>

<section id="projects" class="project-index" aria-labelledby="index-heading">
  <div class="index-heading">
    <div class="section-title">
      <h2 id="index-heading">全部项目</h2>
    </div>
    {#if interactive}
      <div class="search-box" role="search" aria-label="项目搜索">
        <Search size={15} aria-hidden="true" />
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
              query = "";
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
              {item.value === "all"
                ? projectList.length
                : projectList.filter((p) => p.category === item.value).length}
            </span>
          </button>
        {/each}
      </div>
      <div class="view-switch" role="group" aria-label="项目视图">
        <button
          type="button"
          title="网格视图"
          aria-label="网格视图"
          aria-pressed={!compact}
          onclick={() => (compact = false)}
        >
          <Grid2x2 size={15} />
        </button>
        <button
          type="button"
          title="列表视图"
          aria-label="列表视图"
          aria-pressed={compact}
          onclick={() => (compact = true)}
        >
          <List size={17} />
        </button>
      </div>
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
      <button type="button" class="lab-button" onclick={clearFilters}>
        清除筛选
      </button>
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

  .search-box {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    width: 14rem;
    min-height: 44px;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 0 0.7rem;
    color: var(--muted-foreground);
    background: var(--card);
  }
  .search-box button {
    min-width: 44px;
    min-height: 44px;
    display: grid;
    place-items: center;
  }
  .search-box:focus-within {
    border-color: var(--primary);
    outline: 1px solid var(--primary);
  }
  .search-box input {
    min-height: 44px;
    font-size: 0.94rem;
    outline: none;
    width: 100%;
    min-width: 0;
    background: transparent;
    color: var(--foreground);
  }
  .search-box input::placeholder {
    color: var(--muted-foreground);
  }
  .search-box input::-webkit-search-cancel-button {
    display: none;
  }

  .index-toolbar {
    flex-wrap: wrap;
    margin: 1.25rem 0 1rem;
  }
  button {
    cursor: pointer;
  }
  .filter-bar,
  .view-switch {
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
    font-size: 0.77rem;
  }
  .filter-bar button span {
    font-family: var(--font-mono);
    font-size: 0.64rem;
    opacity: 0.9;
  }
  .filter-bar {
    padding: 3px;
    background: var(--muted);
    border-radius: 0.85rem;
    gap: 0;
  }
  .filter-bar button[aria-pressed="true"] {
    color: var(--foreground);
    background: var(--card);
    box-shadow: var(--card-shadow);
    font-weight: 650;
  }
  .filter-bar button:hover,
  .view-switch button:hover {
    color: var(--foreground);
  }
  .view-switch {
    border: 1px solid var(--border);
    border-radius: 0.7rem;
    padding: 2px;
    gap: 1px;
  }
  .view-switch button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 0.55rem;
    color: var(--muted-foreground);
  }
  .view-switch button[aria-pressed="true"] {
    color: var(--foreground);
    background: var(--muted);
  }
  .project-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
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
  @media (max-width: 700px) {
    .project-index {
      margin-top: 2rem;
    }
    .index-heading {
      flex-wrap: wrap;
    }
    .search-box input {
      font-size: 1rem;
    }
    .search-box {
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
      padding: 0.4rem 0.45rem;
    }
    .project-grid {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    }
  }
</style>
