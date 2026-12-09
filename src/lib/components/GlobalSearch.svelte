<script lang="ts">
  import {
    ArrowUpRight,
    ChevronRight,
    Search,
    Shapes,
    X,
  } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import { pageHref } from "#lib/links.ts";
  import { filterProjects } from "#lib/catalog.ts";
  import { matchesResource, resources } from "#lib/resources.ts";
  import ResourceIcon from "./ResourceIcon.svelte";

  let mounted = $state(false);
  let shortcut = $state("Ctrl K");
  let query = $state("");
  let dialog: HTMLDialogElement;
  let input: HTMLInputElement;
  const projects = $derived(filterProjects(query, "all"));
  const links = $derived(resources.filter((r) => matchesResource(r, query)));
  onMount(() => {
    shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘ K" : "Ctrl K";
    mounted = true;
  });
  afterNavigate(() => {
    if (dialog?.open) dialog.close();
  });
  function open() {
    if (!dialog || dialog.open) return;
    query = "";
    dialog.showModal();
    input.focus();
  }
  function backdrop(event: PointerEvent) {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  }
  function shortcutKey(event: KeyboardEvent) {
    if (
      event.key.toLowerCase() !== "k" ||
      !(event.metaKey || event.ctrlKey) ||
      event.altKey ||
      event.shiftKey ||
      event.isComposing
    )
      return;
    event.preventDefault();
    open();
  }
  function navigateResults(event: KeyboardEvent) {
    if (event.isComposing) return;
    const results = [...dialog.querySelectorAll<HTMLAnchorElement>(".result")];
    if (event.key === "Enter" && event.target === input && results.length) {
      event.preventDefault();
      results[0].click();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(event.key) || !results.length)
      return;
    event.preventDefault();
    const index = results.findIndex((el) => el === document.activeElement);
    if (event.key === "ArrowUp" && index === 0) input.focus();
    else
      results[
        event.key === "ArrowDown"
          ? (index + 1) % results.length
          : index < 0
            ? results.length - 1
            : index - 1
      ].focus();
  }
</script>

<svelte:window onkeydown={shortcutKey} />
{#if mounted}
  <button
    type="button"
    class="search-trigger"
    aria-label={"搜索整个工作台 " + shortcut}
    aria-haspopup="dialog"
    aria-keyshortcuts="Control+K Meta+K"
    onclick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      open();
    }}
  >
    <Search size={16} aria-hidden="true" /><span>搜索整个工作台</span><kbd
      aria-hidden="true"
    >
      {shortcut}
    </kbd>
  </button>
{/if}
<dialog
  bind:this={dialog}
  aria-label="搜索工作台"
  onpointerdown={backdrop}
  onkeydown={navigateResults}
