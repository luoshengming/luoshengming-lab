<script lang="ts">
  import {
    ArrowUpRight,
    Bookmark,
    BookOpen,
    ChevronRight,
    Grid2x2,
    Palette,
    Search,
    SlidersHorizontal,
    X,
  } from "@lucide/svelte";
  import { onMount, tick } from "svelte";
  import { goto, snapshot } from "$app/navigation";
  import { page } from "$app/state";
  import { pageHref } from "#lib/links.ts";
  import SEO from "#lib/components/SEO.svelte";
  import ResourceIcon from "#lib/components/ResourceIcon.svelte";
  import {
    resources,
    matchesResource,
    resourceCategories,
    type ResourceCategory,
  } from "#lib/resources.ts";
  const groups = Object.keys(resourceCategories) as ResourceCategory[];
  const icons = {
    design: Palette,
    development: BookOpen,
    creation: SlidersHorizontal,
  };
  const savedKey = "lab:resource-bookmarks:v1";
  let saved = $state<string[]>([]);
  let mounted = $state(false);
  let query = $state("");
  snapshot({
    capture: () => query,
    restore: (value) => {
      query = value;
    },
  });
  let searchInput = $state<HTMLInputElement>();
  let collection: HTMLElement;
  let emptyAction = $state<HTMLAnchorElement>();
  const scope = $derived.by(() => {
    const value = mounted ? page.url.searchParams.get("group") : null;
    return value === "saved" || groups.includes(value as ResourceCategory)
      ? value
      : "all";
  });
  const visible = $derived(
    resources.filter(
      (r) =>
        (scope === "all" ||
          scope === r.category ||
          (scope === "saved" && saved.includes(r.id))) &&
        matchesResource(r, query),
    ),
  );
  const filters = $derived([
    { id: "all", label: "全部资源", icon: Grid2x2, count: resources.length },
    { id: "saved", label: "我的收藏", icon: Bookmark, count: saved.length },
    ...groups.map((group) => ({
      id: group,
      label: resourceCategories[group],
      icon: icons[group],
      count: resources.filter((r) => r.category === group).length,
    })),
  ]);
  function scopeUrl(group: string) {
    return pageHref("/resources") + (group === "all" ? "" : "?group=" + group);
  }
  function readSaved() {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
      saved = Array.isArray(value)
        ? resources.filter((r) => value.includes(r.id)).map((r) => r.id)
        : [];
    } catch {
      /* Keep session bookmarks if storage is unavailable. */
    }
  }
  onMount(() => {
    readSaved();
    mounted = true;
    const sync = (event: StorageEvent) => {
      if (event.key === savedKey || event.key === null) readSaved();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  });
  async function toggleSaved(id: string, button: HTMLButtonElement) {
    const focusedIndex =
      scope === "saved" && document.activeElement === button
        ? visible.findIndex((resource) => resource.id === id)
        : -1;
    saved = saved.includes(id)
      ? saved.filter((key) => key !== id)
      : [...saved, id];
    try {
      localStorage.setItem(savedKey, JSON.stringify(saved));
    } catch {
      /* Session-only bookmarks still work. */
    }
    if (focusedIndex >= 0) {
      await tick();
      const buttons = collection.querySelectorAll<HTMLButtonElement>(".save");
      const next =
        buttons[Math.min(focusedIndex, buttons.length - 1)] ?? emptyAction;
      next?.focus();
    }
  }
</script>

<SEO
  title="资源导航"
  description="按用途浏览设计参考、开发文档和创作工具，在本机收藏常用资源。"
/>
<section class="site-frame library">
  <div class="page-intro">
    <div>
      <h1>资源导航</h1>
      <p>设计参考、开发文档与创作工具，按用途整理。</p>
    </div>
    {#if mounted}<div class="local-search" role="search" aria-label="筛选资源">
        <Search size={18} aria-hidden="true" /><input
          bind:this={searchInput}
          type="search"
          bind:value={query}
          placeholder="在资源库中搜索"
          aria-label="在资源库中搜索"
        />{#if query}<button
            type="button"
            aria-label="清空资源搜索"
            onclick={() => {
              query = "";
              searchInput?.focus();
            }}
          >
            <X size={16} />
          </button>{/if}
      </div>{/if}
  </div>
  <div class="library-layout">
    {#if mounted}
      <label class="compact-scope">
        <SlidersHorizontal size={17} aria-hidden="true" />资源分类
        <select
          value={scope}
          onchange={(event) =>
            goto(scopeUrl(event.currentTarget.value), { reset: false })}
        >
          {#each filters as filter (filter.id)}<option value={filter.id}>
              {filter.label}（{filter.count}）
            </option>{/each}
        </select>
      </label>
    {/if}
    <nav class="sidebar" class:interactive={mounted} aria-label="资源分类">
      {#if mounted}
        {#each filters as filter (filter.id)}
          <a
            href={scopeUrl(filter.id)}
            data-sveltekit-keepfocus
            data-sveltekit-noscroll
            aria-current={scope === filter.id ? "true" : undefined}
          >
            <filter.icon size={17} aria-hidden="true" /><span>
              {filter.label}
            </span><small>{filter.count}</small>
          </a>
        {/each}
      {:else}{#each groups as group}<a href={"#" + group}>
            {resourceCategories[group]}
          </a>{/each}{/if}
    </nav>
    <div class="collection" bind:this={collection}>
      <span class="sr-only" role="status">{visible.length} 个资源</span>
      {#each groups as group (group)}
        {@const items = visible.filter((r) => r.category === group)}
        {#if items.length}
          <section
            class="resource-group"
            id={group}
            aria-label={resourceCategories[group]}
          >
            <h2>{resourceCategories[group]} <span>{items.length}</span></h2>
            <div class="resource-grid">
              {#each items as resource (resource.id)}
                <article class="resource-card">
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    class="resource-link"
                  >
                    <ResourceIcon {resource} />
                    <div class="resource-info">
                      <h3>{resource.title}</h3>
                      <p>{resource.description}</p>
                      <small>
                        {new URL(resource.url).hostname}
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </small>
                    </div>
                  </a>
                  {#if mounted}<button
                      type="button"
                      class="save"
                      aria-label={"收藏 " + resource.title}
                      title={saved.includes(resource.id)
                        ? "取消收藏"
                        : "收藏资源"}
                      aria-pressed={saved.includes(resource.id)}
                      onclick={(event) =>
                        toggleSaved(resource.id, event.currentTarget)}
                    >
                      <Bookmark
                        size={17}
                        fill={saved.includes(resource.id)
                          ? "currentColor"
                          : "none"}
                      />
                    </button>{/if}
                </article>
              {/each}
            </div>
          </section>
        {/if}
      {/each}
      {#if !visible.length}
        <div class="empty-library">
          {#if scope === "saved" && !saved.length}<Bookmark
              size={30}
              aria-hidden="true"
            />
            <h2>收藏夹还是空的</h2>
            <p>点资源旁的书签，就能在这台设备上再次找到它。</p>
          {:else}<Search size={30} aria-hidden="true" />
            <h2>没有找到匹配的资源</h2>
            <p>换个关键词，或者浏览全部资源。</p>{/if}
          <a
            bind:this={emptyAction}
            class="soft-button"
            href={pageHref("/resources")}
            onclick={() => (query = "")}
          >
            浏览全部资源 <ChevronRight size={14} />
          </a>
        </div>
      {/if}
    </div>
  </div>
</section>

<style>
  .compact-scope {
    display: none;
  }
  .library {
    padding-block: 2.7rem 4rem;
  }
  .library-layout {
    display: grid;
    grid-template-columns: 11.8rem minmax(0, 1fr);
    gap: 2.25rem;
    margin-top: 2rem;
    align-items: start;
  }
  .sidebar {
    position: sticky;
    top: 5.5rem;
    display: grid;
    gap: 0.2rem;
  }
  .sidebar a {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 44px;
    padding: 0.55rem 0.8rem;
    border-radius: 0.75rem;
    font-weight: 550;
    font-size: 0.88rem;
    color: var(--muted-foreground);
  }
  .sidebar a:hover {
    background: var(--muted);
  }
  .sidebar a[aria-current] {
    color: var(--primary);
    background: var(--selected);
  }
  .sidebar small {
    font-variant-numeric: tabular-nums;
    margin-left: auto;
  }
  .sidebar a:nth-child(3) {
    margin-top: 0.65rem;
  }
  .resource-group + .resource-group {
    margin-top: 1.7rem;
  }
  .resource-group h2 {
    font-size: 1.2rem;
    letter-spacing: -0.035em;
    font-weight: 660;
    margin-bottom: 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .resource-group h2 span {
    color: var(--muted-foreground);
    font-size: 0.75rem;
    background: var(--muted);
    padding: 0.1rem 0.45rem;
    border-radius: 2rem;
  }
  .resource-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .resource-card {
    min-width: 0;
    container-type: inline-size;
    position: relative;
    display: flex;
    align-items: flex-start;
    background: var(--card);
    box-shadow: var(--card-shadow);
    border-radius: 1.15rem;
    border: 1px solid var(--border);
  }
  .resource-link {
    display: flex;
    align-items: flex-start;
    gap: 0.8rem;
    flex: 1;
    min-width: 0;
    padding: 1rem 0.2rem 1rem 1rem;
    border-radius: 1.1rem;
  }
  .resource-link:hover h3 {
    color: var(--primary);
  }
  .resource-info {
    min-width: 0;
  }
  .resource-info h3 {
    font-size: 0.98rem;
    font-weight: 650;
    letter-spacing: -0.025em;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  .resource-info p {
    font-size: 0.8rem;
    color: var(--muted-foreground);
    line-height: 1.6;
    margin: 0.3rem 0 0.5rem;
  }
  .resource-info small {
    color: var(--muted-foreground);
    display: flex;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.69rem;
    overflow-wrap: anywhere;
  }
  .save {
    display: grid;
    place-items: center;
    min-width: 44px;
    min-height: 44px;
    cursor: pointer;
    border-radius: 50%;
    color: var(--muted-foreground);
  }
  .save[aria-pressed="true"],
  .save:hover {
    color: var(--primary);
  }
  .empty-library {
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    text-align: center;
    padding: 3rem 1rem;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 1.25rem;
  }
  .empty-library > :global(svg),
  .empty-library p {
    color: var(--muted-foreground);
  }
  .empty-library h2 {
    font-weight: 650;
    font-size: 1.15rem;
  }
  @media (max-width: 900px) {
    .library-layout {
      grid-template-columns: 9rem minmax(0, 1fr);
      gap: 1rem;
    }
    .resource-link {
      flex-direction: column;
    }
  }
  @media (max-width: 700px) {
    .compact-scope {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 46px;
      padding: 0 0.8rem;
      margin-bottom: 1.2rem;
      border: 1px solid var(--border);
      background: var(--card);
      border-radius: 0.8rem;
      font-size: 0.9rem;
    }
    .compact-scope:focus-within {
      outline: 2px solid var(--ring);
      outline-offset: 2px;
    }
    .compact-scope select {
      margin-left: auto;
      min-height: 44px;
      padding: 0.4rem 0.25rem;
      max-width: 64%;
      color: var(--primary);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .sidebar.interactive {
      display: none;
    }
    .library {
      padding-top: 1.75rem;
    }
    .library-layout {
      display: block;
      margin-top: 1.25rem;
    }
    .sidebar {
      position: static;
      display: flex;
      overflow: auto;
      gap: 0.3rem;
      padding: 0.2rem 0;
      margin-bottom: 1rem;
    }
    .sidebar a {
      white-space: nowrap;
      flex: none;
      gap: 0.4rem;
      padding-inline: 0.7rem;
    }
    .sidebar a:nth-child(3) {
      margin: 0;
    }
    .sidebar small {
      display: none;
    }
    .resource-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .resource-link {
      flex-direction: row;
    }
  }
  @container (max-width: 15em) {
    .resource-link {
      flex-direction: column;
    }
    .resource-info {
      max-width: 100%;
      overflow-wrap: anywhere;
    }
    .resource-info small {
      display: block;
    }
    .resource-info small :global(svg) {
      display: inline-block;
    }
  }
</style>
