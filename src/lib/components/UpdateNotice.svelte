<script lang="ts">
  import { RefreshCw } from '@lucide/svelte';
  import { onMount, tick } from 'svelte';
  import { afterNavigate, beforeNavigate } from '$app/navigation';

  let mode = $state<'current' | 'waiting' | 'activated'>('current');
  let applying = $state(false);
  let error = $state('');
  let notice = $state<HTMLDialogElement>();
  let registration: ServiceWorkerRegistration | undefined;
  let destination = $state<URL>();
  const loaded = new Set<string>();

  afterNavigate(({ to }) => {
    if (to?.route.id) loaded.add(to.route.id);
  });

  // After another tab activates a release, the URLs for unvisited modules may
  // be gone. A failed dynamic import can make the router reload the document.
  // Already loaded routes remain accessible for recovering drafts.
  beforeNavigate(({ to, cancel }) => {
    if (mode !== 'activated' || !to?.route.id || loaded.has(to.route.id)) return;
    cancel();
    destination = to.url;
    error = '';
    void tick().then(() => notice?.showModal());
  });

  onMount(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const workers = navigator.serviceWorker;
    const events = new AbortController();
    const { signal } = events;
    let controlled = !!workers.controller;
    let requested: ServiceWorker | undefined;
    let timeout: number | undefined;

    function checkWaiting() {
      // A newer waiting worker cannot make this document's old modules valid again.
      if (mode !== 'activated' && registration?.waiting && workers.controller) mode = 'waiting';
    }
    function installing() {
      registration?.installing?.addEventListener('statechange', checkWaiting, { signal });
      checkWaiting();
    }
    // First install claims this page too. Only the tab that explicitly
    // requested activation may reload, never the other open editors.
    workers.addEventListener(
      'controllerchange',
      () => {
        if (!controlled) {
          controlled = true;
          return;
        }
        window.clearTimeout(timeout);
        if (applying && workers.controller === requested) {
          window.location.reload();
          return;
        }
        applying = false;
        mode = 'activated';
        document.body.dataset.sveltekitPreloadData = 'false';
        document.body.dataset.sveltekitPreloadCode = 'false';
      },
      { signal },
    );
    function apply() {
      if (mode === 'activated') {
        if (destination) window.location.assign(destination.href);
        else window.location.reload();
        return;
      }
      const waiting = registration?.waiting;
      if (!waiting) {
        error = '更新状态已变化，请稍后重试。';
        return;
      }
      const failed = () => {
        applying = false;
        requested = undefined;
        error = '更新暂时不可用，当前内容已保留。请稍后重试。';
      };
      requested = waiting;
      applying = true;
      error = '';
      try {
        waiting.postMessage({ type: 'SKIP_WAITING' });
        timeout = window.setTimeout(failed, 10000);
      } catch {
        failed();
      }
    }
    confirmUpdate = apply;
    void workers
      .register(`${__APP_BASE__}/sw.js`, { scope: `${__APP_BASE__}/` })
      .then((value) => {
        if (signal.aborted) return;
        registration = value;
        value.addEventListener('updatefound', installing, { signal });
        installing();
      })
      .catch(() => {
        /* Offline support is optional. */
      });
    return () => {
      events.abort();
      window.clearTimeout(timeout);
    };
  });
  let confirmUpdate: () => void;
</script>

{#if mode !== 'current'}
  <div class="site-frame">
    <div class="notice">
      <span role="status">
        <RefreshCw size={16} aria-hidden="true" />{mode === 'waiting'
          ? '新版本已准备好'
          : '其他标签页已更新'}
      </span>
      <button
        class="text-link"
        type="button"
        onclick={() => {
          error = '';
          destination = undefined;
          notice?.showModal();
        }}
      >
        查看更新
      </button>
    </div>
  </div>
  <dialog
    bind:this={notice}
    aria-labelledby="update-title"
    aria-describedby="update-message"
    oncancel={(event) => {
      if (applying) event.preventDefault();
    }}
  >
    <h2 id="update-title">刷新前，先保留你的作品</h2>
    <p id="update-message">
      {#if destination}新版已启用。打开新页面需要刷新，你仍可以返回已访问的工具取回草稿。{/if}刷新会清除这个标签页里所有工具的草稿。请先复制需要的内容或导出作品。其他标签页不会自动刷新。
    </p>
    {#if error}<p role="alert">{error}</p>{/if}
    <div class="actions">
      <button class="lab-button" type="button" disabled={applying} onclick={() => notice?.close()}>
        稍后再说
      </button>
      <button
        class="lab-button-primary"
        type="button"
        disabled={applying}
        onclick={() => confirmUpdate()}
      >
        {applying
          ? '正在更新…'
          : destination
            ? '刷新并前往'
            : mode === 'activated'
              ? '刷新此标签页'
              : '更新并刷新'}
      </button>
    </div>
  </dialog>
{/if}

<style>
  .notice,
  .notice span,
  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .notice {
    justify-content: space-between;
    border-radius: 1rem;
    background: var(--selected);
    padding: 0.2rem 1rem;
    margin-top: 1rem;
    font-size: 0.93rem;
  }
  button {
    cursor: pointer;
  }
  dialog {
    margin: auto;
    width: min(27rem, 90vw);
    padding: 1.5rem;
    background: var(--card);
    color: var(--foreground);
    border: 1px solid var(--border);
    box-shadow: var(--floating-shadow);
    border-radius: 1.5rem;
  }
  dialog::backdrop {
    background: var(--scrim);
  }
  h2 {
    font-weight: 650;
    font-size: 1.25rem;
    letter-spacing: -0.03em;
  }
  p {
    margin-top: 0.75rem;
    font-size: 0.94rem;
    line-height: 1.8;
    color: var(--muted-foreground);
  }
  .actions {
    justify-content: flex-end;
    margin-top: 1.25rem;
  }
</style>
