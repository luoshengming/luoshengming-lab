<script lang="ts">
  import { ArrowLeft, Copy, RotateCcw } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import SEO from "#lib/components/SEO.svelte";

  const sample = `{
  "name": "luoshengming lab",
  "stack": ["SvelteKit 3", "Svelte 5"],
  "static": true
}`;

  let input = $state(sample);
  let indent = $state("2");
  let mode = $state<"format" | "minify">("format");
  let copied = $state(false);

  const result = $derived.by(() => {
    if (!input.trim()) {
      return { text: "", error: "", bytes: 0, lines: 0 };
    }

    try {
      const parsed = JSON.parse(input);
      const text =
        mode === "minify"
          ? JSON.stringify(parsed)
          : JSON.stringify(
              parsed,
              null,
              indent === "tab" ? "\t" : Number(indent),
            );

      return {
        text,
        error: "",
        bytes: new TextEncoder().encode(text).length,
        lines: text.split("\n").length,
      };
    } catch (error) {
      return {
        text: "",
        error: error instanceof Error ? error.message : "JSON 解析失败",
        bytes: 0,
        lines: 0,
      };
    }
  });

  async function copy() {
    if (!result.text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.text);
      copied = true;
      setTimeout(() => (copied = false), 1500);
    } catch {
      copied = false;
    }
  }

  function reset() {
    input = sample;
    mode = "format";
    indent = "2";
  }
</script>

<SEO
  title="JSON Formatter"
  description="在浏览器里格式化、压缩和复制 JSON，不上传任何内容。"
/>

<section class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
  <a
    href={resolve("/")}
    class="lab-label inline-flex items-center gap-2 transition-colors hover:text-foreground"
  >
    <ArrowLeft class="size-3.5" /> BACK TO LAB
  </a>

  <div
    class="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
  >
    <div>
      <p class="lab-label">TOOL / 001</p>
      <h1 class="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
        JSON Formatter
      </h1>
      <p class="mt-4 max-w-2xl text-pretty leading-7 text-muted-foreground">
        在浏览器里格式化、压缩和复制
        JSON。解析和转换都在本地完成，不会上传任何内容。
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="lab-button {mode === 'format'
          ? 'border-primary/60 text-primary'
          : ''}"
        onclick={() => (mode = "format")}
      >
        格式化
      </button>
      <button
        type="button"
        class="lab-button {mode === 'minify'
          ? 'border-primary/60 text-primary'
          : ''}"
        onclick={() => (mode = "minify")}
      >
        压缩
      </button>
      <button type="button" class="lab-button" onclick={reset}>
        <RotateCcw class="size-3.5" /> 示例
      </button>
    </div>
  </div>

  <div class="mt-8 lab-panel p-4 sm:p-5">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <label
        class="flex items-center gap-2 font-mono text-[0.62rem] text-muted-foreground"
      >
        缩进
        <select
          class="rounded-md border border-border bg-background px-2 py-1 font-mono text-[0.62rem] text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          bind:value={indent}
          disabled={mode === "minify"}
        >
          <option value="2">2 spaces</option>
          <option value="4">4 spaces</option>
          <option value="tab">tab</option>
        </select>
      </label>
      <span class="font-mono text-[0.62rem] text-muted-foreground">
        {result.error
          ? "解析失败"
          : `${result.lines} 行 / ${result.bytes} bytes`}
      </span>
      <div class="ml-auto flex gap-2">
        <button
          type="button"
          class="lab-button"
          disabled={!result.text}
          onclick={copy}
        >
          <Copy class="size-3.5" />
          {copied ? "已复制" : "复制输出"}
        </button>
        <button type="button" class="lab-button" onclick={() => (input = "")}>
          清空
        </button>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div>
        <label for="json-input" class="lab-label mb-2 block"> INPUT </label>
        <textarea
          id="json-input"
          class="lab-input h-[28rem] resize-y"
          bind:value={input}
          spellcheck="false"
          autocomplete="off"
          placeholder={`{"hello":"world"}`}></textarea>
      </div>

      <div>
        <div class="mb-2 flex items-center justify-between">
          <span class="lab-label">OUTPUT</span>
          {#if result.error}
            <span class="font-mono text-[0.62rem] text-amber" role="alert">
              {result.error}
            </span>
          {/if}
        </div>
        {#if result.text}
          <pre class="code-output h-[28rem]">{result.text}</pre>
        {:else}
          <div
            class="grid h-[28rem] place-items-center rounded-xl border border-dashed border-border bg-background/40 font-mono text-xs text-muted-foreground"
          >
            {result.error
              ? "修好输入后这里会出现结果"
              : "输入 JSON 后这里会出现结果"}
          </div>
        {/if}
      </div>
    </div>

    <p
      class="mt-4 font-mono text-[0.6rem] text-muted-foreground"
      aria-live="polite"
    >
      {copied ? "已复制到剪贴板" : "所有处理都在本地完成"}
    </p>
  </div>
</section>
