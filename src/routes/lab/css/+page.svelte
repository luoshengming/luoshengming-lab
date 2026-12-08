<script lang="ts">
  import { ArrowLeft, Copy, RotateCcw, Shuffle } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import { fade } from "svelte/transition";
  import { toast } from "svelte-sonner";
  import SEO from "#lib/components/SEO.svelte";
  import RangeField from "#lib/components/RangeField.svelte";

  const palette = [
    "#c6ff5e",
    "#5ee7ff",
    "#ffb86b",
    "#ff6b9d",
    "#8a7dff",
    "#e6f0e2",
  ];

  let angle = $state(135);
  let colorA = $state("#c6ff5e");
  let colorB = $state("#5ee7ff");
  let blur = $state(40);

  const gradient = $derived(
    `linear-gradient(${Number(angle)}deg, ${colorA}, ${colorB})`,
  );
  const css = $derived(`.surface {
  background: ${gradient};
}

.orb {
  filter: blur(${Number(blur)}px);
}`);

  function randomize() {
    const pick = () => palette[Math.floor(Math.random() * palette.length)];
    colorA = pick();
    colorB = pick();
    angle = Math.floor(Math.random() * 360);
    blur = Math.floor(Math.random() * 90);
  }

  function reset() {
    angle = 135;
    colorA = "#c6ff5e";
    colorB = "#5ee7ff";
    blur = 40;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      toast.success("CSS 已复制");
    } catch {
      toast.error("复制失败，请手动选择 CSS");
    }
  }
</script>

<SEO
  title="CSS Gradient Lab"
  description="调角度、颜色和模糊，实时生成一段 CSS。"
/>

<section class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
  <a
    href={resolve("/")}
    class="lab-label inline-flex items-center gap-2 transition-colors hover:text-foreground"
  >
    <ArrowLeft class="size-3.5" /> BACK TO LAB
  </a>

  <div class="mt-10">
    <p class="lab-label">LAB / 002</p>
    <h1 class="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
      CSS Gradient Lab
    </h1>
    <p class="mt-4 max-w-2xl text-pretty leading-7 text-muted-foreground">
      调角度、颜色和模糊，实时看到结果，然后把 CSS 带走。没有图片，没有依赖。
    </p>
  </div>

  <div class="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
    <div
      class="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border"
    >
      <div class="absolute inset-0" style:background={gradient}></div>
      <div
        class="absolute left-1/2 top-1/2 size-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80"
        style:background={colorA}
        style:filter={`blur(${Number(blur)}px)`}
      ></div>
      <div class="preview-grid absolute inset-0 opacity-40"></div>
      <div
        class="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-lg border border-white/20 bg-black/60 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white backdrop-blur-sm"
      >
        <span>LIVE PREVIEW</span>
        <span>{angle}° / {blur}px</span>
      </div>
    </div>

    <div class="lab-panel p-5">
      <p class="lab-label">CONTROLS</p>

      <RangeField label="ANGLE" bind:value={angle} min={0} max={360} unit="°" />
      <RangeField label="BLUR" bind:value={blur} min={0} max={90} unit="px" />

      <div class="mt-5 grid grid-cols-2 gap-3">
        <label class="font-mono text-[0.62rem] text-muted-foreground">
          COLOR A
          <input
            class="mt-2 h-9 w-full cursor-pointer rounded-md border border-border bg-transparent"
            type="color"
            bind:value={colorA}
          />
        </label>
        <label class="font-mono text-[0.62rem] text-muted-foreground">
          COLOR B
          <input
            class="mt-2 h-9 w-full cursor-pointer rounded-md border border-border bg-transparent"
            type="color"
            bind:value={colorB}
          />
        </label>
      </div>

      <div class="mt-6 flex flex-wrap gap-2">
        <button type="button" class="lab-button" onclick={randomize}>
          <Shuffle class="size-3.5" /> 随机
        </button>
        <button type="button" class="lab-button" onclick={reset}>
          <RotateCcw class="size-3.5" /> 重置
        </button>
        <button type="button" class="lab-button" onclick={copy}>
          <Copy class="size-3.5" />
          复制 CSS
        </button>
      </div>

      <p class="mt-4 font-mono text-[0.6rem] text-muted-foreground">
        纯 CSS，无图片
      </p>
    </div>
  </div>

  <div class="mt-8">
    <p class="lab-label mb-2">CSS OUTPUT</p>
    <pre class="code-output" transition:fade={{ duration: 120 }}>{css}</pre>
  </div>
</section>
