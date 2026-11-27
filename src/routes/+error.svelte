<script lang="ts">
  import { page } from "$app/state";
  import { resolve } from "$app/paths";
  import SEO from "#lib/components/SEO.svelte";
</script>

<SEO title="404" noindex />

<section
  class="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-start justify-center px-5 py-24 sm:px-8"
>
  <p class="lab-label">ERROR / {page.status}</p>
  <h1 class="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
    {page.status === 404 ? "这里还没有东西。" : "出了点问题。"}
  </h1>
  <p class="mt-5 max-w-md leading-7 text-muted-foreground">
    {page.error?.message ?? "这个路径还没有对应的实验，或者已经被移走了。"}
  </p>
  <a href={resolve("/")} class="lab-button-primary mt-8 h-11 px-5">
    回到 lab
  </a>
</section>
