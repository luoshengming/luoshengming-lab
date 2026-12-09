<script lang="ts">
  import ProjectIndex from "#lib/components/ProjectIndex.svelte";
  import SEO from "#lib/components/SEO.svelte";
</script>

<SEO
  title="项目库"
  description="浏览 Luo Lab 的实用工具和交互实验，按类型或关键词找到想打开的作品。"
/>
<div class="site-frame detail-page">
  <div class="page-intro">
    <div>
      <h1>项目库</h1>
      <p>可以直接在浏览器里使用的小工具和交互实验。</p>
    </div>
  </div>
  <ProjectIndex />
</div>
