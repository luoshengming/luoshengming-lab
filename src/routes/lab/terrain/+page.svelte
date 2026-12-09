<script lang="ts">
  import { snapshot } from "$app/navigation";
  import { RotateCcw } from "@lucide/svelte";
  import { projects } from "#lib/catalog.ts";
  import ProjectHeading from "#lib/components/ProjectHeading.svelte";
  import TerrainView from "#lib/components/TerrainView.svelte";
  import RangeField from "#lib/components/RangeField.svelte";
  import { defaultTerrain } from "#lib/terrain.ts";
  let settings = $state({ ...defaultTerrain });
  snapshot({
    capture: () => ({ ...settings }),
    restore: (value) => {
      settings = value;
    },
  });
</script>

<section class="site-frame detail-page">
  <ProjectHeading project={projects.terrain} />
  <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
    <figure
      class="plot-stage overflow-hidden rounded-2xl border border-border p-3 sm:p-6"
    >
      <TerrainView {settings} />
      <figcaption class="plot-caption">
        线框网格 · {settings.density} × {settings.density}
      </figcaption>
    </figure>
    <section class="lab-panel p-5 client-controls">
      <h2 class="font-semibold">地形参数</h2>
      <RangeField label="高度" min={0} max={90} bind:value={settings.height} />
      <RangeField
        label="网格密度"
        min={12}
        max={64}
        bind:value={settings.density}
      />
      <RangeField
        label="视角"
        min={-180}
        max={180}
        unit="°"
        bind:value={settings.rotation}
      />
      <button
        type="button"
        class="lab-button mt-6"
        onclick={() => (settings = { ...defaultTerrain })}
      >
        <RotateCcw size={14} aria-hidden="true" /> 恢复默认
      </button>
    </section>
  </div>
</section>
