<script lang="ts">
  import { Compass, FlaskConical, Grid2x2, Info } from "@lucide/svelte";
  import { page } from "$app/state";
  import { pageHref } from "#lib/links.ts";
  import ThemeToggle from "./ThemeToggle.svelte";
  import GlobalSearch from "./GlobalSearch.svelte";
  import BrandMark from "./BrandMark.svelte";

  const nav = [
    { label: "工作台", route: "/", icon: Compass },
    { label: "资源导航", route: "/resources", icon: Grid2x2 },
    { label: "项目库", route: "/projects", icon: FlaskConical },
    { label: "关于", route: "/about", icon: Info },
  ] as const;

  const current = $derived(
    page.route.id?.startsWith("/tools/") || page.route.id?.startsWith("/lab/")
      ? "/projects"
      : page.route.id,
  );
</script>

{#snippet destinations()}
  {#each nav as item (item.route)}
    <a
      href={pageHref(item.route)}
      aria-current={current === item.route
        ? page.route.id === item.route
          ? "page"
          : "location"
        : undefined}
    >
      <item.icon size={19} strokeWidth={1.8} aria-hidden="true" /><span>
        {item.label}
      </span>
    </a>
  {/each}
{/snippet}
<header class="site-header glass-chrome">
  <div class="site-frame site-toolbar">
    <a class="brand" href={pageHref("/")} aria-label="Luo Lab 工作台">
      <BrandMark />Luo Lab
    </a>
    <nav class="site-sections desktop-nav" aria-label="主导航">
      {@render destinations()}
    </nav>
    <div class="site-tools"><GlobalSearch /><ThemeToggle /></div>
  </div>
</header>
<nav class="mobile-tabs glass-chrome" aria-label="移动端导航">
  {@render destinations()}
</nav>

<style>
  .site-header {
    padding-top: env(safe-area-inset-top);
    position: sticky;
    top: 0;
    z-index: 40;
    border-bottom: 1px solid var(--border);
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    width: fit-content;
    min-height: 44px;
    font-size: 1.28rem;
    font-weight: 710;
    letter-spacing: -0.06em;
  }
  .desktop-nav,
  .mobile-tabs {
    display: flex;
    align-items: center;
  }
  .desktop-nav a :global(svg) {
    display: none;
  }
  .mobile-tabs {
    display: none;
  }
  @media (max-width: 700px) {
    .desktop-nav {
      display: none;
    }
    .mobile-tabs {
      position: fixed;
      z-index: 41;
      display: flex;
      justify-content: space-evenly;
      inset: auto max(12px, env(safe-area-inset-right))
        calc(0.55rem + env(safe-area-inset-bottom))
        max(12px, env(safe-area-inset-left));
      max-width: 27rem;
      margin-inline: auto;
      padding: 5px;
      border: 1px solid var(--border);
      border-radius: 1.6rem;
      box-shadow: var(--floating-shadow);
    }
    .mobile-tabs a {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 46px;
      border-radius: 1.2rem;
      font-weight: 550;
      font-size: 0.69rem;
      color: var(--muted-foreground);
    }
    .mobile-tabs a[aria-current] {
      color: var(--primary);
      background: var(--selected);
    }
  }
</style>
