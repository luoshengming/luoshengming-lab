<script lang="ts">
  import { ArrowRight, ArrowUpRight, Sparkles } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import ExperimentCard from "#lib/components/ExperimentCard.svelte";
  import SEO from "#lib/components/SEO.svelte";
  import { site } from "../lib/site";

  const experiments = [
    {
      index: "01",
      title: "JSON Formatter",
      description: "在浏览器里格式化、压缩和复制 JSON。不上传任何内容。",
      tags: ["Svelte 5", "runes"],
      status: "LIVE" as const,
      href: resolve("/tools/json"),
    },
    {
      index: "02",
      title: "CSS Gradient Lab",
      description: "调角度、颜色和模糊，实时生成一段 CSS。",
      tags: ["CSS", "Tailwind 4"],
      status: "LIVE" as const,
      href: resolve("/lab/css"),
    },
    {
      index: "03",
      title: "Prompt Lab",
      description: "一个还在土里的 prompt 实验，之后会长成什么样还不知道。",
      tags: ["AI", "WIP"],
      status: "SOON" as const,
    },
    {
      index: "04",
      title: "Vibe Coding",
      description: "和 AI 一起构建应用的实验场。先在 .com 上生长。",
      tags: ["AI", "Platform"],
      status: "SOON" as const,
    },
  ];

  const terminalLines = [
    { prompt: "$", text: "pnpm build", className: "text-foreground" },
    {
      prompt: "▲",
      text: "SvelteKit 3.4.1",
      className: "text-muted-foreground",
    },
    { prompt: "✓", text: "adapter-static", className: "text-primary" },
    { prompt: "→", text: "build/ ready", className: "text-muted-foreground" },
  ];
</script>

<SEO />

