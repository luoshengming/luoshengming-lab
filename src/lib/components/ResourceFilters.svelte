<script lang="ts">
  import { Bookmark, Grid2x2, SlidersHorizontal } from '@lucide/svelte';
  import { goto } from '$app/navigation';
  import { collections, groups, scopeUrl, type ResourceScope } from '#lib/navigation.ts';
  import { resourceCategories, type Resource } from '#lib/resources.ts';
  import { getBookmarks } from '#lib/bookmarks.svelte.ts';
  let { mounted, scope, matches }: { mounted: boolean; scope: ResourceScope; matches: Resource[] } =
    $props();
  const bookmarks = getBookmarks();
  const savedCount = $derived(matches.filter((r) => bookmarks.ids.includes(r.id)).length);
  const savedAction = $derived(scope === 'saved' ? '返回全部资源' : '我的收藏');
  const filters = $derived([
    { id: 'all' as const, label: '全部资源', icon: Grid2x2, count: matches.length },
    ...collections.map((c) => ({
      ...c,
      count: c.id === 'saved' ? savedCount : matches.filter((r) => r.category === c.id).length,
    })),
  ]);
</script>

{#if mounted}
  <div class="compact-tools">
    <label class="compact-scope">
      <SlidersHorizontal size={17} aria-hidden="true" />资源分类
      <select
        value={scope}
        onchange={(event) =>
          goto(scopeUrl(event.currentTarget.value as ResourceScope), { reset: false })}
      >
        {#each filters as filter (filter.id)}<option value={filter.id}>
            {filter.label}（{filter.count}）
          </option>{/each}
      </select>
    </label>
    <a
      class="saved-link"
      href={scopeUrl(scope === 'saved' ? 'all' : 'saved')}
      class:showingSaved={scope === 'saved'}
      aria-label={scope === 'saved'
        ? '返回全部资源，已收藏 ' + savedCount + ' 项'
        : '我的收藏 ' + savedCount + ' 项'}
    >
      <Bookmark size={17} fill={scope === 'saved' ? 'currentColor' : 'none'} aria-hidden="true" />
      <span>{savedAction}</span>{savedCount}
    </a>
  </div>
{/if}
<nav class="sidebar" class:interactive={mounted} aria-label="资源分类">
  {#if mounted}
    {#each filters as filter (filter.id)}
      <a href={scopeUrl(filter.id)} aria-current={scope === filter.id ? 'true' : undefined}>
        <filter.icon size={17} aria-hidden="true" /><span>
          {filter.label}
        </span><small>{filter.count}</small>
      </a>
    {/each}
  {:else}{#each groups as group}<a href={'#' + group}>
        {resourceCategories[group]}
      </a>{/each}{/if}
</nav>

<style>
  .compact-tools {
    display: none;
  }
  .sidebar {
    position: sticky;
    top: calc(var(--site-toolbar-height) + 1rem + env(safe-area-inset-top));
    max-height: calc(100dvh - var(--site-toolbar-height) - 2rem - env(safe-area-inset-top));
    overflow: auto;
    background: var(--card);
    border-radius: 1.2rem;
    border: 1px solid var(--border);
    padding: 0.45rem;
    box-shadow: var(--card-shadow);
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
    margin-top: 0.45rem;
  }
  @media (max-width: 900px) {
    .sidebar {
      padding: 0.25rem;
    }
    .sidebar a {
      gap: 0.4rem;
      padding-inline: 0.55rem;
    }
  }
  @media (max-width: 43.75rem) {
    .compact-tools {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.85rem;
    }
    .saved-link span {
      display: none;
    }
    .saved-link {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.38rem;
      min-width: 44px;
      min-height: 46px;
      padding: 0 0.65rem;
      border-radius: 0.8rem;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--primary);
      font-size: 0.85rem;
    }
    .saved-link.showingSaved {
      background: var(--selected);
    }
    .compact-scope {
      display: flex;
      flex: 1;
      min-width: 0;
      align-items: center;
      gap: 0.5rem;
      min-height: 46px;
      padding: 0 0.8rem;

      border: 1px solid var(--control-border);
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
      min-width: 0;
      color: var(--primary);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .sidebar.interactive {
      display: none;
    }
    .sidebar {
      position: static;
      max-height: none;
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
  }
  @media (max-width: 24rem) {
    .compact-scope {
      gap: 0.3rem;
      font-size: 0.8125rem;
      padding-inline: 0.45rem;
    }
    .compact-scope :global(svg) {
      display: none;
    }
    .compact-scope select {
      padding-inline: 0;
    }
    .saved-link {
      gap: 0.2rem;
      padding-inline: 0.4rem;
    }
  }
  @media (max-width: 20rem) {
    .compact-tools {
      flex-wrap: wrap;
    }
    .compact-scope {
      flex-basis: 100%;
    }
    .saved-link {
      flex: 1;
    }
    .saved-link span {
      display: inline;
    }
  }
</style>
