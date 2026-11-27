<script lang="ts">
  import { resolve } from "$app/paths";
  import GitHubIcon from "#lib/components/GitHubIcon.svelte";
  import { site } from "../site";

  const year = new Date().getFullYear();
</script>

<footer class="border-t border-border/70">
  <div
    class="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8"
  >
    <div class="space-y-1">
      <p class="font-mono text-[0.68rem] tracking-[0.08em]">
        © {year}
        {site.name}
      </p>
      <p
        class="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        STATIC / NO SERVER
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a
        href={site.sibling.next}
        target="_blank"
        rel="noreferrer"
        class="font-mono text-[0.68rem] tracking-[0.08em] transition-colors hover:text-foreground"
      >
        luoshengming.com
      </a>
      <a
        href={site.sibling.astro}
        target="_blank"
        rel="noreferrer"
        class="font-mono text-[0.68rem] tracking-[0.08em] transition-colors hover:text-foreground"
      >
        luoshengming.cn
      </a>
      <a
        href={resolve("/about")}
        class="font-mono text-[0.68rem] tracking-[0.08em] transition-colors hover:text-foreground"
      >
        ABOUT
      </a>
      <a
        href={site.author.github}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub"
        title="GitHub"
        class="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:bg-muted hover:text-foreground"
      >
        <GitHubIcon class="size-4" />
      </a>
    </div>
  </div>
</footer>
