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

<label class="mt-4 block">
  <span
    class="flex items-center justify-between text-sm font-medium text-foreground"
  >
    {label}
    <span aria-hidden="true" class="tabular-nums text-muted-foreground">
      {value}{unit}
    </span>
  </span>
  <input
    class="mt-1 h-11 w-full accent-[var(--primary)]"
    type="range"
    aria-label={label}
    aria-valuetext={`${value}${unit}`}
    {min}
    {max}
    bind:value
  />
</label>
