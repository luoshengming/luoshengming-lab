<script lang="ts">
  import { ArrowUpRight, ChevronRight, CircleX, Search, Shapes, X } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { afterNavigate } from '$app/navigation';
  import { searchDestinations } from '#lib/navigation.ts';
  import QuickNavigation from './QuickNavigation.svelte';
  import ToolMark from './ToolMark.svelte';
  import ResourceIcon from './ResourceIcon.svelte';

  let mounted = $state(false);
  let shortcut = $state('Ctrl K');
  let query = $state('');
  let dialog: HTMLDialogElement;
  let input: HTMLInputElement;
  let resultsPanel: HTMLDivElement;
  const results = $derived(searchDestinations(query));
  let active = $state(false);
  let closeButton: HTMLButtonElement;
  onMount(() => {
    shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K';
    mounted = true;
  });
  afterNavigate(() => {
    if (dialog?.open) dialog.close();
  });
  export function openNavigation() {
    open(false);
  }
  function open(search = true) {
    if (!dialog || document.querySelector('dialog[open]')) return;
    // Opening the dialog closes the toolbar menu. Restore focus to its visible trigger.
    document.activeElement
      ?.closest('.site-tools details[open]')
      ?.querySelector('summary')
      ?.focus({ preventScroll: true });
    active = true;
    query = '';
    // Suppress the touch keyboard when the user wants to browse shortcuts.
    input.inert = !search;
    dialog.showModal();
    input.inert = false;
    resultsPanel.scrollTop = 0;
    (search ? input : closeButton).focus({ preventScroll: true });
  }
  function clearSearch() {
    query = '';
    resultsPanel.scrollTop = 0;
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
      event.key.toLowerCase() !== 'k' ||
      !(event.metaKey || event.ctrlKey) ||
      event.altKey ||
      event.shiftKey ||
      event.isComposing
    )
      return;
    event.preventDefault();
    if (dialog.open) input.focus();
    else open();
  }
  function navigateResults(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const results = [...resultsPanel.querySelectorAll<HTMLAnchorElement>('a')];
    if (event.key === 'Enter' && event.target === input && query.trim() && results.length) {
      event.preventDefault();
      results[0].click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !results.length) return;
    event.preventDefault();
    const index = results.findIndex((el) => el === document.activeElement);
    if (event.key === 'ArrowUp' && index === 0) input.focus();
    else
      results[
        event.key === 'ArrowDown'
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
    class="site-search search-trigger"
    aria-label={'搜索整个工作台 ' + shortcut}
    aria-haspopup="dialog"
    aria-keyshortcuts="Control+K Meta+K"
    onclick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      open();
    }}
  >
    <Search size={18} aria-hidden="true" /><span class="sr-only min-[58rem]:not-sr-only">
      搜索整个工作台
    </span><kbd aria-hidden="true">
      {shortcut}
    </kbd>
  </button>
{/if}
<dialog
  bind:this={dialog}
  aria-label="搜索工作台"
  onclose={() => {
    if (!dialog.open) {
      active = false;
      query = '';
    }
  }}
  onpointerdown={backdrop}
  onkeydown={navigateResults}
