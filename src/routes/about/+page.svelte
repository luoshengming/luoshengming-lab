<script lang="ts">
  import { ArrowLeft, ArrowUpRight } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import SEO from "#lib/components/SEO.svelte";
  import { site } from "../../lib/site";
</script>

<SEO
  title="关于"
  description="luoshengming lab 是一个放小工具、交互实验和未完成想法的工作台。"
/>

<section class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
  <a
    href={resolve("/")}
    class="lab-label inline-flex items-center gap-2 transition-colors hover:text-foreground"
  >
    <ArrowLeft class="size-3.5" /> BACK TO LAB
  </a>

  <p class="lab-label mt-10">INDEX / ABOUT</p>
  <h1 class="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
    关于这个 lab
  </h1>

  <div class="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
    <div class="space-y-5 text-pretty leading-7 text-muted-foreground">
      <p>
        luoshengming lab
        是一个工作台：放小工具、交互实验和还没想清楚的东西。它不追求完整，也不追求成为另一个博客；它更像一张可以随时开工的桌子。
      </p>
      <p>
        这里的工具都在浏览器里运行，没有后端，也不会把输入上传到任何地方。代码公开在
        GitHub，站点是纯静态的，托管在 GitHub Pages。
      </p>
      <p>
        这套站点是三个域名里的第三套实验：`.com` 用 Next.js，`.cn` 用
        Astro，这里用
        SvelteKit。三套技术栈各自有不同取舍，但共享同一个原则：先把地基打好，再让内容慢慢长。
      </p>
    </div>

    <div class="lab-panel p-5">
      <p class="lab-label">THREE SITES</p>
      <ul class="mt-4 divide-y divide-border/60 font-mono text-[0.72rem]">
        <li class="flex items-start justify-between gap-4 py-3 first:pt-0">
          <span class="text-muted-foreground">.com</span>
          <span class="text-right">
            Next.js 16<br /><span class="text-[0.62rem] text-muted-foreground">
              应用 / 主站
            </span>
          </span>
        </li>
        <li class="flex items-start justify-between gap-4 py-3">
          <span class="text-muted-foreground">.cn</span>
          <span class="text-right">
            Astro 7<br /><span class="text-[0.62rem] text-muted-foreground">
              内容 / 数字花园
            </span>
          </span>
        </li>
        <li class="flex items-start justify-between gap-4 py-3">
          <span class="text-muted-foreground">.com.cn</span>
          <span class="text-right">
            SvelteKit 3<br /><span class="text-[0.62rem] text-muted-foreground">
              Lab / 工具
            </span>
          </span>
        </li>
      </ul>

      <div class="mt-5 flex flex-wrap gap-2 border-t border-border/60 pt-5">
        <a
          href={site.sibling.next}
          target="_blank"
          rel="noreferrer"
          class="lab-button"
        >
          .com <ArrowUpRight class="size-3.5" />
        </a>
        <a
          href={site.sibling.astro}
          target="_blank"
          rel="noreferrer"
          class="lab-button"
        >
          .cn <ArrowUpRight class="size-3.5" />
        </a>
        <a
          href={site.author.github}
          target="_blank"
          rel="noreferrer"
          class="lab-button"
        >
          GITHUB <ArrowUpRight class="size-3.5" />
        </a>
      </div>
    </div>
  </div>
</section>
