<script lang="ts">
  import "@fontsource-variable/geist";
  import "@fontsource-variable/geist-mono";
  import "../app.css";
  import Footer from "#lib/components/Footer.svelte";
  import Header from "#lib/components/Header.svelte";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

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
  {@render children()}
</main>
<Footer />
