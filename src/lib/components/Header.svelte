<script lang="ts">
  import { Menu, X } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import GitHubIcon from "#lib/components/GitHubIcon.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import { site } from "../site";

  const nav = [
    { label: "LAB", route: "/", href: resolve("/") },
    { label: "ABOUT", route: "/about", href: resolve("/about") },
  ];

  const isActive = (route: string) => page.route.id === route;
</script>

<header
  class="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl"
>
  <div
    class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8"
  >
    <a
      href={resolve("/")}
      class="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span
        class="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:-rotate-6"
      >
        <span class="font-mono text-[0.58rem] font-bold tracking-[-0.05em]">
          LM
        </span>
      </span>
      <span class="font-mono text-xs font-semibold tracking-[0.08em]">
        luoshengming<span class="text-primary">.lab</span>
      </span>
    </a>

    <nav class="hidden items-center gap-1 md:flex" aria-label="主导航">
      {#each nav as item (item.href)}
        <a
          href={item.href}
          aria-current={isActive(item.route) ? "page" : undefined}
          class="rounded-lg px-3 py-2 font-mono text-[0.68rem] tracking-[0.16em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground"
        >
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="flex items-center gap-1">
      <a
        href={site.author.github}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub"
        title="GitHub"
        class="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <GitHubIcon class="size-4" />
      </a>
      <ThemeToggle />

      <details class="group relative md:hidden">
        <summary
          class="grid size-9 cursor-pointer list-none place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&::-webkit-details-marker]:hidden"
          title="菜单"
        >
          <span class="sr-only group-open:hidden">打开菜单</span>
          <span class="sr-only hidden group-open:block">关闭菜单</span>
          <Menu class="size-4 group-open:hidden" />
          <X class="hidden size-4 group-open:block" />
        </summary>
        <div
          class="absolute right-0 top-[calc(100%+0.75rem)] w-56 overflow-hidden rounded-xl border border-border/80 bg-card p-2 shadow-xl shadow-black/20"
        >
          <nav class="flex flex-col gap-0.5" aria-label="移动端导航">
            {#each nav as item (item.href)}
              <a
                href={item.href}
                aria-current={isActive(item.route) ? "page" : undefined}
                class="rounded-lg px-3 py-2.5 font-mono text-[0.68rem] tracking-[0.16em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </a>
            {/each}
            <a
              href={site.author.github}
              target="_blank"
              rel="noreferrer"
              class="flex items-center gap-2 rounded-lg px-3 py-2.5 font-mono text-[0.68rem] tracking-[0.16em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <GitHubIcon class="size-4" />
              GITHUB
            </a>
          </nav>
        </div>
      </details>
    </div>
  </div>
</header>