<section class="relative">
  <div
    class="mx-auto grid w-full max-w-6xl gap-12 px-5 pb-16 pt-20 sm:px-8 sm:pt-28 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16 lg:pb-24"
  >
    <div>
      <p class="lab-label flex items-center gap-3">
        <span class="size-1.5 animate-pulse rounded-full bg-primary"></span>
        LAB / 001 — STATIC EXPERIMENTS
      </p>
      <h1
        class="mt-6 text-[clamp(2.8rem,7vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.05em]"
      >
        小工具，<span class="block text-primary">硬边角。</span>
      </h1>
      <p
        class="mt-7 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
      >
        一个放小工具、交互实验和未完成想法的工作台。没有服务器，只有静态文件和一点
        JavaScript。
      </p>
      <div class="mt-9 flex flex-wrap items-center gap-3">
        <a href={resolve("/tools/json")} class="lab-button-primary h-11 px-5">
          打开 JSON 工具 <ArrowRight class="size-4" />
        </a>
        <a href={resolve("/lab/css")} class="lab-button h-11 px-5">
          CSS 实验 <Sparkles class="size-4" />
        </a>
      </div>
    </div>

    <aside class="w-full lg:max-w-md lg:justify-self-end">
      <div
        class="lab-panel overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/40"
      >
        <div
          class="flex items-center gap-2 border-b border-border/70 px-4 py-3"
        >
          <span class="size-2 rounded-full bg-red-400/70"></span>
          <span class="size-2 rounded-full bg-amber-400/70"></span>
          <span class="size-2 rounded-full bg-emerald-400/70"></span>
          <span class="ml-2 font-mono text-[0.62rem] text-muted-foreground">
            ~/luoshengming-lab
          </span>
          <span
            class="ml-auto font-mono text-[0.56rem] uppercase tracking-[0.18em] text-primary"
          >
            static
          </span>
        </div>
        <div class="space-y-2 p-5 font-mono text-[0.78rem] leading-6">
          {#each terminalLines as line (line.text)}
            <p class="flex gap-2 {line.className}">
              <span class="text-primary">{line.prompt}</span>
              <span>{line.text}</span>
            </p>
          {/each}
          <p class="flex gap-2 text-muted-foreground">
            <span class="text-primary">$</span>
            <span class="blink">▌</span>
          </p>
        </div>
        <div
          class="flex items-center justify-between border-t border-border/70 px-4 py-3"
        >
          <span
            class="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground"
          >
            NO SERVER / NO TRACKING
          </span>
          <span
            class="size-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]"
          ></span>
        </div>
      </div>
    </aside>
  </div>
</section>

<div class="border-y border-border/70 bg-muted/20">
  <div
    class="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 sm:px-8"
  >
    <span
      class="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-muted-foreground"
    >
      STACK
    </span>
    {#each site.stack as item (item)}
      <span
        class="font-mono text-[0.65rem] tracking-wide text-muted-foreground"
      >
        {item}
      </span>
    {/each}
  </div>
</div>

<section id="tools" class="border-b border-border/70 py-16 sm:py-20">
  <div class="mx-auto w-full max-w-6xl px-5 sm:px-8">
    <div
      class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div class="max-w-2xl">
        <p class="lab-label flex items-center gap-3">
          <span class="text-primary">02</span>
          <span class="h-px w-8 bg-border"></span>
          EXPERIMENTS
        </p>
        <h2 class="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          实验与工具
        </h2>
        <p class="mt-4 text-pretty leading-7 text-muted-foreground">
          每一件都尽量小、可拆、能单独跑。
        </p>
      </div>
      <span
        class="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        {experiments.length.toString().padStart(2, "0")} entries
      </span>
    </div>
    <div class="mt-10 grid gap-4 md:grid-cols-2">
      {#each experiments as experiment (experiment.index)}
        <ExperimentCard {...experiment} />
      {/each}
    </div>
  </div>
</section>

<section class="border-b border-border/70 py-16 sm:py-20">
  <div
    class="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16"
  >
    <div>
      <p class="lab-label flex items-center gap-3">
        <span class="text-primary">03</span>
        <span class="h-px w-8 bg-border"></span>
        SIGNAL
      </p>
      <h2 class="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        一个小工作台。
      </h2>
      <p class="mt-5 max-w-xl text-pretty leading-7 text-muted-foreground">
        lab
        不追求完整，只追求能跑。工具是纯前端的，代码是公开的，内容是慢慢长出来的。这里也会放一些还没想清楚的东西。
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a
          href={site.sibling.next}
          target="_blank"
          rel="noreferrer"
          class="lab-button"
        >
          .com / NEXT <ArrowUpRight class="size-3.5" />
        </a>
        <a
          href={site.sibling.astro}
          target="_blank"
          rel="noreferrer"
          class="lab-button"
        >
          .cn / ASTRO <ArrowUpRight class="size-3.5" />
        </a>
      </div>
    </div>
    <div class="lab-panel p-5">
      <p class="lab-label">CURRENT SIGNAL</p>
      <dl class="mt-4 space-y-3 font-mono text-[0.72rem]">
        <div
          class="flex items-start justify-between gap-4 border-b border-border/60 pb-3"
        >
          <dt class="text-muted-foreground">BUILDING</dt>
          <dd class="text-right">luoshengming lab</dd>
        </div>
        <div
          class="flex items-start justify-between gap-4 border-b border-border/60 pb-3"
        >
          <dt class="text-muted-foreground">STACK</dt>
          <dd class="text-right">SvelteKit 3 + Svelte 5</dd>
        </div>
        <div
          class="flex items-start justify-between gap-4 border-b border-border/60 pb-3"
        >
          <dt class="text-muted-foreground">HOSTING</dt>
          <dd class="text-right">GitHub Pages</dd>
        </div>
        <div class="flex items-start justify-between gap-4">
          <dt class="text-muted-foreground">CONSTRAINT</dt>
          <dd class="text-right">no server</dd>
        </div>
      </dl>
    </div>
  </div>
</section>
