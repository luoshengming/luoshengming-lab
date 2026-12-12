<script lang="ts">
  const bearings = ['N', 'E', 'S', 'W'];
</script>

<svg viewBox="-180 -180 360 360" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="rim" x2="0.85" y2="1">
      <stop stop-color="#fcfdff" />
      <stop offset=".4" stop-color="#9caff8" />
      <stop offset=".65" stop-color="#eeeaff" />
      <stop offset="1" stop-color="#7b6ed6" />
    </linearGradient>
    <radialGradient id="lens" cx=".24" cy=".1" r="1">
      <stop stop-color="#a1ccff" />
      <stop offset=".48" stop-color="#5965e5" />
      <stop offset="1" stop-color="#352085" />
    </radialGradient>
    <linearGradient id="glass" x1=".15" y1="0" x2=".75" y2="1">
      <stop stop-color="white" stop-opacity=".6" />
      <stop offset=".6" stop-color="white" stop-opacity="0" />
      <stop offset="1" stop-color="#ad8eff" stop-opacity=".55" />
    </linearGradient>
  </defs>
  <g stroke="currentColor" opacity=".5">
    <circle r="148" stroke-dasharray="1 6" />
    <circle r="170" stroke-opacity=".5" />
    <path d="M-180 0H180M0-180V180" />
  </g>
  <circle r="122" fill="url(#rim)" class="shadow-ring" />
  <circle r="114" fill="url(#lens)" stroke="#7776d1" />
  <circle r="109" stroke="#eeeaff" stroke-opacity=".55" />
  <g stroke="white">
    {#each Array(120) as _, i}
      <path
        d={i % 5 === 0 ? 'M0 -102v10' : 'M0 -102v4'}
        opacity={i % 5 === 0 ? 1 : 0.58}
        transform={'rotate(' + i * 3 + ')'}
        stroke-width={i % 5 === 0 ? 2 : 1}
      />
    {/each}
  </g>
  <circle r="64" stroke="#ffffff" stroke-opacity=".32" />
  <path stroke="#fff" opacity=".35" d="M-61 0H61M0-61V61M-44 -44L44 44M-44 44L44 -44" />
  {#each bearings as bearing, i}
    <text
      fill="white"
      font-size="15"
      font-weight="650"
      text-anchor="middle"
      x={77 * Math.sin((i * Math.PI) / 2)}
      y={5 - 77 * Math.cos((i * Math.PI) / 2)}
    >
      {bearing}
    </text>
  {/each}
  <circle r="113" fill="url(#glass)" />
  <g class="needle">
    <path d="M0 -86L21 0H0Z" fill="#ff5779" />
    <path d="M0 -86L-21 0H0Z" fill="#ffb59c" />
    <path d="M0 86L21 0H0Z" fill="#c4d5ff" />
    <path d="M0 86L-21 0H0Z" fill="#fff" />
    <circle r="10" fill="url(#rim)" stroke="white" />
    <circle r="5" fill="#423990" />
  </g>
</svg>

<style>
  svg {
    width: 100%;
    height: auto;
    color: var(--accent);
    overflow: visible;
  }
  .shadow-ring {
    filter: drop-shadow(0 12px 16px #29189050);
  }
  .needle {
    rotate: 32deg;
    filter: drop-shadow(1px 4px 5px #15104a70);
  }
  @media (prefers-reduced-motion: no-preference) {
    .needle {
      animation: settle 1.2s ease-out;
    }
    @keyframes settle {
      0% {
        rotate: -32deg;
      }
      42% {
        rotate: 50deg;
      }
      70% {
        rotate: 25deg;
      }
      85% {
        rotate: 36deg;
      }
    }
  }
</style>
