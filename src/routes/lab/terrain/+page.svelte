<script lang="ts">
  import { snapshot } from '$app/navigation';
  import { toast } from 'svelte-sonner';
  import { downloadFile } from '#lib/download.ts';
  import { Download, RotateCcw } from '@lucide/svelte';
  import { projects } from '#lib/catalog.ts';
  import ProjectHeading from '#lib/components/ProjectHeading.svelte';
  import TerrainView from '#lib/components/TerrainView.svelte';
  import RangeField from '#lib/components/RangeField.svelte';
  import { defaultTerrain, terrains, terrainObj } from '#lib/terrain.ts';
  const shapes = Object.keys(terrains) as (keyof typeof terrains)[];
  let settings = $state({ ...defaultTerrain });
  snapshot({
    capture: () => ({ ...settings }),
    restore: (value) => {
      settings = value;
    },
  });
  function rotate(angle: number) {
    settings.rotation = ((((angle + 180) % 360) + 360) % 360) - 180;
  }

  function exportMesh() {
    try {
      downloadFile(
        new Blob([terrainObj(settings)], { type: 'text/plain;charset=utf-8' }),
        `luo-${settings.shape}.obj`,
      );
    } catch {
      toast.error('生成模型失败，请重试');
    }
  }
</script>

<section class="site-frame detail-page tool-page">
  <ProjectHeading project={projects.terrain} />
  <div class="terrain-studio">
    <figure class="plot-stage overflow-hidden rounded-2xl border border-border p-3 sm:p-6">
      <TerrainView {settings} {rotate} />
      <figcaption class="tool-hint tool-row">
        <span id="terrain-help">横向拖动或按左右键旋转，回车摆正。</span>
        <span>{settings.density} × {settings.density} 网格</span>
      </figcaption>
    </figure>
    <section class="tool-block client-controls">
      <div class="tool-row">
        <h2>地形参数</h2>
        <button class="text-link" type="button" onclick={() => (settings = { ...defaultTerrain })}>
          <RotateCcw size={14} aria-hidden="true" />恢复默认
        </button>
      </div>
      <fieldset>
        <legend class="sr-only">地形样式</legend>
        <div class="segmented">
          {#each shapes as shape}
            <label>
              <input type="radio" name="shape" value={shape} bind:group={settings.shape} />
              <span>{terrains[shape]}</span>
            </label>
          {/each}
        </div>
      </fieldset>
      <RangeField label="高度" min={0} max={90} bind:value={settings.height} />
      <RangeField label="网格密度" min={12} max={64} bind:value={settings.density} />
      <RangeField label="视角" min={-180} max={180} unit="°" bind:value={settings.rotation} />
      <button type="button" class="lab-button-primary mt-4 w-full" onclick={exportMesh}>
        <Download size={16} aria-hidden="true" /> 导出 OBJ
      </button>
      <p class="tool-hint model-note">
        Y 轴向上 · {(settings.density + 1) ** 2} 个顶点 · {settings.density ** 2 * 2} 个三角面。视角只影响预览。
      </p>
    </section>
  </div>
</section>

<style>
  .terrain-studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(19rem, 21rem);
    align-items: start;
    gap: clamp(1rem, 2.5vw, 2rem);
  }
  figure {
    min-width: 0;
  }
  figcaption {
    margin-top: 1rem;
  }
  .tool-row button {
    gap: 0.35rem;
  }
  .segmented {
    width: 100%;
    margin-top: 1rem;
    flex-wrap: wrap;
  }
  label {
    position: relative;
    flex: 1 1 auto;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
  }
  label span {
    display: grid;
    place-items: center;
    min-height: 44px;
    font-size: 0.9rem;
    color: var(--muted-foreground);
    border-radius: var(--radius-md);
    padding-inline: 0.4rem;
  }
  input:checked + span {
    background: var(--card);
    font-weight: 640;
    color: var(--foreground);
    box-shadow: var(--card-shadow);
  }
  input:focus-visible + span {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }
  .model-note {
    margin-top: 0.85rem;
  }
  @media (forced-colors: active) {
    input:checked + span {
      text-decoration: underline;
    }
  }
  @media (max-width: 54rem) {
    .terrain-studio {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
