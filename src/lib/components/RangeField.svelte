<script lang="ts">
  type Props = {
    label: string;
    value?: number;
    min: number;
    max: number;
    unit?: string;
  };

  let { label, value = $bindable(0), min, max, unit = "" }: Props = $props();
</script>

<label class="mt-5 block">
  <span
    class="flex items-center justify-between font-mono text-[0.62rem] text-muted-foreground"
  >
    {label}
    <span aria-hidden="true">{value}{unit}</span>
  </span>
  <input
    class="mt-2 w-full accent-[var(--primary)]"
    type="range"
    aria-label={label}
    aria-valuetext={`${value}${unit}`}
    {min}
    {max}
    bind:value
  />
</label>
