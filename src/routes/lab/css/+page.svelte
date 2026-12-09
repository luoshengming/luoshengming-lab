<script lang="ts">
  import { Copy, RotateCcw, Shuffle } from "@lucide/svelte";
  import { snapshot } from "$app/navigation";
  import { toast } from "svelte-sonner";
  import ProjectHeading from "#lib/components/ProjectHeading.svelte";
  import { projects } from "#lib/catalog.ts";
  import RangeField from "#lib/components/RangeField.svelte";
  import "#lib/gradient.css";
  import gradientRules from "#lib/gradient.css?raw";

  const colors = [
    { key: "start", label: "起始颜色" },
    { key: "end", label: "结束颜色" },
  ] as const;
  const initial = { angle: 135, start: "#4649ad", end: "#efa3b8", blur: 40 };
  const palette = [
    "#4649ad",
    "#efa3b8",
    "#177c91",
    "#fdbe72",
    "#9c62b5",
    "#46917d",
    "#72bde5",
  ];
  let settings = $state({ ...initial });
  let output: HTMLElement;
  const css = $derived(`.surface {
  --gradient-angle: ${settings.angle}deg;
  --gradient-start: ${settings.start};
  --gradient-end: ${settings.end};
  --gradient-blur: ${settings.blur}px;
}

${gradientRules.trim()}`);
  snapshot({
    capture: () => ({ ...settings }),
    restore: (value) => {
      settings = value;
    },
  });
  function randomize() {
    const start = Math.floor(Math.random() * palette.length);
    const end =
      (start + 1 + Math.floor(Math.random() * (palette.length - 1))) %
      palette.length;
    settings = {
      start: palette[start],
      end: palette[end],
      angle: Math.floor(Math.random() * 361),
      blur: Math.floor(Math.random() * 91),
    };
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      toast.success("已复制 CSS");
    } catch {
      output.focus();
      window.getSelection()?.selectAllChildren(output);
      toast.info("已选中代码，请使用系统复制命令");
    }
  }
</script>

<section class="site-frame detail-page">
  <ProjectHeading project={projects.gradient} />
  <div class="studio">
    <figure class="preview lab-panel">
      <div
        class="surface gradient-surface"
        role="img"
        aria-label={`由 ${settings.start} 到 ${settings.end} 的渐变，角度 ${settings.angle} 度`}
        style:--gradient-angle={settings.angle + "deg"}
        style:--gradient-start={settings.start}
        style:--gradient-end={settings.end}
        style:--gradient-blur={settings.blur + "px"}
      ></div>
      <figcaption>
        <span>渐变预览</span><span>{settings.angle}° · {settings.blur} px</span>
      </figcaption>
    </figure>
    <section class="lab-panel settings client-controls">
      <h2>调整渐变</h2>
      <div class="colors">
        {#each colors as field}
          <label class="color-field">
            {field.label}
            <span>
              <i aria-hidden="true" style:background={settings[field.key]}
              ></i><code>{settings[field.key]}</code><input
                type="color"
                aria-label={field.label}
                bind:value={settings[field.key]}
              />
            </span>
          </label>
        {/each}
      </div>
      <RangeField
        label="渐变角度"
        bind:value={settings.angle}
        min={0}
        max={360}
        unit="°"
      />
      <RangeField
        label="光斑模糊"
        bind:value={settings.blur}
        min={0}
        max={90}
        unit="px"
      />
      <div class="buttons">
        <button type="button" class="lab-button" onclick={randomize}>
          <Shuffle size={16} aria-hidden="true" />随机配色
        </button>
        <button
          type="button"
          class="lab-button"
          onclick={() => (settings = { ...initial })}
        >
          <RotateCcw size={16} aria-hidden="true" />重置
        </button>
      </div>
    </section>
  </div>
  <section class="lab-panel output">
    <div class="pane-head">
      <div>
        <h2>生成的 CSS</h2>
        <p>把 <code>surface</code> 类加到元素上，即可使用这段渐变。</p>
      </div>
      <button
        type="button"
        class="lab-button-primary client-controls"
        onclick={copy}
      >
        <Copy size={16} aria-hidden="true" />复制 CSS
      </button>
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre
      class="code-output"
      bind:this={output}
      role="region"
      tabindex="0"
      aria-label="生成的 CSS">{css}</pre>
  </section>
</section>

<style>
  .studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(17rem, 0.48fr);
    gap: 1rem;
    align-items: start;
  }
  .preview {
    min-width: 0;
    overflow: hidden;
  }
  figcaption,
  .pane-head,
  .buttons,
  .color-field span {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }
  figcaption,
  .pane-head {
    justify-content: space-between;
  }
  figcaption {
    padding: 0.8rem 1.1rem;
    font-size: 0.88rem;
    color: var(--muted-foreground);
    font-variant-numeric: tabular-nums;
  }
  figcaption span:first-child {
    color: var(--foreground);
    font-weight: 580;
  }
  .settings,
  .output {
    padding: clamp(1rem, 2.4vw, 1.5rem);
  }
  h2 {
    font-size: 1.18rem;
    font-weight: 640;
    letter-spacing: -0.025em;
  }
  .colors {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.4rem), 1fr));
    gap: 0.65rem;
    margin-top: 1.2rem;
  }
  .color-field {
    font-size: 0.85rem;
    color: var(--muted-foreground);
  }
  .color-field span {
    position: relative;
    height: 44px;
    margin-top: 0.35rem;
    gap: 0.3rem;
    padding: 0 0.5rem 0 0.3rem;
    border: 1px solid var(--border);
    border-radius: 0.7rem;
    background: var(--background);
    color: var(--foreground);
  }
  .color-field i {
    width: 1.65rem;
    height: 1.65rem;
    flex: none;
    border-radius: 0.45rem;
  }
  .color-field input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .color-field span:focus-within {
    outline: 2px solid var(--ring);
  }
  code {
    font-size: 0.8rem;
  }
  .buttons {
    flex-wrap: wrap;
    margin-top: 1.15rem;
  }
  .output {
    margin-top: 1rem;
  }
  .pane-head {
    flex-wrap: wrap;
    margin-bottom: 1rem;
  }
  .pane-head p {
    color: var(--muted-foreground);
    font-size: 0.9rem;
    margin-top: 0.25rem;
  }
  .code-output {
    max-height: 21rem;
    font-size: 0.86rem;
  }
  @media (max-width: 800px) {
    .studio {
      grid-template-columns: 1fr;
    }
  }
</style>
