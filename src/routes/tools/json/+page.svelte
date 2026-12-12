<script lang="ts">
  import { useDraft } from '#lib/tool-drafts.ts';
  import { Copy, Undo2 } from '@lucide/svelte';
  import { Switch } from 'bits-ui';
  import { onMount, tick } from 'svelte';
  import { toast } from 'svelte-sonner';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import { projects } from '#lib/catalog.ts';
  import { jsonEditor } from '#lib/actions/codemirror.ts';
  import { formatJson, type AnalyzeJsonOptions, type JsonAnalysis } from '#lib/json-format.ts';

  const WORKER_THRESHOLD = 128 * 1024;
  const ANALYSIS_DEBOUNCE = 120;

  interface AnalysisSnapshot {
    input: string;
    options: AnalyzeJsonOptions;
  }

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

  const { saved, capture } = useDraft('json');
  const initialInput = saved?.input ?? sample;
  const initialSchema = saved?.schema ?? sampleSchema;
  const initialValidate = saved?.validate ?? false;
  let input = $state(initialInput);
  let indent = $state('2');
  let mode = $state<'format' | 'minify'>('format');
  let schema = $state(initialSchema);
  let validate = $state(initialValidate);
  capture(() => ({ input, schema, validate }));
  let hydrated = $state(false);
  let undo = $state<{ value: string; label: string }>();
  let undoButton = $state<HTMLButtonElement>();
  let editorHost: HTMLDivElement;
  let output = $state<HTMLElement>();
  let result = $state<JsonAnalysis>(formatJson(initialInput, { mode: 'format', indent: '2' }));
  let pending = $state(false);
  let worker: Worker | undefined;
  let workerUnavailable = false;
  let requestId = 0;

  async function fallback(id: number, snapshot: AnalysisSnapshot) {
    if (id !== requestId) return;
    const { input: source, options } = snapshot;
    try {
      if (options.validate) {
        const { analyzeJson } = await import('#lib/json-tool.ts');
        if (id !== requestId) return;
        result = analyzeJson(source, options);
      } else result = formatJson(source, options);
    } catch {
      if (id !== requestId) return;
      const formatted = formatJson(source, options);
      formatted.validation.schemaError = '暂时无法加载校验器，已保留格式化结果。';
      result = formatted;
    } finally {
      if (id === requestId) pending = false;
    }
  }

  function analyzeInBackground(id: number, snapshot: AnalysisSnapshot) {
    let owner: Worker | undefined;
    function retry() {
      // A dead worker must be retired even if a newer request is still debouncing.
      if (owner !== worker) return;
      worker?.terminate();
      worker = undefined;
      workerUnavailable = true;
      void fallback(id, snapshot);
    }
    if (workerUnavailable) {
      void fallback(id, snapshot);
      return;
    }
    try {
      worker ??= new Worker(new URL('../../../lib/json-analysis.worker.ts', import.meta.url), {
        type: 'module',
      });
      owner = worker;
      worker.onmessage = (event: MessageEvent<{ id: number; result?: JsonAnalysis }>) => {
        if (event.data.id !== id || id !== requestId) return;
        if (!event.data.result) {
          retry();
          return;
        }
        result = event.data.result;
        pending = false;
      };
      worker.onerror = retry;
      worker.onmessageerror = retry;
      worker.postMessage({ id, ...snapshot });
    } catch {
      retry();
    }
  }

  onMount(() => {
    try {
      const savedIndent = localStorage.getItem('lab:json:indent');
      const savedMode = localStorage.getItem('lab:json:mode');
      if (savedIndent === '2' || savedIndent === '4' || savedIndent === 'tab') indent = savedIndent;
      if (savedMode === 'format' || savedMode === 'minify') mode = savedMode;
    } catch {}

    hydrated = true;
    return () => {
      requestId++;
      worker?.terminate();
    };
  });
  $effect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('lab:json:indent', indent);
      localStorage.setItem('lab:json:mode', mode);
    } catch {}
  });
  $effect(() => {
    const snapshot: AnalysisSnapshot = {
      input,
      options: { mode, indent, schema, validate },
    };
    if (!hydrated) return;

    // Do not load the schema compiler for ordinary formatting.
    const id = ++requestId;
    if (!validate && input.length <= WORKER_THRESHOLD) {
      pending = false;
      result = formatJson(input, snapshot.options);
      return;
    }
    pending = true;
    const timer = setTimeout(() => analyzeInBackground(id, snapshot), ANALYSIS_DEBOUNCE);
    return () => clearTimeout(timer);
  });
  async function copy() {
    if (!result.text || pending) return;
    try {
      await navigator.clipboard.writeText(result.text);
      toast.success('已复制 JSON');
    } catch {
      if (output) {
        output.focus();
        window.getSelection()?.selectAllChildren(output);
      }
      toast.info('已选中结果，请使用系统复制命令');
    }
  }
  async function replaceInput(value: string, label: string) {
    undo = { value: input, label };
    input = value;
    await tick();
    undoButton?.focus();
  }
  async function restore() {
    if (!undo) return;
    input = undo.value;
    undo = undefined;
    await tick();
    editorHost.querySelector<HTMLElement>('[contenteditable="true"]')?.focus();
  }
  function onKeydown(event: KeyboardEvent) {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === 'Enter' &&
      !event.isComposing &&
      !pending &&
      !document.querySelector('dialog[open]') &&
      result.text
    ) {
      event.preventDefault();
      void copy();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<section class="site-frame detail-page">
  <ProjectHeading project={projects.json} />
  <div class="lab-panel editor-panel">
    <div class="editor-toolbar client-controls">
      <div class="segmented" role="group" aria-label="输出格式">
        <button type="button" aria-pressed={mode === 'format'} onclick={() => (mode = 'format')}>
          格式化
        </button>
        <button type="button" aria-pressed={mode === 'minify'} onclick={() => (mode = 'minify')}>
          压缩
        </button>
      </div>
      <label class="indent">
        缩进
        <select bind:value={indent} disabled={mode === 'minify'}>
          <option value="2">2 个空格</option><option value="4"> 4 个空格 </option><option
            value="tab"
          >
            制表符
          </option>
        </select>
      </label>
    </div>
    <div class="panes">
      <section class="pane">
        <div class="pane-head">
          <h2>输入 JSON</h2>
          <div class="actions client-controls">
            {#if undo}
              <button type="button" bind:this={undoButton} class="inline-control" onclick={restore}>
                <Undo2 size={15} aria-hidden="true" />{undo.label}
              </button>
            {:else}
              <button
                type="button"
                class="inline-control"
                disabled={input === sample}
                onclick={() => replaceInput(sample, '撤销载入')}
              >
                载入示例
              </button>
            {/if}
            <button
              type="button"
              class="inline-control"
              disabled={!input}
              onclick={() => replaceInput('', '撤销清空')}
            >
              清空
            </button>
          </div>
        </div>
        <div
          id="json-editor"
          class="editor-box"
          bind:this={editorHost}
          use:jsonEditor={{
            value: input,
            onchange: (value: string) => {
              if (value !== input) {
                undo = undefined;
                input = value;
              }
            },
          }}
        ></div>
        <noscript><pre class="code-output">{input}</pre></noscript>
      </section>
      <section class="pane" aria-busy={pending}>
        <div class="pane-head">
          <h2>输出结果</h2>
          <button
            type="button"
            class="inline-control client-controls"
            disabled={!result.text || pending}
            onclick={copy}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            title="复制输出（⌘/Ctrl + Enter）"
          >
            <Copy size={15} aria-hidden="true" />复制输出
          </button>
        </div>
        {#if result.text}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <pre
            bind:this={output}
            class="code-output result"
            role="region"
            tabindex="0"
            aria-label="格式化结果">{result.text}</pre>
        {:else}
          <div class="empty-result result">
            {#if result.error}<strong>检查输入格式</strong>
              <p role="status">{result.error}</p>
            {:else}<p>输入 JSON 后，结果会出现在这里。</p>{/if}
          </div>
        {/if}
        {#if pending}<p class="metrics" role="status" aria-live="polite">
            正在分析…
          </p>{:else if result.text}<p class="metrics">
            {result.lines} 行 · {result.bytes.toLocaleString('zh-CN')} 字节
          </p>{/if}
      </section>
    </div>
    <details class="schema client-controls">
      <summary>JSON Schema 校验</summary>
      <Switch.Root class="schema-toggle" bind:checked={validate} aria-label="启用 Schema 校验">
        <span class="switch-track">
          <Switch.Thumb class="switch-thumb" />
        </span>启用 Schema 校验
      </Switch.Root>
      {#if validate}
        <textarea class="lab-input" bind:value={schema} spellcheck="false" aria-label="JSON Schema"
        ></textarea>
        <div class="validation" role="status">
          {#if pending}正在校验…
          {:else if result.validation.schemaError}<p>
              {result.validation.schemaError}
            </p>
          {:else if result.validation.checked && !result.validation.valid}
            <ul>
              {#each result.validation.errors as issue}<li>
                  <code>{issue.path}</code>
                  {issue.message}
                </li>{/each}
            </ul>
          {:else if result.validation.checked}校验通过{/if}
        </div>
      {/if}
    </details>
  </div>
</section>

<style>
  .editor-panel {
    padding: clamp(1rem, 2.5vw, 1.8rem);
  }
  .editor-toolbar,
  .pane-head,
  .actions,
  .indent,
  .inline-control {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .editor-toolbar {
    flex-wrap: wrap;
    justify-content: space-between;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border);
  }
  .indent,
  .metrics,
  .validation {
    font-size: 0.88rem;
    color: var(--muted-foreground);
  }
  .indent select {
    min-height: 44px;
    padding: 0 0.65rem;
    border: 1px solid var(--border);
    border-radius: 0.65rem;
    background: var(--card);
    color: var(--foreground);
  }
  .indent select:disabled {
    opacity: 0.55;
  }
  .panes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.4rem;
  }
  .pane {
    min-width: 0;
  }
  .pane-head {
    justify-content: space-between;
    min-height: 3.75rem;
    flex-wrap: wrap;
    gap: 0;
  }
  h2 {
    font-size: 1.1rem;
    font-weight: 640;
  }
  .actions {
    gap: 0.2rem;
  }
  .inline-control {
    justify-content: center;
    color: var(--primary);
    min-width: 44px;
    min-height: 44px;
    border-radius: 0.6rem;
    padding: 0 0.45rem;
    font-size: 0.84rem;
    cursor: pointer;
  }
  .inline-control:hover:enabled {
    background: var(--muted);
  }
  .inline-control:disabled {
    color: var(--muted-foreground);
    opacity: 0.55;
    cursor: default;
  }
  .editor-box,
  .result {
    border: 1px solid var(--border);
    border-radius: 0.85rem;
    background: var(--background);
    height: clamp(18rem, 41vh, 29rem);
  }
  .editor-box {
    overflow: hidden;
  }
  .editor-box:focus-within {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .result {
    padding: 1rem;
    font-size: 0.9rem;
    line-height: 1.65;
  }
  .empty-result {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.5rem;
    text-align: center;
    color: var(--muted-foreground);
  }
  .empty-result strong {
    color: var(--foreground);
  }
  .metrics {
    margin-top: 0.55rem;
    font-variant-numeric: tabular-nums;
  }
  .schema {
    border-top: 1px solid var(--border);
    margin-top: 1.2rem;
  }
  .schema summary {
    cursor: pointer;
    padding: 0.85rem 0.1rem;
    font-weight: 600;
  }
  :global(.schema-toggle) {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-height: 44px;
    width: fit-content;
    cursor: pointer;
    font-size: 0.95rem;
  }
  .switch-track {
    width: 2.4rem;
    border-radius: 2rem;
    padding: 3px;
    background: var(--muted-foreground);
  }
  :global(.switch-thumb) {
    display: block;
    width: 1.05rem;
    height: 1.05rem;
    border-radius: 50%;
    background: white;
  }
  :global(.schema-toggle[data-state='checked']) .switch-track {
    background: var(--primary);
  }
  :global(.schema-toggle[data-state='checked'] .switch-thumb) {
    margin-left: auto;
    background: var(--primary-foreground);
  }
  .schema textarea {
    min-height: 9rem;
    font-size: 1rem;
  }
  .validation {
    margin-top: 0.5rem;
    overflow-wrap: anywhere;
  }
  @media (max-width: 800px) {
    .panes {
      grid-template-columns: 1fr;
      gap: 0.5rem;
    }
    .editor-box,
    .result {
      height: clamp(11rem, 28svh, 18rem);
    }
  }
  :global(html:not(.js)) .editor-box {
    display: none;
  }
</style>
