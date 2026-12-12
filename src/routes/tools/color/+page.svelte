<script lang="ts">
  import { useDraft } from '#lib/tool-drafts.ts';
  import { ArrowDownUp, Check, RotateCcw, X } from '@lucide/svelte';
  import { tick } from 'svelte';
  import { projects } from '#lib/catalog.ts';
  import CopyButton from '#lib/components/CopyButton.svelte';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import {
    accessibleInk,
    colorScale,
    contrast,
    cssVariables,
    formats,
    parseColor,
  } from '#lib/color.ts';

  const defaults = ['#41319B', '#EDEAFF'];
  const labels = ['前景色', '背景色'];
  const levels = [
    { label: '正文 AA', minimum: 4.5 },
    { label: '正文 AAA', minimum: 7 },
    { label: '大字 AA', minimum: 3 },
    { label: '大字 AAA', minimum: 4.5 },
  ];
  const { saved, capture } = useDraft('color');
  let inputs = $state(saved?.inputs ?? [...defaults]);
  let active = $state(saved?.active ?? 0);
  capture(() => ({ inputs: [...inputs], active }));
  let fields = $state<HTMLInputElement[]>([]);
  const colors = $derived(inputs.map(parseColor));
  const values = $derived(colors.map((color) => (color ? formats(color) : null)));
  const selected = $derived(values[active]);
  const pair = $derived.by(() => {
    const [ink, surface] = colors;
    if (!ink || !surface) return null;
    const ratio = contrast(ink, surface);
    return {
      ratio,
      // A value just below a threshold must not look like a passing score.
      score: (Math.floor(ratio * 100) / 100).toFixed(2),
      suggestion: ratio < 4.5 ? formats(accessibleInk(ink, surface)).hex : null,
      css: cssVariables(ink, surface),
    };
  });
  const tones = $derived(colors[0] ? colorScale(colors[0]) : []);

  function edit(i: number, value: string) {
    active = i;
    inputs[i] = value;
  }

  async function applySuggestion() {
    if (!pair?.suggestion) return;
    edit(0, pair.suggestion);
    await tick();
    fields[0].focus();
  }
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.color} />
  <div class="studio">
    <section class="lab-panel editor">
      <div class="bar">
        <h2>编辑颜色</h2>
        <div class="actions client-controls">
          <button
            type="button"
            class="text-link"
            aria-label="交换前景与背景"
            onclick={() => (inputs = [inputs[1], inputs[0]])}
          >
            <ArrowDownUp size={15} aria-hidden="true" />交换
          </button>
          <button
            type="button"
            class="text-link"
            onclick={() => {
              inputs = [...defaults];
              active = 0;
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />恢复默认
          </button>
        </div>
      </div>
      <p class="note" id="color-help">
        输入 HEX、RGB 或 HSL，或点击色块选色。仅支持不透明色，结果按 8 位 sRGB 计算。
      </p>
      <div class="fields client-controls">
        {#each labels as label, i}
          <div>
            <label for={`color-${i}`}>{label}</label>
            <div class="field">
              <input
                type="color"
                aria-label={`选择${label}`}
                value={values[i]?.hex ?? defaults[i]}
                onfocus={() => (active = i)}
                oninput={(event) => edit(i, event.currentTarget.value.toUpperCase())}
              />
              <input
                id={`color-${i}`}
                bind:this={fields[i]}
                class="lab-input"
                type="text"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                aria-invalid={!colors[i]}
                aria-describedby={colors[i] ? 'color-help' : `error-${i}`}
                value={inputs[i]}
                onfocus={() => (active = i)}
                oninput={(event) => edit(i, event.currentTarget.value)}
              />
            </div>
            {#if !colors[i]}
              <p class="error" id={`error-${i}`} role="status">
                试试 #369、rgb(51 102 153) 或 hsl(210 50% 40%)。请去掉透明度并检查数值范围。
              </p>
            {/if}
          </div>
        {/each}
      </div>
      <div class="bar convert">
        <h2>格式转换</h2>
        <div class="segmented client-controls" role="group" aria-label="转换对象">
          {#each labels as label, i}
            <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
              {label}
            </button>
          {/each}
        </div>
      </div>
      {#if selected}
        <div class="formats" role="group" aria-label={`${labels[active]}转换结果`}>
          {#each Object.entries(selected) as [name, value]}
            <div class="bar">
              <code>{value}</code>
              <CopyButton text={value} label={`复制 ${name.toUpperCase()}`} />
            </div>
          {/each}
        </div>
      {:else}
        <p class="note">修正{labels[active]}后即可复制转换结果。</p>
      {/if}
    </section>

    <section class="lab-panel reading">
      <h2 class="sr-only">文字预览与对比度</h2>
      {#if pair}
        <div
          class="ticket"
          style:color={values[0]?.hex}
          style:background-color={values[1]?.hex}
          aria-hidden="true"
        >
          <span class="issue">文字预览　/　CITY WALK</span>
          <strong>沿河去看日落</strong>
          <p>周六 16:30 在外白渡桥集合</p>
          <p>苏州河步道 · 全程 4.8 km</p>
          <svg viewBox="0 0 560 125" fill="none" aria-hidden="true">
            <circle cx="439" cy="55" r="44" fill="currentColor" />
            <path d="M0 39 Q72 104 202 78 T420 76 T560 37 V125 H0Z" fill={values[1]?.hex} />
            {#each Array(10) as _, i}
              <path
                d="M0 39 Q72 104 202 78 T420 76 T560 37"
                stroke="currentColor"
                stroke-width="1.35"
                transform={`translate(0 ${i * 7})`}
              />
            {/each}
          </svg>
        </div>
      {/if}
      <div class="report" role="status" aria-atomic="true">
        {#if pair}
          <div class="bar">
            <div>
              <p class="note">文字对比度 · WCAG 2.2</p>
              <output aria-label="文字对比度">{pair.score}:1</output>
            </div>
            {#if pair.suggestion}
              <button type="button" class="lab-button client-controls" onclick={applySuggestion}>
                <span class="suggestion" style:background-color={pair.suggestion}></span>
                应用建议前景色 <code>{pair.suggestion}</code>
              </button>
            {/if}
          </div>
          <ul>
            {#each levels as level}
              {@const pass = pair.ratio >= level.minimum}
              <li class:pass>
                {#if pass}<Check size={16} aria-hidden="true" />{:else}<X
                    size={16}
                    aria-hidden="true"
                  />{/if}
                <span>{level.label} {pass ? '通过' : '未通过'}</span>
                <small>≥ {level.minimum}:1</small>
              </li>
            {/each}
          </ul>
          <p class="note">
            大字指至少 18 pt 的常规字或 14 pt 的粗体字。对比度截取两位小数，按原值判定。
          </p>
        {:else}
          <p class="note">修正颜色后，将在这里显示文字预览和对比度。</p>
        {/if}
      </div>
    </section>
  </div>
  <section class="lab-panel palette">
    <div class="bar">
      <div>
        <h2>前景色色阶</h2>
        <p class="note">保留前景色的色相和饱和度，按 HSL 明度从浅到深排列。</p>
      </div>
      <div class="actions">
        <CopyButton text={tones.join('\n')} label="复制色阶" />
        <CopyButton text={pair?.css ?? ''} label="复制 CSS" />
      </div>
    </div>
    {#if tones.length}
      <ol>
        {#each tones as tone, i}
          <li>
            <span class="chip" style:background-color={tone}></span>
            <span>{(i + 1) * 100}</span>
            <code>{tone}</code>
          </li>
        {/each}
      </ol>
    {/if}
    {#if pair}
      <details>
        <summary>查看 CSS 变量</summary>
        <pre class="code-output">{pair.css}</pre>
      </details>
    {/if}
  </section>
</section>

<style>
  .studio {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(26rem, 100%), 1fr));
    gap: 1rem;
  }
  .lab-panel {
    min-width: 0;
    overflow-wrap: anywhere;
    box-shadow: var(--card-shadow);
    --pad: clamp(12px, 3vw, 1.6rem);
  }
  .editor,
  .report,
  .palette {
    padding: var(--pad);
  }
  .bar,
  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.55rem;
  }
  .bar {
    justify-content: space-between;
  }
  h2 {
    font-size: 1.1rem;
    font-weight: 650;
  }
  .note,
  .error {
    color: var(--muted-foreground);
    font-size: 0.86rem;
    line-height: 1.65;
  }
  .error {
    margin-top: 0.4rem;
    color: var(--amber);
  }
  button,
  summary,
  input[type='color'] {
    cursor: pointer;
  }
  .text-link {
    padding-inline: 0.3rem;
  }
  .fields,
  .formats {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.9rem;
    margin-top: 1rem;
  }
  label {
    display: block;
    font-size: 0.9rem;
    font-weight: 580;
    margin-bottom: 0.35rem;
  }
  .field {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    gap: 0.7rem;
  }
  input[type='color'] {
    border: 1px solid var(--control-border);
    border-radius: var(--radius);
    width: 100%;
    min-height: 48px;
    height: 100%;
    padding: 0;
    overflow: hidden;
  }
  input::-webkit-color-swatch-wrapper {
    padding: 0;
  }
  input::-webkit-color-swatch {
    border: 0;
  }
  input::-moz-color-swatch {
    border: 0;
  }
  .lab-input {
    font-size: 1rem;
    min-width: 0;
    border-color: var(--control-border);
  }
  .lab-input[aria-invalid='true'] {
    border-color: var(--amber);
  }
  .lab-input:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .convert,
  details {
    border-top: 1px solid var(--border);
    margin-top: 1.25rem;
    padding-top: 1rem;
  }
  .segmented {
    flex-wrap: wrap;
  }
  .segmented button {
    padding-inline: 0.7rem;
  }
  .formats {
    gap: 0.45rem;
  }
  code {
    user-select: all;
    font-size: 0.88rem;
  }
  .reading {
    display: flex;
    flex-direction: column;
  }
  .ticket {
    flex: 1;
    border-radius: inherit;
    position: relative;
    padding: var(--pad) var(--pad) 23%;
    border-bottom-right-radius: 0;
    border-bottom-left-radius: 0;
  }
  .issue {
    font: 550 0.78rem var(--font-mono);
    letter-spacing: 0.14em;
  }
  .ticket strong {
    display: block;
    font-size: clamp(1.45rem, 3.2vw, 2.15rem);
    font-weight: 750;
    margin-block: 0.75rem 0.35rem;
    letter-spacing: -0.025em;
  }
  .ticket p {
    line-height: 1.75;
  }
  .ticket svg {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
  }
  output {
    display: block;
    font-size: clamp(1.75rem, 4vw, 2.55rem);
    font-weight: 650;
    letter-spacing: -0.045em;
    font-variant-numeric: tabular-nums;
  }
  .report button {
    flex-wrap: wrap;
    padding-block: 0.55rem;
  }
  .suggestion {
    width: 1rem;
    height: 1rem;
    border: 1px solid var(--control-border);
    border-radius: 50%;
  }
  ul,
  ol {
    display: grid;
    gap: 0.5rem 1rem;
    margin-block: 1rem;
  }
  ul {
    grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
  }
  ul li {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.3rem;
    font-weight: 550;
    font-size: 0.88rem;
    color: var(--amber);
  }
  ul li.pass {
    color: var(--primary);
  }
  small {
    color: var(--muted-foreground);
    font-size: 0.8rem;
    margin-left: auto;
  }
  .palette {
    margin-top: 1rem;
  }
  .palette h2 {
    margin-bottom: 0.3rem;
  }
  ol {
    grid-template-columns: repeat(9, minmax(0, 1fr));
    gap: 0.35rem;
    text-align: center;
    color: var(--muted-foreground);
    font: 0.78rem/1.6 var(--font-mono);
  }
  ol code {
    display: block;
    color: var(--foreground);
    font-size: 0.81rem;
  }
  .chip {
    display: block;
    height: 4.5rem;
    margin-bottom: 0.55rem;
    border: 1px solid var(--border);
    border-radius: 0.55rem;
  }
  details {
    padding-top: 0.75rem;
  }
  summary {
    font-size: 0.9rem;
    font-weight: 550;
    padding-block: 0.65rem;
    min-height: 44px;
  }
  pre {
    white-space: pre-wrap;
    font-size: 0.88rem;
  }
  @media (max-width: 50rem) {
    ol {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      row-gap: 0.85rem;
    }
    .chip {
      height: 3.5rem;
    }
  }
  @media (max-width: 18rem) {
    ol {
      grid-template-columns: minmax(0, 1fr);
    }
    .field {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
