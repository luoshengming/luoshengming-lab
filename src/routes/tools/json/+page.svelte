<script lang="ts">
  import { ArrowLeft, Copy, RotateCcw } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import { Switch } from "bits-ui";
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  import { toast } from "svelte-sonner";
  import SEO from "#lib/components/SEO.svelte";
  import { jsonEditor } from "#lib/actions/codemirror.ts";
  import { analyzeJson } from "#lib/json-tool.ts";

  const sample = `{
  // JSONC 支持注释与尾逗号
  "name": "luoshengming lab",
  "stack": ["SvelteKit 3", "Svelte 5",],
  "static": true
}`;

  const sampleSchema = `{
  "type": "object",
  "required": ["name", "stack"],
  "properties": {
    "name": { "type": "string" },
    "stack": { "type": "array", "items": { "type": "string" } },
    "static": { "type": "boolean" }
  },
  "additionalProperties": false
}`;

  let input = $state(sample);
  let indent = $state("2");
  let mode = $state<"format" | "minify">("format");
  let schema = $state(sampleSchema);
  let validate = $state(true);
  let hydrated = $state(false);

  const result = $derived(
    analyzeJson(input, { mode, indent, schema, validate }),
  );

  onMount(() => {
    try {
      const savedIndent = localStorage.getItem("lab:json:indent");
      const savedMode = localStorage.getItem("lab:json:mode");
      if (savedIndent === "2" || savedIndent === "4" || savedIndent === "tab") {
        indent = savedIndent;
      }
      if (savedMode === "format" || savedMode === "minify") {
        mode = savedMode;
      }
    } catch {
      // Storage is optional; keep defaults when it is unavailable.
    }
    hydrated = true;
  });

  $effect(() => {
    if (!hydrated) {
      return;
    }
    try {
      localStorage.setItem("lab:json:indent", indent);
      localStorage.setItem("lab:json:mode", mode);
    } catch {
      // Storage is optional; the tool still works without persistence.
    }
  });

  async function copy() {
    if (!result.text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.text);
      toast.success("输出已复制");
    } catch {
      toast.error("复制失败，请手动选择输出");
    }
  }

  function reset() {
    input = sample;
    mode = "format";
    indent = "2";
  }

  function onKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void copy();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<SEO
  title="JSON Formatter"
  description="在浏览器里格式化、压缩、校验和复制 JSON / JSONC，不上传任何内容。"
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
        在浏览器里格式化、压缩、校验和复制 JSON / JSONC。解析、转换和 Schema
        校验都在本地完成，不会上传任何内容。
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="lab-button {mode === 'format'
          ? 'border-primary/60 text-primary'
          : ''}"
        aria-pressed={mode === "format"}
        onclick={() => (mode = "format")}
      >
        格式化
      </button>
      <button
        type="button"
        class="lab-button {mode === 'minify'
          ? 'border-primary/60 text-primary'
          : ''}"
        aria-pressed={mode === "minify"}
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
      {#if result.validation.checked && !result.validation.schemaError}
        <span
          class="font-mono text-[0.62rem] {result.validation.valid
            ? 'text-primary'
            : 'text-amber'}"
        >
          {result.validation.valid
            ? "SCHEMA OK"
            : `${result.validation.errors.length} SCHEMA ERRORS`}
        </span>
      {/if}
      <div class="ml-auto flex gap-2">
        <button
          type="button"
          class="lab-button"
          disabled={!result.text}
          onclick={copy}
          title="复制输出 (Ctrl/⌘ + Enter)"
        >
          <Copy class="size-3.5" />
          复制输出
        </button>
        <button type="button" class="lab-button" onclick={() => (input = "")}>
          清空
        </button>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div>
        <span class="lab-label mb-2 block"> INPUT </span>
        <div
          id="json-editor"
          class="lab-input h-[28rem] overflow-hidden p-0"
          use:jsonEditor={{
            value: input,
            onchange: (value: string) => (input = value),
          }}
        ></div>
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
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        {#if result.text}
          <pre
            class="code-output h-[28rem]"
            role="region"
            tabindex="0"
            aria-label="格式化结果"
            transition:fade={{ duration: 120 }}>{result.text}</pre>
        {:else}
          <div
            class="grid h-[28rem] place-items-center rounded-xl border border-dashed border-border bg-background/40 font-mono text-xs text-muted-foreground"
            transition:fade={{ duration: 120 }}
          >
            {result.error
              ? "修好输入后这里会出现结果"
              : "输入 JSON 后这里会出现结果"}
          </div>
        {/if}
      </div>
    </div>

    <details
      class="mt-5 rounded-xl border border-border/70 bg-background/40 p-4"
    >
      <summary
        class="cursor-pointer font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
      >
        JSON Schema 校验
      </summary>
      <div
        class="mt-4 flex items-center gap-3 font-mono text-[0.62rem] text-muted-foreground"
      >
        <Switch.Root
          bind:checked={validate}
          aria-label="启用 Schema 校验"
          class="relative h-5 w-9 shrink-0 rounded-full bg-muted transition-colors data-[state=checked]:bg-primary"
        >
          <Switch.Thumb
            class="block size-4 translate-x-0.5 rounded-full bg-background shadow-sm transition-transform data-[state=checked]:translate-x-4"
          />
        </Switch.Root>
        启用 Schema 校验
      </div>
      <textarea
        class="lab-input mt-3 h-40 w-full resize-y font-mono text-xs"
        bind:value={schema}
        spellcheck="false"
        aria-label="JSON Schema"></textarea>
      {#if validate}
        {#if result.validation.schemaError}
          <p class="mt-3 text-sm text-amber" role="alert">
            {result.validation.schemaError}
          </p>
        {:else if result.validation.checked && !result.validation.valid}
          <ul class="mt-3 space-y-1 text-sm text-amber" role="alert">
            {#each result.validation.errors as issue}
              <li>
                <code class="font-mono text-xs">{issue.path}</code>
                {issue.message}
              </li>
            {/each}
          </ul>
        {/if}
      {/if}
    </details>

    <p class="mt-4 font-mono text-[0.6rem] text-muted-foreground">
      所有处理都在本地完成 · Ctrl/⌘ + Enter 复制输出
    </p>
  </div>
</section>
