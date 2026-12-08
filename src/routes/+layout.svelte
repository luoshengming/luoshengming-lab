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

  let { children }: LayoutProps = $props();

  const manifestHref = `${__APP_BASE__}/manifest.webmanifest`;
  const swUrl = `${__APP_BASE__}/sw.js`;
  const swScope = `${__APP_BASE__}/`;

  onMount(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
      return;
    }

    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) {
        return;
      }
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

<div class="site-grid" aria-hidden="true"></div>
<div class="glow" aria-hidden="true"></div>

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
    {#snippet failed(error, reset)}
      <div class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p class="lab-label">RUNTIME ERROR</p>
        <h1 class="mt-4 text-3xl font-semibold tracking-tight">
          这个实验崩了。
        </h1>
        <p class="mt-4 max-w-xl leading-7 text-muted-foreground">
          {error instanceof Error ? error.message : String(error)}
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
  position="bottom-right"
  containerAriaLabel="通知"
  closeButtonAriaLabel="关闭提示"
/>
