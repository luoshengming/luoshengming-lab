<script lang="ts">
  import { Bookmark, ChevronRight, Search } from '@lucide/svelte';
  import { onMount, tick } from 'svelte';
  import { onNavigate, snapshot } from '$app/navigation';
  import { page } from '$app/state';
  import { pageHref } from '#lib/links.ts';
  import { getBookmarks } from '#lib/bookmarks.svelte.ts';
  import { collections } from '#lib/navigation.ts';
  import { matchesResource, resources } from '#lib/resources.ts';
  import SEO from '#lib/components/SEO.svelte';
  import ResourceSearch from '#lib/components/ResourceSearch.svelte';
  import ResourceFilters from '#lib/components/ResourceFilters.svelte';
  import ResourceGrid from '#lib/components/ResourceGrid.svelte';
  import ViewSwitch from '#lib/components/ViewSwitch.svelte';
  let compact = $state(false);
  const bookmarks = getBookmarks();
  const saved = $derived(bookmarks.ids);
  let mounted = $state(false);
  let query = $state('');
  snapshot({
    capture: () => ({ query, compact }),
    restore: (value) => {
      query = value.query;
      compact = value.compact;
    },
  });
  let library: HTMLElement;
  // In-page filters refine a query. A global jump starts a fresh search, and
  // Back/Forward restores the prior filters through the snapshot above.
  // Check the origin before the new results can unmount the empty-state link.
  onNavigate((navigation) => {
    if (
      navigation.type === 'link' &&
      !navigation.to?.url.hash &&
      navigation.event.target instanceof Node &&
      !library.contains(navigation.event.target)
    ) {
      return () => {
        query = '';
      };
    }
  });
  let collection: HTMLElement;
  let emptyAction = $state<HTMLAnchorElement>();
  const scope = $derived.by(() => {
    const value = mounted ? page.url.searchParams.get('group') : null;
    return collections.find((c) => c.id === value)?.id ?? 'all';
  });
  const matches = $derived(resources.filter((r) => matchesResource(r, query)));
  const visible = $derived(
    matches.filter(
      (r) => scope === 'all' || scope === r.category || (scope === 'saved' && saved.includes(r.id)),
    ),
  );
  onMount(() => {
    mounted = true;
  });
  async function toggleSaved(id: string, button: HTMLButtonElement) {
    const focusedIndex =
      scope === 'saved' && document.activeElement === button
        ? visible.findIndex((resource) => resource.id === id)
        : -1;
    bookmarks.toggle(id);
    if (focusedIndex >= 0) {
      await tick();
      const buttons = collection.querySelectorAll<HTMLButtonElement>('.save');
      const next = buttons[Math.min(focusedIndex, buttons.length - 1)] ?? emptyAction;
      next?.focus();
    }
  }
</script>

<SEO title="资源导航" description="按用途浏览设计参考、开发文档和创作工具，在本机收藏常用资源。" />
<section class="site-frame library" bind:this={library}>
  <ResourceSearch {mounted} bind:query />
  <div class="library-layout">
    <ResourceFilters {mounted} {scope} {matches} />
    <div class="collection" bind:this={collection}>
      {#if mounted}<div class="results-bar">
          <span role="status">
            {query.trim() ? '匹配到' : scope === 'saved' ? '已收藏' : '共'}
            <strong>{visible.length}</strong> 个资源
          </span>
          <ViewSwitch label="资源视图" bind:compact />
        </div>{/if}
      {#if bookmarks.temporary}<p role="status" class="tool-hint">
          收藏仅在当前标签页有效，刷新后会丢失本次更改。
        </p>{/if}
      <ResourceGrid {mounted} {visible} {compact} {toggleSaved} />
      {#if !visible.length}
        <div class="empty-library">
          {#if scope === 'saved' && !saved.length}<Bookmark size={30} aria-hidden="true" />
            <h2>收藏夹还是空的</h2>
            <p>点资源旁的书签，就能在这台设备上再次找到它。</p>
          {:else}<Search size={30} aria-hidden="true" />
            <h2>没有找到匹配的资源</h2>
            <p>
              {matches.length ? '其他分类中还有匹配的资源。' : '试试资源名称、域名或用途。'}
            </p>{/if}
          <a
            bind:this={emptyAction}
            class="soft-button"
            href={pageHref('/resources')}
            onclick={() => {
              if (!matches.length) query = '';
            }}
          >
            {matches.length && query.trim() ? '在全部资源中搜索' : '浏览全部资源'}
            <ChevronRight size={14} />
          </a>
        </div>
      {/if}
    </div>
  </div>
</section>

<style>
  .library {
    padding-block: 1.6rem 4rem;
  }
  .results-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.1rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }
  .results-bar strong {
    color: var(--foreground);
    font-weight: 640;
  }
  .library-layout {
    display: grid;
    grid-template-columns: 11.8rem minmax(0, 1fr);
    gap: 2.25rem;
    margin-top: 1.65rem;
    align-items: start;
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
  }
  @media (max-width: 43.75rem) {
    .library {
      padding-top: 1rem;
    }
    .library-layout {
      display: block;
      margin-top: 1rem;
    }
  }
</style>
