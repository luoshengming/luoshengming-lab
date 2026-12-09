<script lang="ts">
  import { ArrowLeft } from "@lucide/svelte";
  import { pageHref } from "#lib/links.ts";
  import { type Project } from "#lib/catalog.ts";
  import SEO from "./SEO.svelte";
  let { project }: { project: Project } = $props();
</script>

<SEO title={project.title} description={project.description} />
<a href={pageHref("/projects")} class="back-link">
  <ArrowLeft size={15} aria-hidden="true" /> 项目库
</a>
<div class="detail-heading">
  <h1>{project.title}</h1>
  <p>{project.description}</p>
</div>
<noscript>
  <p class="static-notice">
    当前为静态预览。启用 JavaScript 即可使用这个工具的交互功能。
  </p>
</noscript>
