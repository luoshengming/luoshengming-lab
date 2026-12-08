<script lang="ts">
  import { Moon, Sun } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { setTheme } from "#lib/theme.svelte.js";

  function updateLabel() {
    const dark = document.documentElement.classList.contains("dark");
    const label = dark ? "切换到浅色模式" : "切换到深色模式";
    const button = document.querySelector<HTMLButtonElement>(
      "[data-theme-toggle]",
    );
    button?.setAttribute("aria-label", label);
    button?.setAttribute("title", label);
  }

  function toggle() {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    setTheme(dark ? "dark" : "light");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage is optional; the session still works.
    }
    updateLabel();
  }

  onMount(() => {
    updateLabel();
    setTheme(
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    );
  });
</script>

<button
  type="button"
  data-theme-toggle
  class="size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
  aria-label="切换主题"
  title="切换主题"
  onclick={toggle}
>
  <Moon class="size-4 dark:hidden" />
  <Sun class="hidden size-4 dark:block" />
</button>
