<script lang="ts">
  import {
    Braces,
    CodeXml,
    Contrast,
    Feather,
    FlaskConical,
    Globe,
    Layers3,
    MonitorSmartphone,
    Palette,
    PenTool,
    Type,
  } from '@lucide/svelte';
  import GitHubIcon from '#lib/components/GitHubIcon.svelte';
  const icons = {
    Layers3,
    PenTool,
    Feather,
    Type,
    CodeXml,
    GitHubIcon,
    MonitorSmartphone,
    Globe,
    Braces,
    Palette,
    FlaskConical,
    Contrast,
  };
  import type { Resource } from '#lib/resources.ts';
  let { resource, large = false }: { resource: Resource; large?: boolean } = $props();
  const Icon = $derived(icons[resource.icon]);
</script>

<span class="app-icon {resource.color}" class:large aria-hidden="true">
  {#if resource.id === 'figma'}
    <span class="figma-mark"><i></i><i></i><i></i><i></i><i></i></span>
  {:else if resource.id === 'mdn'}<b class="mdn-mark">m<span>_</span></b>
  {:else if resource.id === 'fonts'}<b class="font-mark">Aa</b>
  {:else}<Icon class="glyph" />{/if}
</span>

<style>
  .app-icon {
    width: 2.7rem;
    height: 2.7rem;
    border-radius: 27%;
    display: inline-grid;
    place-items: center;
    flex: none;
    color: var(--tile-ink);
    background: var(--tile-fill);
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.055);
  }
  .large {
    width: 3.05rem;
    height: 3.05rem;
  }
  .app-icon :global(.glyph) {
    width: 54%;
    height: 54%;
    stroke-width: 1.75;
  }
  .figma,
  .graphite {
    --tile-fill: linear-gradient(145deg, #353539, #141416);
    --tile-ink: white;
  }
  .blue {
    --tile-fill: #111c2c;
    --tile-ink: white;
  }
  .coral {
    --tile-fill: linear-gradient(145deg, #fa8d80, #df4b49);
    --tile-ink: white;
  }
  .indigo {
    --tile-fill: linear-gradient(145deg, #faf7ff, #eae4fb);
    --tile-ink: #563099;
  }
  .violet {
    --tile-fill: linear-gradient(145deg, #9b87f8, #7153c6);
    --tile-ink: white;
  }
  .amber {
    --tile-fill: #fbebbc;
    --tile-ink: #744900;
  }
  .sky {
    --tile-fill: #d5edff;
    --tile-ink: #0066b0;
  }
  .orange {
    --tile-fill: linear-gradient(145deg, #ff8757, #f14f22);
    --tile-ink: white;
  }
  .rose {
    --tile-fill: #fbe0ec;
    --tile-ink: #aa3474;
  }
  .teal {
    --tile-fill: #d8f3f3;
    --tile-ink: #006c71;
  }
  .mint {
    --tile-fill: #d6f2e6;
    --tile-ink: #146849;
  }
  .mdn-mark {
    font:
      italic 700 1.6rem Georgia,
      serif;
    letter-spacing: -0.16em;
    transform: translateX(-0.08em);
  }
  .mdn-mark span {
    color: #87c6ff;
  }
  .font-mark {
    font:
      600 1.25rem Georgia,
      serif;
    letter-spacing: -0.08em;
  }
  .figma-mark {
    display: grid;
    grid-template-columns: repeat(2, 0.44rem);
    grid-template-rows: repeat(3, 0.44rem);
  }
  .figma-mark i:nth-child(1) {
    background: #f46551;
    border-radius: 100% 0 0 100%;
  }
  .figma-mark i:nth-child(2) {
    background: #ff9f99;
    border-radius: 0 100% 100% 0;
  }
  .figma-mark i:nth-child(3) {
    background: #ac7bff;
    border-radius: 100% 0 0 100%;
  }
  .figma-mark i:nth-child(4) {
    background: #57bfff;
    border-radius: 100%;
  }
  .figma-mark i:nth-child(5) {
    background: #52d9a3;
    border-radius: 100% 0 100% 100%;
  }
</style>
