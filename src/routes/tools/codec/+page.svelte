<script lang="ts">
  import { useDraft } from '#lib/tool-drafts.ts';
  import { onMount } from 'svelte';
  import { ArrowLeftRight, ArrowDown, ArrowUp, RotateCcw } from '@lucide/svelte';
  import { projects } from '#lib/catalog.ts';
  import { byteSample, codecs, transformText, type Codec, type Direction } from '#lib/codec.ts';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import CopyButton from '#lib/components/CopyButton.svelte';

  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const maxInput = 500_000;
  const sample = '你好，Luo Lab 🌠';
  const encoder = new TextEncoder();
  const { saved, capture } = useDraft('codec');
  let input = $state(saved?.input ?? sample);
  let format = $state<Codec>(saved?.format ?? 'base64');
  let direction = $state<Direction>(saved?.direction ?? 'encode');
  capture(() => ({ input, format, direction }));
  const active = $derived(codecs.find((item) => item.id === format) ?? codecs[0]);
  const result = $derived.by(() => {
    if (!input) return { text: '', error: '' };
    if (input.length > maxInput) return { text: '', error: '请将输入控制在 50 万个字符以内。' };
    try {
      return { text: transformText(input, format, direction), error: '' };
    } catch (e) {
      return { text: '', error: e instanceof Error ? e.message : '请检查输入。' };
    }
  });
  const source = $derived(direction === 'encode' ? input : result.text);
  const sampleBytes = $derived(byteSample(source, 20));
  const oversized = $derived(result.text.length > maxInput);
  const canSwap = $derived(!result.error && !!input && !!result.text && !oversized);
  function swap() {
    if (!canSwap) return;
    input = result.text;
    direction = direction === 'encode' ? 'decode' : 'encode';
  }
  function loadSample() {
    input = direction === 'encode' ? sample : transformText(sample, format, 'encode');
  }
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.codec} />
  <div class="tool-block">
    <div class="tool-row client-controls">
      <div class="tool-choices" role="group" aria-label="编码格式">
        {#each codecs as item}
          <button
            type="button"
            aria-pressed={format === item.id}
            onclick={() => (format = item.id)}
          >
            {item.name}
          </button>
        {/each}
      </div>
      <div class="segmented" role="group" aria-label="转换方向">
        <button
          type="button"
          aria-pressed={direction === 'encode'}
          onclick={() => (direction = 'encode')}
        >
          <ArrowUp aria-hidden="true" size={15} />编码
        </button>
        <button
          type="button"
          aria-pressed={direction === 'decode'}
          onclick={() => (direction = 'decode')}
        >
          <ArrowDown aria-hidden="true" size={15} />解码
        </button>
      </div>
    </div>
    <p class="tool-hint guide">{active.hint}</p>
    <div class="pair">
      <div>
        <div class="tool-row">
          <label for="codec-in" class="tool-label">输入</label>
          <div class="links client-controls">
            <button type="button" class="text-link" onclick={loadSample}>
              <RotateCcw size={14} aria-hidden="true" />填入示例
            </button>
            <button type="button" class="text-link" onclick={() => (input = '')}>清空</button>
          </div>
        </div>
        <textarea
          id="codec-in"
          readonly={!ready}
          class="tool-field"
          spellcheck="false"
          autocomplete="off"
          bind:value={input}
          placeholder="输入需要转换的文本"></textarea>
        <p class="tool-hint">{encoder.encode(input).length} 字节</p>
      </div>
      <div>
        <div class="tool-row">
          <label for="codec-out" class="tool-label">输出</label>
          <CopyButton text={result.text} label="复制结果" />
        </div>
        <textarea
          id="codec-out"
          class="tool-field"
          readonly
          value={result.text}
          placeholder={result.error ? '请检查输入' : '转换结果'}></textarea>
        {#if result.error}<p class="error" role="alert">{result.error}</p>
        {:else}<p class="tool-hint" role="status">{encoder.encode(result.text).length} 字节</p>{/if}
      </div>
    </div>
    <button class="lab-button client-controls" type="button" disabled={!canSwap} onclick={swap}>
      <ArrowLeftRight size={16} aria-hidden="true" />交换并反向转换
    </button>
    {#if oversized}
      <p role="status" class="tool-hint mt-2">结果超出输入长度限制，无法交换。可直接复制结果。</p>
    {/if}
  </div>
  {#if source && !result.error}
    <section class="tool-block bytes">
      <div class="tool-row">
        <h2>UTF-8 字节</h2>
        <p class="tool-hint">按 Unicode 码点展示，最多 20 个</p>
      </div>
      <ol>
        {#each sampleBytes as part}
          <li>
            <span>
              {part.char === ' '
                ? '␣'
                : part.char === '\n'
                  ? '↵'
                  : part.char === '\t'
                    ? '⇥'
                    : part.char}
            </span><code>{part.bytes}</code>
          </li>
        {/each}
      </ol>
    </section>
  {/if}
</section>

<style>
  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
    margin-bottom: 1.25rem;
  }
  .guide {
    margin: 1rem 0 1.15rem;
  }
  .segmented button,
  .text-link,
  .links {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }
  .links {
    gap: 0.8rem;
    flex-wrap: wrap;
  }
  textarea {
    resize: vertical;
    min-height: 13rem;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  textarea[readonly] {
    color: var(--primary);
  }
  .error {
    color: var(--foreground);
    line-height: 1.6;
  }
  .bytes {
    margin-top: 1.25rem;
  }
  ol {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 1rem;
  }
  li {
    background: var(--selected);
    border-radius: var(--radius);
    padding: 0.7rem;
    display: grid;
    place-items: center;
    min-width: 3rem;
    gap: 0.4rem;
  }
  li span {
    font-weight: 600;
    font-size: 1.25rem;
  }
  code {
    font: 0.8125rem/1.5 var(--font-mono);
    color: var(--primary);
  }
  @media (max-width: 48rem) {
    .pair {
      grid-template-columns: minmax(0, 1fr);
    }
    textarea {
      min-height: 8rem;
    }
    .segmented {
      flex-wrap: wrap;
    }
  }
</style>
