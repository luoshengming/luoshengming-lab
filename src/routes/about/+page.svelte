<script lang="ts">
  import { ArrowRight, ArrowUpRight, CodeXml, Layers } from "@lucide/svelte";
  import { pageHref } from "#lib/links.ts";
  import SEO from "#lib/components/SEO.svelte";
  import { site } from "#lib/site.ts";
</script>

<SEO
  title="关于工作台"
  description="了解 luoshengming 的个人实验空间、浏览器本地工具和姊妹站点。"
/>
<section class="site-frame detail-page">
  <div class="detail-heading">
    <h1>关于工作台</h1>
    <p>
      我是 luoshengming。这里用来把零散的想法做成可以打开、可以试用的小作品。
    </p>
  </div>
  <div class="about-grid">
    <section class="lab-panel p-6 sm:p-8">
      <CodeXml size={25} class="text-primary" aria-hidden="true" />
      <h2 class="mb-3 mt-5 text-xl font-semibold">工具与实验</h2>
      <p class="leading-7 text-muted-foreground">
        有些项目来自开发时反复遇到的小麻烦，有些只是想看看一段代码能画出什么。站内工具直接在浏览器里运行，输入留在本机。
      </p>
      <a class="back-link mt-6" href={pageHref("/projects")}>
        浏览项目 <ArrowRight size={15} aria-hidden="true" />
      </a>
    </section>
    <section class="lab-panel p-6 sm:p-8">
      <Layers size={25} class="text-primary" aria-hidden="true" />
      <h2 class="mb-3 mt-5 text-xl font-semibold">其他去处</h2>
      {#each [{ label: "资源导航", href: pageHref("/resources"), internal: true }, { label: "个人主页", href: site.sibling.next }, { label: "数字花园", href: site.sibling.astro }, { label: "GitHub", href: site.author.github }] as link (link.href)}
        <a class="about-link" href={link.href}>
          {link.label}{#if link.internal}<ArrowRight
              size={15}
              aria-hidden="true"
            />{:else}<ArrowUpRight size={15} aria-hidden="true" />{/if}
        </a>
      {/each}
    </section>
  </div>
</section>
