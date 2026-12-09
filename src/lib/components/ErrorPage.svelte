<script lang="ts">
  let { status }: { status: number } = $props();
  import { pageHref } from "#lib/links.ts";
  import SEO from "#lib/components/SEO.svelte";
  const missing = $derived(status === 404);
  const title = $derived(missing ? "没有找到这个页面" : "页面暂时无法打开");
</script>

<SEO {title} noindex />
<section class="site-frame error-page">
  <div class="detail-heading">
    <p class="status">{status}</p>
    <h1>{title}</h1>
    <p>
      {missing
        ? "链接可能已更改。你可以返回工作台，或在项目库里查找工具和实验。"
        : "请稍后再试，或从工作台继续浏览。"}
    </p>
  </div>
  <div class="destinations">
    <a href={pageHref("/")} class="lab-button-primary">返回工作台</a>
    <a href={pageHref("/projects")} class="lab-button">浏览项目库</a>
  </div>
</section>

<style>
  .error-page {
    padding-block: clamp(3rem, 12vh, 8rem);
  }
  .status {
    color: var(--primary);
    font-variant-numeric: tabular-nums;
    font-weight: 640;
  }
  .destinations {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
  }
</style>
