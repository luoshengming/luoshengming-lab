<script lang="ts">
  import "@fontsource-variable/geist";
  import "@fontsource-variable/geist-mono";
  import { onMount } from "svelte";
  import { Toaster } from "svelte-sonner";
  import "../app.css";
  import Footer from "#lib/components/Footer.svelte";
  import Header from "#lib/components/Header.svelte";
  import { themeState } from "#lib/theme.svelte.js";
  import type { LayoutProps } from "./$types";

  import { setJsonDraft } from "#lib/json-draft.ts";

  setJsonDraft({});
  let { children }: LayoutProps = $props();

  const manifestHref = `${__APP_BASE__}/manifest.webmanifest`;
  const swUrl = `${__APP_BASE__}/sw.js`;
  const swScope = `${__APP_BASE__}/`;

  onMount(() => {
    document.documentElement.classList.add("hydrated");
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
      return;
    }

    // A new worker claims open clients and removes the old precache. Reload
    // so an open tab does not keep importing chunks the new worker deleted.
    // A first install has no controller yet and must not reload.
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    void navigator.serviceWorker
      .register(swUrl, { scope: swScope })
      .catch(() => {
        // PWA is optional; the page still works if registration fails.
      });
  });
</script>

<svelte:head>
  {#if import.meta.env.PROD}
    <link rel="manifest" href={manifestHref} />
  {/if}
</svelte:head>

<a
  href="#main"
  class="sr-only rounded-lg bg-primary px-4 py-2 font-mono text-xs text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
>
  跳到主要内容
</a>

<Header />
<main id="main" tabindex="-1">
  <svelte:boundary>
    {@render children()}
    {#snippet failed(_error, reset)}
      <div class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p class="lab-label">工作台</p>
        <h1 class="mt-4 text-3xl font-semibold tracking-tight">
          页面暂时无法显示
        </h1>
        <p class="mt-4 max-w-xl leading-7 text-muted-foreground">
          可以重新加载这部分内容，或用主导航打开其他页面。
        </p>
        <button type="button" class="lab-button mt-6" onclick={reset}>
          重试
        </button>
      </div>
    {/snippet}
  </svelte:boundary>
</main>
<Footer />
<Toaster
  theme={themeState.current}
  position="top-center"
  offset="calc(4.5rem + env(safe-area-inset-top))"
  mobileOffset="calc(4rem + env(safe-area-inset-top))"
  containerAriaLabel="通知"
  closeButtonAriaLabel="关闭提示"
/>
