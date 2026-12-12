<script lang="ts">
  import { LayoutGrid } from '@lucide/svelte';
  import { page } from '$app/state';
  import { pageHref } from '#lib/links.ts';
  import { sections } from '#lib/navigation.ts';
  import ThemeToggle from './ThemeToggle.svelte';
  import GlobalSearch from './GlobalSearch.svelte';
  import BrandMark from './BrandMark.svelte';

  let search: GlobalSearch;
  const current = $derived(
    page.route.id?.startsWith('/tools/') || page.route.id?.startsWith('/lab/')
      ? '/projects'
      : page.route.id,
  );
</script>

{#snippet launcher()}
  <button
    type="button"
    class="launcher client-controls"
    aria-label="快捷导航"
    title="快捷导航"
    aria-haspopup="dialog"
    onclick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      search.openNavigation();
    }}
  >
    <LayoutGrid size={19} strokeWidth={1.9} aria-hidden="true" />
    <span>快捷导航</span>
  </button>
{/snippet}
{#snippet destinations(compact: boolean)}
  {#each sections as item (item.route)}
    {#if compact && item.route === '/projects'}{@render launcher()}{/if}
    <a
      href={pageHref(item.route)}
      aria-current={current === item.route
        ? page.route.id === item.route
          ? 'page'
          : 'location'
        : undefined}
    >
      <item.icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{item.label}</span>
    </a>
  {/each}
{/snippet}

<header class="site-bar glass-chrome">
  <div class="site-frame site-toolbar">
    <div class="identity">
      <a class="brand" href={pageHref('/')} aria-label="Luo Lab 工作台">
        <BrandMark />Luo Lab
      </a>
      {@render launcher()}
    </div>
    <nav class="desktop-nav" aria-label="主导航">
      {@render destinations(false)}
    </nav>
    <div class="site-tools"><GlobalSearch bind:this={search} /><ThemeToggle /></div>
  </div>
</header>
<nav class="mobile-tabs glass-chrome" aria-label="移动端导航">
  {@render destinations(true)}
</nav>

<style>
  .identity,
  .brand,
  .launcher,
  .desktop-nav,
  .desktop-nav a,
  .mobile-tabs a {
    display: flex;
    align-items: center;
  }
  .identity {
    gap: 0.85rem;
  }
  .brand {
    gap: 0.52rem;
    min-height: 44px;
    font-size: 1.28rem;
    font-weight: 710;
    letter-spacing: -0.06em;
    white-space: nowrap;
  }
  .launcher {
    cursor: pointer;
    justify-content: center;
    gap: 0.38rem;
    min-width: 44px;
    min-height: 44px;
    border-radius: 50%;
    color: var(--accent);
  }
  .identity .launcher {
    position: relative;
    font-size: 0.825rem;
    font-weight: 600;
    border-radius: 1.5rem;
    padding-inline: 0.7rem;
  }
  .identity .launcher::before {
    content: '';
    background: var(--border);
    position: absolute;
    left: -0.15rem;
    width: 1px;
    height: 1.1rem;
  }
  .desktop-nav {
    border-radius: 2rem;
    background: color-mix(in srgb, var(--muted) 68%, transparent);
    padding-inline: 4px;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--border) 55%, transparent);
  }
  .desktop-nav a,
  .mobile-tabs a {
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    position: relative;
    border-radius: 2rem;
    gap: 0.42rem;
    color: color-mix(in srgb, var(--muted-foreground) 80%, var(--foreground));
    font-size: 0.875rem;
    font-weight: 570;
    white-space: nowrap;
    padding: 0 clamp(0.7rem, 1.25vw, 1.15rem);
    isolation: isolate;
    transition: color 160ms;
  }
  .desktop-nav a::before,
  .mobile-tabs a::before {
    content: '';
    position: absolute;
    inset: 4px 0;
    z-index: -1;
    border-radius: inherit;
    transition:
      background-color 160ms,
      box-shadow 160ms;
  }
  @media (hover: hover) {
    .desktop-nav a:hover,
    .mobile-tabs a:hover,
    .identity .launcher:hover {
      color: var(--primary);
    }
    .desktop-nav a:hover::before,
    .mobile-tabs a:hover::before,
    .identity .launcher:hover {
      background: var(--background);
    }
  }
  .desktop-nav a[aria-current],
  .mobile-tabs a[aria-current] {
    color: var(--primary);
  }
  .desktop-nav a[aria-current]::before,
  .mobile-tabs a[aria-current]::before {
    background: var(--card);
    box-shadow:
      var(--card-shadow),
      0 1px 3px var(--grid);
  }
  .mobile-tabs {
    display: none;
  }
  @container lab-viewport (max-width: 65em) {
    .identity {
      gap: 0.45rem;
    }
    .identity .launcher {
      padding: 0;
    }
    .identity .launcher span {
      display: none;
    }
  }
  @container lab-viewport (max-width: 55em) {
    .desktop-nav a :global(svg) {
      display: none;
    }
    .desktop-nav a {
      padding-inline: 0.66rem;
    }
  }
  @container lab-viewport (max-width: 43.75em) {
    .identity .launcher,
    .desktop-nav {
      display: none;
    }
    .mobile-tabs {
      position: fixed;
      z-index: 41;
      display: flex;
      align-items: center;
      justify-content: space-evenly;
      inset: auto max(10px, env(safe-area-inset-right)) calc(0.55rem + env(safe-area-inset-bottom))
        max(10px, env(safe-area-inset-left));
      max-width: 28rem;
      margin-inline: auto;
      padding: 5px;
      border: 1px solid var(--border);
      border-radius: 2.3rem;
      box-shadow: var(--floating-shadow);
    }
    .mobile-tabs .launcher {
      flex: none;
      width: 46px;
      height: 46px;
      margin-inline: 4px;
      background: linear-gradient(145deg, var(--primary), var(--accent));
      color: var(--primary-foreground);
      box-shadow: 0 3px 10px color-mix(in srgb, var(--accent) 22%, transparent);
      transition: scale 0.2s;
    }
    .mobile-tabs .launcher:active {
      scale: 0.93;
    }
    .mobile-tabs .launcher :global(svg) {
      width: 22px;
      height: 22px;
    }
    .mobile-tabs .launcher span {
      display: none;
    }
    .mobile-tabs a {
      flex: 1;
      flex-direction: column;
      padding: 3px 0;
      gap: 3px;
      min-height: 49px;
      white-space: normal;
      text-wrap: balance;
      font-size: min(0.75rem, 3.55vw);
      line-height: 1.3;
    }
    .mobile-tabs a::before {
      inset: 0;
    }
    .mobile-tabs a[aria-current]::before {
      background: var(--selected);
      box-shadow: none;
    }
    .mobile-tabs a[aria-current] :global(svg) {
      stroke-width: 2.2;
    }
  }
  @container lab-viewport (max-width: 18em) {
    .brand {
      font-size: 1rem;
      gap: 0.3rem;
    }
    .mobile-tabs .launcher {
      margin: 0;
    }
  }
  @media (forced-colors: active) {
    nav a[aria-current],
    .launcher {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
