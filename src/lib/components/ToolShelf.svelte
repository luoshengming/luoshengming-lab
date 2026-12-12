<script lang="ts">
  import { onMount } from 'svelte';
  import { SlidersHorizontal, X, Grid2x2 } from '@lucide/svelte';
  import { projectList, type Project } from '#lib/catalog.ts';
  import { pageHref } from '#lib/links.ts';
  import ToolMark from './ToolMark.svelte';

  const storageKey = 'lab:shortcuts:v1';
  const limit = 5;
  const defaults = projectList.filter((item) => item.category === 'tool').slice(0, limit);
  let shortcuts = $state.raw<Project[]>(defaults);
  let selected = $state<string[]>([]);
  let dialog: HTMLDialogElement;
  let sessionOnly = $state(false);

  function resolveChoices(routes: unknown): Project[] {
    if (!Array.isArray(routes)) return defaults;
    const choices = projectList.filter((p) => routes.includes(p.route)).slice(0, limit);
    return choices.length ? choices : defaults;
  }
  function reload() {
    try {
      shortcuts = resolveChoices(JSON.parse(localStorage.getItem(storageKey) ?? 'null'));
    } catch {
      // Defaults and in-memory customization work even if storage is blocked.
    }
  }
  onMount(() => {
    reload();
    const sync = (e: StorageEvent) => {
      if (e.key === null || e.key === storageKey) reload();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  });
  function open() {
    selected = shortcuts.map((p) => p.route);
    dialog.showModal();
  }
  function save() {
    if (!selected.length || selected.length > limit) return;
    shortcuts = resolveChoices(selected);
    try {
      localStorage.setItem(storageKey, JSON.stringify(shortcuts.map((p) => p.route)));
      sessionOnly = false;
    } catch {
      sessionOnly = true;
    }
    dialog.close();
  }
</script>

<section aria-labelledby="tools-heading" class="shelf">
  <div class="section-row">
    <h2 id="tools-heading">我的工具</h2>
    <button class="text-link client-controls" type="button" aria-haspopup="dialog" onclick={open}>
      <SlidersHorizontal size={15} aria-hidden="true" />自定义
    </button>
  </div>
  {#if sessionOnly}<p class="tool-hint" role="status">浏览器没有保存设置，本页仍可使用。</p>{/if}
  <div class="links">
    {#each shortcuts as project (project.route)}
      <a href={pageHref(project.route)}>
        {#if project.icon}<ToolMark kind={project.icon} />{:else if project.cover}<img
            src={project.cover}
            alt=""
            width="44"
            height="44"
          />{/if}
        <span><b>{project.title}</b><small>{project.english}</small></span>
      </a>
    {/each}
    <a href={pageHref('/projects')} class="browse">
      <span class="browse-mark"><Grid2x2 size={24} aria-hidden="true" /></span>
      <b>全部项目</b>
    </a>
  </div>
  <dialog aria-labelledby="custom-label" bind:this={dialog}>
    <div class="tool-row">
      <h2 id="custom-label">自定义工具</h2>
      <button class="close" type="button" aria-label="取消" onclick={() => dialog.close()}>
        <X size={19} aria-hidden="true" />
      </button>
    </div>
    <p class="tool-hint" role="status">
      在首页显示 1 至 {limit} 个入口，已选 {selected.length} 个。
    </p>
    <div class="options">
      {#each projectList as item (item.route)}
        <label>
          <input
            type="checkbox"
            bind:group={selected}
            value={item.route}
            disabled={selected.length >= limit && !selected.includes(item.route)}
          />
          {item.title}
        </label>
      {/each}
    </div>
    <div class="tool-row">
      <button
        class="text-link"
        type="button"
        onclick={() => (selected = defaults.map((p) => p.route))}
      >
        恢复默认
      </button>
      <button type="button" class="lab-button-primary" disabled={!selected.length} onclick={save}>
        完成
      </button>
    </div>
  </dialog>
</section>

<style>
  .shelf {
    margin-top: clamp(1.4rem, 2.8vw, 2.4rem);
  }
  .section-row {
    flex-wrap: wrap;
    row-gap: 0.35rem;
  }
  .text-link {
    gap: 0.4rem;
  }
  .links {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr));
    gap: 0.8rem;
  }
  .links a {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    box-shadow: var(--card-shadow);
    background: var(--card);
    overflow-wrap: anywhere;
    min-width: 0;
    transition:
      background-color 150ms,
      border-color 150ms;
  }
  .links img {
    width: 2.75rem;
    height: 2.75rem;
    object-fit: cover;
    border-radius: 27%;
    flex: none;
  }
  .links a:is(:hover, :focus-visible) {
    background: var(--selected);
    border-color: var(--primary);
  }
  b,
  small {
    display: block;
  }
  b {
    font-size: 0.98rem;
    font-weight: 620;
  }
  small {
    color: var(--muted-foreground);
    font-size: 0.8rem;
    margin-top: 0.16rem;
  }
  dialog {
    margin: auto;
    padding: 1.15rem 1.4rem;
    border: 1px solid var(--border);
    background: var(--card);
    color: var(--foreground);
    border-radius: var(--radius-2xl);
    box-shadow: var(--floating-shadow);
    width: min(28rem, calc(100vw - 2rem));
    max-height: 85dvh;
    overflow: auto;
  }
  dialog::backdrop {
    background: var(--scrim);
  }
  .close {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
  }
  button,
  label,
  input {
    cursor: pointer;
  }
  .options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 0.35rem;
    margin-block: 1rem;
  }
  label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 0.5rem 0.6rem;
    overflow-wrap: anywhere;
    font-size: 0.9rem;
  }
  input {
    width: 1.1rem;
    height: 1.1rem;
    flex: none;
    accent-color: var(--primary);
  }
  label:has(:checked) {
    color: var(--primary);
    background: var(--selected);
  }
  label:has(:disabled),
  button:disabled {
    opacity: 0.6;
    cursor: default;
  }
  @media (max-width: 65rem) {
    .links {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
    .links a {
      flex-direction: column;
      text-align: center;
      padding: 1rem 0.2rem;
    }
    small {
      display: none;
    }
    b {
      font-size: 0.875rem;
    }
  }
  .links .browse {
    display: none;
  }
  @media (max-width: 34rem) {
    .links .browse {
      display: flex;
      color: var(--primary);
    }
    .browse-mark {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      background: var(--selected);
      border-radius: 27%;
    }
    .links {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .links a {
      padding: 0.75rem 0.2rem;
      gap: 0.5rem;
    }
    b {
      font-size: 0.8125rem;
    }
  }
  @media (max-width: 19rem) {
    .links {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
