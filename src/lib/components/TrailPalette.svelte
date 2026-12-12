<script lang="ts">
  import { palettes, type TrailSettings } from '#lib/trails.ts';
  let {
    selected = $bindable(),
    compact = false,
  }: { selected: TrailSettings['palette']; compact?: boolean } = $props();
  const options = Object.keys(palettes) as TrailSettings['palette'][];
</script>

<fieldset class="palette" class:compact>
  <legend class="sr-only">壁纸配色</legend>
  {#each options as key (key)}
    {@const option = palettes[key]}
    <label title={option.name}>
      <input
        type="radio"
        name="palette"
        value={key}
        bind:group={selected}
        aria-label={option.name}
      />
      <span
        class="swatch"
        style:background={`linear-gradient(135deg, ${option.colors.slice(1).join(',')})`}
      ></span>
      {#if !compact}<span>{option.name}</span>{/if}
    </label>
  {/each}
</fieldset>

<style>
  .palette {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.45rem;
    min-width: 0;
  }
  label {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    gap: 0.6rem;
    font-size: 0.8125rem;
    line-height: 1.35;
    color: var(--muted-foreground);
    padding-block: 0.4rem;
  }
  label:has(:checked) {
    color: var(--primary);
    font-weight: 650;
  }
  .swatch {
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px var(--border);
  }
  .compact {
    justify-content: flex-start;
    gap: 0;
  }
  .compact .swatch {
    width: 1.55rem;
    height: 1.55rem;
    box-shadow: none;
  }
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  input:checked + .swatch {
    outline: 2px solid var(--primary);
    outline-offset: 3px;
  }
  .compact input:checked + .swatch {
    outline-color: var(--experiment-ink);
  }
  label:has(:focus-visible) {
    outline: 2px solid currentColor;
    outline-offset: 2px;
    border-radius: var(--radius);
  }
  .compact label {
    color: var(--experiment-ink);
  }
  @media (forced-colors: active) {
    .swatch {
      border: 1px solid ButtonText;
    }
    input:checked + .swatch {
      outline-color: Highlight;
    }
  }
</style>
