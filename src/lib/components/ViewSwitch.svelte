<script lang="ts">
  import { Grid2x2, List } from '@lucide/svelte';

  let { compact = $bindable(), label }: { compact: boolean; label: string } = $props();
</script>

<div class="view-switch" role="group" aria-label={label}>
  <button
    type="button"
    title="网格视图"
    aria-label="网格视图"
    aria-pressed={!compact}
    onclick={() => (compact = false)}
  >
    <Grid2x2 size={15} />
  </button>
  <button
    type="button"
    title="列表视图"
    aria-label="列表视图"
    aria-pressed={compact}
    onclick={() => (compact = true)}
  >
    <List size={17} />
  </button>
</div>

<style>
  .view-switch {
    display: flex;
    align-items: center;
    background: var(--card);
  }
  button {
    cursor: pointer;
  }
  .view-switch button:hover {
    color: var(--foreground);
  }
  .view-switch {
    border: 1px solid var(--border);
    border-radius: 0.7rem;
    padding: 2px;
    gap: 1px;
  }
  .view-switch button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 0.55rem;
    color: var(--muted-foreground);
  }
  .view-switch button[aria-pressed='true'] {
    color: var(--foreground);
    background: var(--muted);
  }
</style>
