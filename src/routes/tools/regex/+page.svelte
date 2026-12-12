<script lang="ts">
  import { useDraft } from '#lib/tool-drafts.ts';
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { tick } from 'svelte';
  import { projects } from '#lib/catalog.ts';
  import CopyButton from '#lib/components/CopyButton.svelte';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import {
    checkRegexInput,
    regexError,
    regexLimits,
    type RegexInput,
    type RegexResult,
  } from '#lib/regex.ts';

  const examples: Record<string, RegexInput> = {
    日期转换: {
      pattern: '(?<year>\\d{4})-(\\d{2})-(\\d{2})',
      flags: 'g',
      input:
        '2026-03-18  春季展览开幕\n2026-04-02  设计分享会\n日期待定      城市漫步\n2026-05-16  音乐现场',
      replacement: '$<year> 年 $2 月 $3 日',
    },
    日志筛选: {
      pattern: '^(warn|error)\\s+(.+)$',
      flags: 'gim',
      input: 'INFO  /index.html 200\nWarn  /icon.svg 404\nERROR /app.js 500',
      replacement: '[$1] $2',
    },
    中文词组: {
      pattern: '\\p{Script=Han}+',
      flags: 'gu',
      input: '01 · 海浪 Ocean\n02 · 夜空 Night sky\n03 · 森林 Forest',
      replacement: '「$&」',
    },
    零宽断言: {
      pattern: '(?=[A-Z])',
      flags: 'g',
      input: 'getUserName',
      replacement: '_',
    },
  };
  const options = [
    ['g', '全局'],
    ['i', '忽略大小写'],
    ['m', '多行锚点'],
    ['s', '点匹配换行'],
    ['u', 'Unicode'],
    ['y', '粘连'],
  ];
  const { saved, capture } = useDraft('regex');
  let draft = $state<RegexInput>(saved ?? { ...examples.日期转换 });
  capture(() => ({ ...draft }));
  let previous = $state<RegexInput>();
  let result = $state.raw<RegexResult>();
  let pending = $state(true);
  let source = $derived({ pattern: draft.pattern, flags: draft.flags, input: draft.input });
  let lastSource: typeof source | undefined;
  let selected = $state(0);
  let current = $derived(result?.matches[selected]);
  let highlights = $state<HTMLElement>();

  function loadExample(event: Event & { currentTarget: HTMLSelectElement }) {
    const select = event.currentTarget;
    previous = { ...draft };
    draft = { ...examples[select.value] };
    select.value = '';
  }

  function toggle(flag: string) {
    draft.flags = options
      .map(([letter]) => letter)
      .filter((letter) => draft.flags.includes(letter) !== (letter === flag))
      .join('');
  }

  async function move(step: number) {
    if (!result?.matches.length) return;
    const count = result.matches.length;
    selected = (selected + count + step) % count;
    await tick();
    highlights?.querySelector('mark.active')?.scrollIntoView({ block: 'nearest' });
  }

  $effect(() => {
    const snapshot = { ...source, replacement: draft.replacement };
    const error = checkRegexInput(snapshot);
    pending = !error;
    // Keep the selected match and the editor in place while typing a replacement.
    if (source !== lastSource) {
      lastSource = source;
      selected = 0;
      result = undefined;
    }
    if (error) {
      result = regexError(error);
      return;
    }

    // A synchronous regexp cannot process a cancel message. Terminate its worker
    // on every edit, timeout and navigation, ignoring replies already queued.
    let worker: Worker | undefined;
    let timeout: number | undefined;
    let active = true;
    function stop() {
      active = false;
      worker?.terminate();
      window.clearTimeout(timeout);
    }
    function finish(value: RegexResult) {
      if (!active) return;
      stop();
      pending = false;
      result = value;
    }
    function unavailable() {
      finish(
        regexError('当前环境无法启动 Web Worker。已暂停匹配，请在支持后台计算的浏览器中重试。'),
      );
    }
    const timer = window.setTimeout(() => {
      try {
        worker = new Worker(new URL('../../../lib/regex.worker.ts', import.meta.url), {
          type: 'module',
        });
        worker.onmessage = (event: MessageEvent<RegexResult>) => finish(event.data);
        worker.onmessageerror = unavailable;
        worker.onerror = unavailable;
        timeout = window.setTimeout(
          () => finish(regexError('匹配超时，已停止计算。请简化表达式或缩短文本。')),
          2000,
        );
        worker.postMessage(snapshot);
      } catch {
        unavailable();
      }
    }, 140);
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  });
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.regex} />
  <div class="lab-panel client-controls workspace">
    <div class="toolbar">
      <label class="heading" for="regex-pattern">正则表达式</label>
      <div class="actions">
        {#if previous}
          <button
            type="button"
            class="text-link"
            onclick={() => {
              if (previous) draft = previous;
              previous = undefined;
            }}
          >
            撤销载入
          </button>
        {/if}
        <select aria-label="载入示例" class="lab-button" onchange={loadExample}>
          <option value="" disabled selected>载入示例</option>
          {#each Object.keys(examples) as name}
            <option value={name}>{name}</option>
          {/each}
        </select>
        <CopyButton text={result?.literal ?? ''} disabled={!result?.literal} label="复制表达式" />
      </div>
    </div>
    <div class="pattern">
      <span aria-hidden="true">/</span>
      <input
        id="regex-pattern"
        class="lab-input"
        bind:value={draft.pattern}
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="输入表达式"
      />
      <span aria-hidden="true">/{draft.flags}</span>
    </div>
    <div class="flags" role="group" aria-label="正则标志">
      {#each options as [flag, label]}
        <button
          class="lab-button"
          type="button"
          aria-pressed={draft.flags.includes(flag)}
          aria-label={`${flag} ${label}`}
          onclick={() => toggle(flag)}
        >
          <code>{flag}</code>
          {label}
        </button>
      {/each}
    </div>
    <div class="panes">
      <div>
        <div class="toolbar">
          <label class="heading" for="regex-input">测试文本</label>
          <span class="hint">{draft.input.length} / {regexLimits.input}</span>
        </div>
        <textarea
          class="lab-input editor"
          id="regex-input"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          bind:value={draft.input}></textarea>
      </div>
      <div>
        <div class="toolbar">
          <h2 class="heading">匹配高亮</h2>
          <span class="count" role="status">
            {#if !result}匹配中…{:else if !result.error && !result.warning}
              {result.matches.length} 处匹配
            {/if}
          </span>
        </div>
        {#if result?.error}
          <p role="alert" class="notice">{result.error}</p>
        {:else}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <pre
            class="code-output editor"
            bind:this={highlights}
            role="region"
            aria-label="匹配高亮"
            tabindex="0">{#if result}{#each result.matches as hit, index}{draft.input.slice(
                  result.matches[index - 1]?.end ?? 0,
                  hit.start,
                )}<mark class:active={index === selected} class:empty={hit.start === hit.end}
                  >{draft.input.slice(hit.start, hit.end)}</mark
                >{/each}{draft.input.slice(result.matches.at(-1)?.end ?? 0)}{/if}</pre>
        {/if}
        {#if result?.warning}<p class="notice" role="status">{result.warning}</p>{/if}
      </div>
    </div>
    {#if current && result}
      <section class="inspector" aria-label="匹配详情">
        <div class="toolbar">
          <div class="actions">
            <button
              class="lab-button arrow"
              type="button"
              aria-label="上一处匹配"
              disabled={result.matches.length < 2}
              onclick={() => move(-1)}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <strong aria-live="polite">第 {selected + 1} 处</strong>
            <button
              class="lab-button arrow"
              type="button"
              aria-label="下一处匹配"
              disabled={result.matches.length < 2}
              onclick={() => move(1)}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          <p class="hint">位置从 0 开始，按 UTF-16 计数，不含结束位置。</p>
        </div>
        <dl>
          <div>
            <dt>$&amp;</dt>
            <dd>{draft.input.slice(current.start, current.end) || '零宽匹配'}</dd>
            <dd>[{current.start}, {current.end})</dd>
          </div>
          {#each current.groups as group}
            <div>
              <dt>{group.label}</dt>
              {#if group.range}
                <dd>{draft.input.slice(...group.range) || '空字符串'}</dd>
                <dd>[{group.range[0]}, {group.range[1]})</dd>
              {:else}
                <dd>未参与匹配</dd>
              {/if}
            </div>
          {/each}
        </dl>
      </section>
    {/if}
    <div class="panes replace">
      <div>
        <div class="toolbar">
          <label class="heading" for="regex-replacement">替换文本</label>
          <span class="hint">留空可删除匹配</span>
        </div>
        <textarea
          class="lab-input"
          id="regex-replacement"
          rows="2"
          autocomplete="off"
          spellcheck="false"
          autocapitalize="off"
          bind:value={draft.replacement}></textarea>
        <p class="hint">
          用 <code>$&amp;</code> 引用整段匹配，<code>$1</code> 或 <code>$&lt;name&gt;</code> 引用分组。
        </p>
      </div>
      <div>
        <div class="toolbar">
          <h2 class="heading">替换预览</h2>
          <CopyButton
            text={result?.preview ?? ''}
            disabled={pending || !result?.preview}
            label="复制替换结果"
          />
        </div>
        {#if !pending && result?.preview != null}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <pre
            class="code-output"
            role="region"
            aria-label="替换预览"
            tabindex="0">{result.preview || '替换后为空字符串'}</pre>
        {:else}
          <p class="hint">{pending ? '正在生成预览…' : '暂时无法预览'}</p>
        {/if}
      </div>
    </div>
    <p class="hint privacy">
      使用当前浏览器的 JavaScript 引擎。输入仅在本页处理，离开页面后不保留。
    </p>
  </div>
</section>

<style>
  .workspace {
    padding: clamp(12px, 2.5vw, 1.6rem);
    overflow-wrap: anywhere;
  }
  .toolbar,
  .actions,
  .flags,
  .pattern {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.55rem;
  }
  .toolbar {
    min-height: 44px;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  .heading {
    font-size: 1.05rem;
    font-weight: 650;
  }
  .actions {
    max-width: 100%;
  }
  select.lab-button {
    max-width: 100%;
    padding-inline: 0.7rem;
  }
  .pattern {
    flex-wrap: nowrap;
    color: var(--primary);
    font: 600 1rem var(--font-mono);
    gap: 0.4rem;
  }
  .pattern span {
    overflow-wrap: normal;
  }
  .lab-input {
    min-width: 0;
    min-height: 44px;
    font-weight: 400;
    border-color: var(--control-border);
  }
  .lab-input:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .flags {
    margin-block: 0.8rem 1.1rem;
  }
  .lab-button {
    cursor: pointer;
  }
  .flags button {
    padding-inline: 0.8rem;
  }
  .flags button[aria-pressed='true'] {
    color: var(--primary-foreground);
    background: var(--primary);
    border-color: var(--primary);
  }
  .flags code {
    font-size: 1rem;
    font-weight: 700;
  }
  .panes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.15rem;
    border-top: 1px solid var(--border);
    padding-top: 0.85rem;
  }
  .panes > div {
    min-width: 0;
  }
  .editor {
    height: 10.5rem;
  }
  .lab-input,
  .code-output {
    display: block;
    padding: 0.85rem;
    font-size: 1rem;
    line-height: 1.7;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    tab-size: 2;
  }
  input.lab-input {
    white-space: nowrap;
    padding-block: 0.6rem;
  }
  .code-output {
    max-height: 20rem;
  }
  .count {
    color: var(--primary);
    font-weight: 600;
    font-size: 0.9rem;
  }
  mark {
    color: var(--foreground);
    background: color-mix(in srgb, var(--primary) 18%, var(--card));
    border-bottom: 2px solid var(--primary);
    border-radius: 0.18rem;
    box-decoration-break: clone;
  }
  mark.active {
    color: var(--primary-foreground);
    background: var(--primary);
  }
  mark.empty {
    display: inline-block;
    width: 3px;
    background: var(--accent);
    height: 1.12em;
    vertical-align: text-bottom;
  }
  mark.empty.active {
    outline: 2px solid var(--primary);
  }
  .inspector {
    margin-top: 0.9rem;
    font-size: 0.9rem;
  }
  .arrow {
    min-width: 44px;
    padding: 0;
  }
  dl {
    font: 0.91rem/1.6 var(--font-mono);
  }
  dl div {
    display: grid;
    grid-template-columns: minmax(4rem, 1fr) minmax(0, 4fr) auto;
    gap: 0.6rem;
    padding: 0.45rem 0.7rem;
    border-top: 1px solid var(--border);
  }
  dt {
    color: var(--accent);
    font-weight: 600;
  }
  dd {
    white-space: pre-wrap;
    max-height: 8rem;
    overflow: auto;
  }
  dd:nth-child(3),
  .hint {
    color: var(--muted-foreground);
  }
  .hint,
  .notice {
    font-size: 0.85rem;
    line-height: 1.6;
  }
  .notice {
    color: var(--amber);
    padding-block: 0.8rem;
  }
  .replace {
    margin-top: 1rem;
  }
  textarea + p,
  .privacy {
    margin-top: 0.65rem;
  }
  .privacy {
    padding-top: 0.8rem;
    border-top: 1px solid var(--border);
  }
  @media (max-width: 50rem) {
    .panes {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.8rem;
    }
  }
  @media (max-width: 28rem) {
    dl div {
      grid-template-columns: 1fr;
      gap: 0.12rem;
    }
    .actions,
    .flags {
      gap: 0.3rem;
    }
    .flags button {
      padding-inline: 0.5rem;
    }
    .pattern {
      gap: 0.12rem;
    }
  }
</style>
