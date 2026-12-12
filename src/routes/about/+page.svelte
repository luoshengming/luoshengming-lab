<script lang="ts">
  import { ArrowRight, ArrowUpRight, CodeXml, Layers } from '@lucide/svelte';
  import { pageHref } from '#lib/links.ts';
  import SEO from '#lib/components/SEO.svelte';
  import ProjectTour from '#lib/components/ProjectTour.svelte';
  import { site } from '#lib/site.ts';
</script>

<SEO
  title="关于工作台"
  description="了解 luoshengming 的个人实验空间、浏览器本地工具和姊妹站点。"
/>
<section class="site-frame detail-page">
  <div class="detail-heading">
    <h1>关于工作台</h1>
    <p>我是 luoshengming。我用代码画画，也把开发中反复遇到的问题做成工具。选一件作品，亲手试试。</p>
  </div>
  <ProjectTour />
  <div class="about-grid">
    <section class="lab-panel p-6 sm:p-8">
      <CodeXml size={25} class="text-primary" aria-hidden="true" />
      <h2 class="mb-3 mt-5 text-xl font-semibold">在本机运行</h2>
      <p class="leading-7 text-muted-foreground">
        工具草稿留在当前标签页，切换项目可以接着做，刷新后清除。收藏和最近使用记录保存在这台设备上。分享光轨配方时，链接里只有绘图参数。
      </p>
      <a class="back-link mt-6" href={pageHref('/')}>
        打开工作台 <ArrowRight size={15} aria-hidden="true" />
      </a>
    </section>
    <section class="lab-panel p-6 sm:p-8">
      <Layers size={25} class="text-primary" aria-hidden="true" />
      <h2 class="mb-3 mt-5 text-xl font-semibold">更多作品与笔记</h2>
      {#each [{ label: '资源导航', href: pageHref('/resources'), internal: true }, { label: '数字花园 .com', href: site.sibling.next }, { label: '数字花园 .cn', href: site.sibling.astro }, { label: 'GitHub', href: site.author.github }] as link (link.href)}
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