>
  <div class="search-line">
    <label class="search-field">
      <Search size={19} aria-hidden="true" />
      <input
        bind:this={input}
        bind:value={query}
        type="search"
        aria-label="搜索项目与资源"
        placeholder="搜索项目、资源或关键词"
      />
    </label>
    <button type="button" aria-label="关闭搜索" onclick={() => dialog.close()}>
      <X size={19} />
    </button>
  </div>
  <div class="results">
    {#if projects.length}<h2>站内项目</h2>
      {#each projects as p (p.route)}<a
          href={pageHref(p.route)}
          class="result"
          onclick={() => dialog.close()}
        >
          <span class="project-glyph">
            <Shapes size={19} aria-hidden="true" />
          </span><span>
            <b>{p.title}</b><small>{p.english}</small>
          </span><ChevronRight size={16} class="end" aria-hidden="true" />
        </a>{/each}
    {/if}
    {#if links.length}<h2>资源导航</h2>
      {#each links as r (r.id)}<a
          href={r.url}
          class="result"
          target="_blank"
          rel="noreferrer"
          onclick={() => dialog.close()}
        >
          <ResourceIcon resource={r} /><span>
            <b>{r.title}</b><small>{new URL(r.url).hostname}</small>
          </span><ArrowUpRight size={16} class="end" aria-hidden="true" />
        </a>{/each}
    {/if}
    {#if !projects.length && !links.length}<div class="empty">
        <Search size={25} aria-hidden="true" /><strong>
          没有找到匹配的内容
        </strong><button
          class="text-link"
          type="button"
          onclick={() => {
            query = "";
            input.focus();
          }}
        >
          清除关键词
        </button>
      </div>{/if}
  </div>
  <span class="sr-only" role="status">
    {projects.length + links.length} 个结果
  </span>
</dialog>

<style>
  .search-trigger,
  .search-line,
  .result {
    display: flex;
    align-items: center;
  }
  .search-trigger {
    gap: 0.5rem;
    height: 2.75rem;
    padding: 0 0.8rem;
    color: var(--muted-foreground);
    font-size: 0.78rem;
    border-radius: 1rem;
    cursor: pointer;
  }
  .search-trigger:hover {
    background: var(--muted);
  }
  kbd {
    padding: 0.12rem 0.33rem;
    border: 1px solid var(--border);
    border-radius: 0.3rem;
    font: 0.64rem var(--font-sans);
    white-space: nowrap;
  }
  dialog {
    padding: 0;
    position: fixed;
    inset: min(14vh, 8rem) 0 auto;
    margin: auto;
    width: min(36rem, calc(100% - 2rem));
    max-height: 76dvh;
    overflow: hidden;
    border-radius: 1.35rem;
    background: var(--card);
    color: var(--foreground);
    border: 1px solid var(--border);
    box-shadow: 0 20px 90px rgb(20 22 46 / 0.22);
  }
  dialog::backdrop {
    background: rgb(17 18 25 / 0.36);
  }
  .search-line {
    padding: 0.5rem 0.65rem;
    gap: 0.35rem;
    border-bottom: 1px solid var(--border);
  }
  .search-field {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex: 1;
    min-width: 0;
    padding-inline: 0.8rem;
    border: 1px solid transparent;
    border-radius: 0.85rem;
    background: var(--muted);
    color: var(--muted-foreground);
    cursor: text;
  }
  .search-field:focus-within {
    border-color: color-mix(
      in srgb,
      var(--muted-foreground) 70%,
      var(--border)
    );
    color: var(--primary);
  }
  .search-field input {
    flex: 1;
    min-width: 0;
    min-height: 44px;
    appearance: none;
    outline: none;
    background: transparent;
    color: var(--foreground);
    caret-color: var(--primary);
    font-size: 1rem;
  }
  .search-field input::placeholder {
    color: var(--muted-foreground);
  }
  @media (forced-colors: active) {
    .search-field:focus-within {
      outline: 2px solid Highlight;
    }
  }
  .search-line button,
  .empty button {
    min-height: 44px;
    min-width: 44px;
    display: grid;
    place-items: center;
    cursor: pointer;
  }
  .results {
    overflow: auto;
    scrollbar-gutter: stable;
    max-height: calc(76dvh - 4rem);
    overscroll-behavior: contain;
    padding: 0.5rem;
  }
  h2 {
    color: var(--muted-foreground);
    font-size: 0.75rem;
    font-weight: 600;
    margin: 0.7rem 0.7rem 0.35rem;
  }
  .result {
    gap: 0.85rem;
    padding: 0.4rem 0.7rem;
    border-radius: 0.8rem;
    min-height: 3.4rem;
  }
  .result:hover,
  .result:focus-visible {
    background: var(--muted);
  }
  .result:focus-visible {
    outline-offset: -2px;
  }
  .result b,
  .result small {
    display: block;
  }
  .result b {
    font-size: 0.93rem;
    font-weight: 600;
  }
  .result small {
    color: var(--muted-foreground);
    font-size: 0.73rem;
  }
  .result :global(.end) {
    margin-left: auto;
    color: var(--muted-foreground);
  }
  .project-glyph {
    width: 2.7rem;
    height: 2.7rem;
    display: grid;
    place-items: center;
    border-radius: 27%;
    color: var(--primary);
    background: var(--muted);
  }
  .empty {
    display: grid;
    justify-items: center;
    gap: 0.75rem;
    padding: 2.5rem 1rem;
  }
  @media (max-width: 850px) {
    .search-trigger {
      width: 44px;
      justify-content: center;
      padding: 0;
    }
    .search-trigger span,
    .search-trigger kbd {
      display: none;
    }
  }
  @media (max-width: 640px) {
    dialog {
      inset: calc(0.65rem + env(safe-area-inset-top)) 0 auto;
      max-height: 85dvh;
    }
    .results {
      max-height: calc(85dvh - 4rem);
    }
  }
</style>
