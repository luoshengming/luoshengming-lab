<script lang="ts">
  import { Check, Contrast, Moon, Sun } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import { setTheme } from "#lib/theme.svelte.js";

  type Preference = "system" | "light" | "dark";
  const options = [
    { id: "system", label: "跟随系统", icon: Contrast },
    { id: "light", label: "浅色", icon: Sun },
    { id: "dark", label: "深色", icon: Moon },
  ] as const;
  let ready = $state(false);
  let preference = $state<Preference>("system");
  let menu: HTMLDetailsElement;
  let trigger: HTMLElement;
  function readPreference(): Preference {
    try {
      const value = localStorage.getItem("theme");
      if (value === "light" || value === "dark") return value;
    } catch {}
    return "system";
  }
  function apply() {
    const dark =
      preference === "dark" ||
      (preference === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const chrome = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (chrome)
      chrome.content = getComputedStyle(document.documentElement)
        .getPropertyValue("--background")
        .trim();
    setTheme(dark ? "dark" : "light");
  }
  function choose(value: Preference) {
    preference = value;
    try {
      localStorage.setItem("theme", value);
    } catch {}
    apply();
    menu.open = false;
    trigger.focus();
  }
  onMount(() => {
    preference = readPreference();
    apply();
    ready = true;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    const sync = (e: StorageEvent) => {
      if (e.key === "theme" || e.key === null) {
        preference = readPreference();
        apply();
      }
    };
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", apply);
      window.removeEventListener("storage", sync);
    };
  });
  afterNavigate(() => {
    if (menu) menu.open = false;
  });
</script>

<svelte:window
  onpointerdown={(e) => {
    if (menu?.open && e.target instanceof Node && !menu.contains(e.target))
      menu.open = false;
  }}
  onkeydown={(e) => {
    if (e.key === "Escape" && menu?.open) {
      menu.open = false;
      trigger.focus();
    }
  }}
/>
<details
  data-theme-toggle
  bind:this={menu}
  inert={!ready}
  style:visibility={ready ? "visible" : "hidden"}
>
  <summary bind:this={trigger} aria-label="外观设置" title="外观设置">
    <Contrast size={19} aria-hidden="true" />
  </summary>
  <div class="appearance" role="group" aria-label="外观">
    {#each options as option}<button
        type="button"
        aria-pressed={preference === option.id}
        onclick={() => choose(option.id)}
      >
        <option.icon
          size={16}
          aria-hidden="true"
        />{option.label}{#if preference === option.id}<Check
            size={15}
            class="ml-auto"
            aria-hidden="true"
          />{/if}
      </button>{/each}
  </div>
</details>

<style>
  details {
    position: relative;
  }
  summary {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    cursor: pointer;
    border-radius: 50%;
    list-style: none;
    color: var(--muted-foreground);
  }
  summary:hover {
    background: var(--muted);
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .appearance {
    position: absolute;
    z-index: 45;
    right: 0;
    top: calc(100% + 0.25rem);
    width: 10rem;
    padding: 0.3rem;
    border: 1px solid var(--border);
    border-radius: 1rem;
    background: var(--card);
    box-shadow: var(--floating-shadow);
  }
  button {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    width: 100%;
    min-height: 44px;
    padding: 0.45rem 0.65rem;
    border-radius: 0.6rem;
    font-size: 0.86rem;
    cursor: pointer;
  }
  button:hover {
    background: var(--muted);
  }
  button[aria-pressed="true"] {
    color: var(--primary);
  }
</style>
