<script lang="ts">
  import { useDraft } from '#lib/tool-drafts.ts';
  import { Clock3, RotateCcw, Sun, Moon } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { projects } from '#lib/catalog.ts';
  import CopyButton from '#lib/components/CopyButton.svelte';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import { parseInstant, secondsText, zoneReading, type TimeUnit } from '#lib/time-tool.ts';

  const choices = [
    { key: 'auto', name: '自动识别' },
    { key: 'seconds', name: '秒' },
    { key: 'milliseconds', name: '毫秒' },
  ] as const;
  const cities = [
    ['上海', 'Asia/Shanghai'],
    ['伦敦', 'Europe/London'],
    ['纽约', 'America/New_York'],
    ['洛杉矶', 'America/Los_Angeles'],
  ];
  let ready = $state(false);
  const { saved, capture } = useDraft('time');
  let input = $state(saved?.input ?? '2026-01-01T00:00:00Z');
  let unit = $state<TimeUnit>(saved?.unit ?? 'auto');
  let offset = $state(saved?.offset ?? 0);
  capture(() => ({ input, unit, offset }));
  let local = $state('UTC');
  const zones = $derived([
    ['本地', local],
    ['UTC', 'UTC'],
    ...cities.filter(([, zone]) => zone !== local),
  ]);
  function now() {
    unit = 'auto';
    input = String(Date.now());
    offset = 0;
  }
  onMount(() => {
    local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!saved) now();
    ready = true;
  });
  const result = $derived.by(() => {
    try {
      const value = parseInstant(input, unit) + offset * 3600000;
      if (!Number.isFinite(new Date(value).getTime()))
        throw new Error('超出时间范围，请重置偏移。');
      return {
        value,
        rows: [
          ['Unix 秒', secondsText(value)],
          ['Unix 毫秒', String(value)],
          ['ISO 8601', new Date(value).toISOString()],
        ],
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : '请检查输入。' };
    }
  });
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.time} />
  <div class="time-grid">
    <section class="tool-block">
      <div class="tool-row">
        <label class="tool-label" for="instant">时间戳或日期</label>
        <button type="button" class="text-link client-controls" onclick={now}>
          <Clock3 size={16} aria-hidden="true" />填入此刻
        </button>
      </div>
      <input
        class="tool-field"
        id="instant"
        readonly={!ready}
        bind:value={input}
        oninput={() => (offset = 0)}
        spellcheck="false"
        autocomplete="off"
        placeholder="时间戳或带时区的 ISO 日期"
      />
      <div class="tool-choices client-controls" role="group" aria-label="输入单位">
        {#each choices as item}
          <button
            type="button"
            aria-pressed={item.key === unit}
            onclick={() => {
              unit = item.key;
              offset = 0;
            }}
          >
            {item.name}
          </button>
        {/each}
      </div>
      <p class="tool-hint guide">
        自动模式下，12 位及以上整数按毫秒处理。较早的时间戳可以手动指定单位。
      </p>
      {#if result.error}
        <p class="error" role="alert">{result.error}</p>
      {:else if result.rows}
        <dl>
          {#each result.rows as [name, value]}
            <div class="output">
              <dt>{name}</dt>
              <dd><code>{value}</code><CopyButton text={value} label={'复制' + name} /></dd>
            </div>
          {/each}
        </dl>
      {/if}
      <div class="offset client-controls">
        <div class="tool-row">
          <label for="shift">推移时间　{offset > 0 ? '+' : ''}{offset} 小时</label>
          <button class="text-link" type="button" onclick={() => (offset = 0)}>
            <RotateCcw size={14} aria-hidden="true" />归零
          </button>
        </div>
        <input
          id="shift"
          type="range"
          min="-12"
          max="12"
          bind:value={offset}
          aria-label="推移小时"
          aria-valuetext={offset + ' 小时'}
        />
      </div>
    </section>
    <section class="tool-block clock-face" aria-labelledby="world">
      <div class="tool-row">
        <h2 id="world">同一时刻</h2>
        <span class="tool-hint">24 小时制</span>
      </div>
      {#if result.value !== undefined}
        <div class="scale" aria-hidden="true">
          <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
        </div>
        {#each zones as [city, zone] (city)}
          {@const reading = zoneReading(result.value, zone)}
          {@const daytime = reading.minutes >= 360 && reading.minutes < 1080}
          <div class="city">
            <div class="tool-row">
              <h3>
                {#if daytime}<Sun size={17} aria-hidden="true" />{:else}<Moon
                    size={16}
                    aria-hidden="true"
                  />{/if}{city}
              </h3>
              <strong>{reading.time}</strong>
            </div>
            <div class="tool-row tool-hint">
              <span>{reading.offset}</span><span>{reading.date}</span>
            </div>
            <div class="track" aria-hidden="true">
              <i style:left={reading.minutes / 14.4 + '%'}></i>
            </div>
          </div>
        {/each}
        <p class="tool-hint">浅色区标出当地 06:00 至 18:00，圆点是所选时刻。</p>
      {:else}
        <p class="tool-hint guide">输入有效时间后，城市时钟将同步更新。</p>
      {/if}
    </section>
  </div>
</section>

<style>
  .time-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 1.25rem;
    align-items: start;
  }
  .guide {
    margin: 1rem 0 1.25rem;
  }
  .text-link,
  h3 {
    gap: 0.4rem;
    display: inline-flex;
    align-items: center;
  }
  .output,
  .offset {
    border-top: 1px solid var(--border);
    padding-block: 0.9rem;
  }
  dt {
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }
  dd {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-top: 0.25rem;
  }
  code {
    font: 550 1rem/1.55 var(--font-mono);
    min-width: 0;
  }
  .error {
    padding: 1rem;
    border-radius: var(--radius);
    background: var(--muted);
    color: var(--foreground);
    margin-bottom: 1rem;
  }
  .offset {
    font-size: 0.9rem;
    padding-bottom: 0;
    font-variant-numeric: tabular-nums;
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--primary);
    min-height: 44px;
    vertical-align: middle;
  }
  .clock-face {
    font-variant-numeric: tabular-nums;
  }
  .scale {
    display: flex;
    justify-content: space-between;
    font: 0.75rem var(--font-mono);
    color: var(--muted-foreground);
    margin: 1.25rem 0 0.5rem;
  }
  .city {
    display: grid;
    gap: 0.3rem;
    margin-bottom: 1.25rem;
  }
  h3 {
    font-size: 1rem;
    font-weight: 600;
  }
  .city :global(svg) {
    color: var(--primary);
  }
  strong {
    font: 550 1.35rem/1.35 var(--font-mono);
  }
  .track {
    height: 0.5rem;
    border-radius: 99px;
    background: linear-gradient(
      to right,
      var(--control-border),
      var(--control-border) 25%,
      var(--muted) 25%,
      var(--muted) 75%,
      var(--control-border) 75%
    );
    position: relative;
    margin-block: 0.35rem;
  }
  .track i {
    position: absolute;
    top: 50%;
    translate: -50% -50%;
    width: 0.95rem;
    height: 0.95rem;
    border-radius: 50%;
    background: var(--primary);
    box-shadow: 0 0 0 2px var(--card);
  }
  @media (max-width: 53rem) {
    .time-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
