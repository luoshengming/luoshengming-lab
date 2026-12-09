<script lang="ts">
  import { pageHref } from "#lib/links.ts";
  import { site } from "#lib/site.ts";
  import GitHubIcon from "./GitHubIcon.svelte";

  const sites = [
    { label: "数字花园 .com", url: site.sibling.next },
    { label: "数字花园 .cn", url: site.sibling.astro },
    { label: "Luo Lab", url: site.url },
  ];
</script>

<footer class="site-frame site-colophon">
  <div class="footer-line">
    <div class="footer-signature">
      <a class="footer-owner" href={pageHref("/")} title="Luo Lab 首页">
        © {new Date().getFullYear()}
        {site.author.name}<span class="sr-only">，返回 Luo Lab 首页</span>
      </a>
      <a href={site.author.github}><GitHubIcon class="size-3.5" />GitHub</a>
    </div>
    <nav class="footer-sites" aria-label="站点导航">
      {#each sites as { label, url } (url)}
        {#if url === site.url}
          <span aria-current="true">{label}</span>
        {:else}
          <a href={url}>{label}</a>
        {/if}
      {/each}
    </nav>
  </div>
</footer>
