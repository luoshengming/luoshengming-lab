<script lang="ts">
  import { ArrowUpRight, Bookmark } from '@lucide/svelte';
  import { groups } from '#lib/navigation.ts';
  import { resourceCategories, type Resource } from '#lib/resources.ts';
  import { getBookmarks } from '#lib/bookmarks.svelte.ts';
  import ResourceIcon from './ResourceIcon.svelte';
  let {
    mounted,
    visible,
    compact,
    toggleSaved,
  }: {
    mounted: boolean;
    visible: Resource[];
    compact: boolean;
    toggleSaved: (id: string, button: HTMLButtonElement) => void;
  } = $props();
  const bookmarks = getBookmarks();
  const saved = $derived(bookmarks.ids);
</script>

{#each groups as group (group)}
  {@const items = visible.filter((r) => r.category === group)}
  {#if items.length}
    <section class="resource-group" id={group} aria-label={resourceCategories[group]}>
      <h2>{resourceCategories[group]} <span>{items.length}</span></h2>
      <div class="resource-grid" class:compact>
        {#each items as resource (resource.id)}
          <article class="resource-card">
            <a href={resource.url} target="_blank" rel="noreferrer" class="resource-link">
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
                aria-label={'收藏 ' + resource.title}
                title={saved.includes(resource.id) ? '取消收藏' : '收藏资源'}
                aria-pressed={saved.includes(resource.id)}
                onclick={(event) => toggleSaved(resource.id, event.currentTarget)}
              >
                <Bookmark size={17} fill={saved.includes(resource.id) ? 'currentColor' : 'none'} />
              </button>{/if}
          </article>
        {/each}
      </div>
    </section>
  {/if}
{/each}

<style>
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
  .resource-card:has(.resource-link:is(:hover, :focus-visible)) {
    border-color: color-mix(in srgb, var(--primary) 42%, var(--border));
    box-shadow:
      var(--card-shadow),
      0 7px 22px var(--grid);
  }
  .resource-card {
    transition:
      border-color 0.2s,
      box-shadow 0.2s;
  }
  .resource-card:has([aria-pressed='true']) {
    background: linear-gradient(
      115deg,
      var(--card) 55%,
      color-mix(in srgb, var(--selected) 55%, var(--card))
    );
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
  .resource-link:is(:hover, :focus-visible) h3 {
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
    font-size: 0.875rem;
    text-wrap: pretty;
    color: var(--muted-foreground);
    line-height: 1.6;
    margin: 0.3rem 0 0.5rem;
  }
  .resource-info small {
    color: var(--muted-foreground);
    display: flex;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.78rem;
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
  .save:active {
    background: var(--selected);
  }
  .save[aria-pressed='true'],
  .save:hover {
    color: var(--primary);
  }
  .resource-grid.compact {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.35rem;
  }
  .compact .resource-card {
    align-items: center;
    border-radius: 1rem;
  }
  .compact .resource-link {
    padding: 0.62rem 0.1rem 0.62rem 0.8rem;
    align-items: center;
    flex-direction: row;
  }
  .compact .resource-info p {
    display: none;
  }
  .compact .resource-info {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .compact .resource-info h3 {
    font-size: 0.925rem;
  }
  @media (max-width: 900px) {
    .compact .resource-info {
      display: block;
    }
    .resource-link {
      flex-direction: column;
    }
  }
  @media (max-width: 43.75rem) {
    .resource-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .resource-link {
      flex-direction: row;
    }
  }
  @container (max-width: 15em) {
    .resource-link,
    .compact .resource-link {
      flex-direction: column;
      align-items: flex-start;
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