>
  <div class="search-line">
    <div class="search-field">
      <Search size={19} aria-hidden="true" />
      <input
        bind:this={input}
        bind:value={query}
        oninput={() => (resultsPanel.scrollTop = 0)}
        type="search"
        enterkeyhint="search"
        aria-label="搜索项目与资源"
        placeholder="搜索页面、项目或资源"
      />
      {#if query}
        <button type="button" aria-label="清空搜索" onclick={clearSearch}>
          <CircleX size={17} aria-hidden="true" />
        </button>
      {/if}
    </div>
    <button
      bind:this={closeButton}
      type="button"
      aria-label="关闭搜索"
      onclick={() => dialog.close()}
    >
      <X size={19} />
    </button>
  </div>
  <div class="results" bind:this={resultsPanel}>
    {#if active && !query.trim()}
      <QuickNavigation close={() => dialog.close()} />
    {:else if results.length}
      {#each results as item (item.href)}
        {@const external = 'resource' in item}
        <a
          href={item.href}
          class="result"
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          onclick={() => dialog.close()}
        >
          {#if 'resource' in item}
            <ResourceIcon resource={item.resource} />
          {:else}
            <span class="project-glyph">
              {#if 'icon' in item}
                <item.icon size={19} aria-hidden="true" />
              {:else if item.project.icon}
                <ToolMark kind={item.project.icon} />
              {:else if item.project.cover}
                <img src={item.project.cover} alt="" width="44" height="44" />
              {:else}
                <Shapes size={19} aria-hidden="true" />
              {/if}
            </span>
          {/if}
          <span><b>{item.title}</b><small>{item.hint}</small></span>
          {#if external}
            <ArrowUpRight size={16} class="end" aria-hidden="true" />
          {:else}
            <ChevronRight size={16} class="end" aria-hidden="true" />
          {/if}
        </a>
      {/each}
    {:else if active}<div class="empty">
        <Search size={25} aria-hidden="true" /><strong> 没有找到匹配的内容 </strong><button
          class="text-link"
          type="button"
          onclick={clearSearch}
        >
          清除关键词
        </button>
      </div>{/if}
  </div>
  <div class="search-hints" aria-hidden="true">
    {#if !query.trim() || results.length}
      <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
      <span><kbd>Enter</kbd> 打开</span>
    {/if}
    <span><kbd>Esc</kbd> 关闭</span>
  </div>
  <span class="sr-only" role="status">
    {query.trim() ? results.length + ' 个结果' : '快捷导航'}
  </span>
</dialog>

<style>
  @media (min-width: 58rem) and (max-width: 62rem) {
    .search-trigger kbd {
      display: none;
    }
  }
  .search-line,
  .result {
    display: flex;
    align-items: center;
  }
  dialog[open] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
  }
  .search-hints {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.7rem 1.15rem;
    border-top: 1px solid var(--border);
    font-size: 0.78rem;
    color: var(--muted-foreground);
  }
  .search-hints span:last-child {
    margin-left: auto;
  }
  .search-hints kbd {
    padding: 0.1rem 0.35rem;
    margin-right: 0.15rem;
    border-radius: 0.35rem;
    background: var(--muted);
    font: inherit;
    font-weight: 550;
  }
  dialog {
    padding: 0;
    position: fixed;
    inset: min(12dvh, 7rem) 0 auto;
    margin: auto;
    width: min(41rem, calc(100% - min(2rem, 9vw)));
    max-height: 78dvh;
    overflow: hidden;
    border-radius: 1.5rem;
    background: var(--card);
    color: var(--foreground);
    border: 1px solid var(--border);
    box-shadow: 0 20px 90px rgb(20 22 46 / 0.22);
  }
  dialog::backdrop {
    background: var(--scrim);
  }
  @media (prefers-reduced-transparency: no-preference) and (prefers-contrast: no-preference) {
    dialog::backdrop {
      backdrop-filter: blur(5px);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    dialog[open] {
      animation: reveal 180ms ease-out;
    }
    @keyframes reveal {
      from {
        opacity: 0.65;
        transform: translateY(-6px) scale(0.99);
      }
    }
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
    padding-inline: 0.8rem 0;
    border: 1px solid transparent;
    border-radius: 0.85rem;
    background: var(--muted);
    color: var(--muted-foreground);
    cursor: text;
  }
  .search-field:focus-within {
    border-color: var(--ring);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--ring) 16%, transparent);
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
  .search-line button {
    border-radius: 50%;
    color: var(--muted-foreground);
  }
  .search-line button:is(:hover, :focus-visible) {
    color: var(--primary);
    background: var(--selected);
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
    scroll-padding-block: 0.5rem;
    overscroll-behavior: contain;
    padding: 0.5rem;
  }

  .result {
    gap: 0.85rem;
    padding: 0.4rem 0.7rem;
    border-radius: 0.8rem;
    min-height: 3.4rem;
  }
  .result:hover {
    background: var(--muted);
  }
  dialog:has(input:focus:not(:placeholder-shown))
    .results:not(:has(.result:hover))
    .result:first-of-type,
  .result:focus-visible {
    background: var(--selected);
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
    font-size: 0.8rem;
  }
  .result :global(.end) {
    margin-left: auto;
    color: var(--muted-foreground);
  }
  .project-glyph {
    flex: none;
    width: 2.7rem;
    height: 2.7rem;
    overflow: hidden;
    display: grid;
    place-items: center;
    border-radius: 27%;
    color: var(--primary);
    background: var(--muted);
  }
  .project-glyph :global(.tile) {
    width: 100%;
    height: 100%;
  }
  .project-glyph img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .result > span:nth-child(2) {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .empty {
    display: grid;
    justify-items: center;
    gap: 0.75rem;
    padding: 2.5rem 1rem;
  }
  @media (max-width: 40rem), (max-height: 480px), (pointer: coarse) {
    .search-hints {
      display: none;
    }
  }
  @media (max-width: 640px) {
    dialog {
      inset: calc(0.65rem + env(safe-area-inset-top)) 0 auto;
      max-height: 85dvh;
    }
    .search-line {
      padding: 0.6rem 0.4rem 0.6rem 0.65rem;
    }
    .search-field {
      gap: 0.45rem;
      padding-inline-start: 0.6rem;
    }
    .result {
      gap: 0.65rem;
      padding-inline: 0.45rem;
    }
  }
  @container lab-viewport (max-width: 19em) {
    .search-line {
      padding: 0.35rem;
      gap: 0.2rem;
    }
    .search-field {
      gap: 0.15rem;
      padding-left: 0.35rem;
    }
    .search-field > :global(svg) {
      display: none;
    }
    .result {
      padding: 0.4rem;
      gap: 0.5rem;
    }
    .result :global(.end) {
      display: none;
    }
    .result :global(.app-icon),
    .project-glyph {
      width: 1.5rem;
      height: 1.5rem;
    }
    .empty {
      padding: 1.25rem 0.25rem;
      text-align: center;
    }
  }
</style>
