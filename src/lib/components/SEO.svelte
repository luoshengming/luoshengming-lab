<script lang="ts">
  import { asset } from "$app/paths";
  import { page } from "$app/state";
  import { site } from "../site";

  type Props = {
    title?: string;
    description?: string;
    image?: "og.png";
    noindex?: boolean;
  };

  let {
    title,
    description = site.description,
    image = "og.png",
    noindex = false,
  }: Props = $props();

  const pageTitle = $derived(
    title && title !== site.title ? `${title} · ${site.name}` : site.title,
  );
  const canonicalUrl = $derived(new URL(page.url.pathname, site.url));
  const canonical = $derived(canonicalUrl.toString());
  const imageUrl = $derived(new URL(asset(image), canonicalUrl).toString());
  const jsonLd = $derived(
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.title,
      url: site.url,
      description: site.description,
      inLanguage: site.locale,
      author: {
        "@type": "Person",
        name: site.author.name,
        url: site.author.github,
      },
    }),
  );
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={description} />
  {#if !noindex}
    <link rel="canonical" href={canonical} />
  {/if}
  <link rel="icon" type="image/svg+xml" href={asset("favicon.svg")} />
  <meta name="author" content={site.author.name} />
  <meta
    name="theme-color"
    media="(prefers-color-scheme: light)"
    content="#f2f0e8"
  />
  <meta
    name="theme-color"
    media="(prefers-color-scheme: dark)"
    content="#0a0e0c"
  />
  {#if noindex}
    <meta name="robots" content="noindex, nofollow" />
  {/if}

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:site_name" content={site.name} />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={imageUrl} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={pageTitle} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={imageUrl} />
  <meta name="twitter:image:alt" content={pageTitle} />

  {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>
