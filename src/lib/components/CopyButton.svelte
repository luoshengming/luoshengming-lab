<script lang="ts">
  import { Copy, X } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';

  let {
    text,
    label = '复制',
    disabled = false,
  }: { text: string; label?: string; disabled?: boolean } = $props();
  let dialog: HTMLDialogElement;
  let field: HTMLTextAreaElement;

  async function copy() {
    const contents = text;
    try {
      await navigator.clipboard.writeText(contents);
      toast.success('已复制到剪贴板');
    } catch {
      if (!dialog?.isConnected) return;
      field.value = contents;
      dialog.showModal();
      field.focus();
      field.select();
    }
  }
</script>

<button
  class="lab-button client-controls"
  type="button"
  disabled={disabled || !text}
  onclick={copy}
>
  <Copy size={15} aria-hidden="true" />{label}
</button>
<dialog bind:this={dialog} aria-label="手动复制">
  <div>
    <strong>手动复制</strong><button type="button" aria-label="关闭" onclick={() => dialog.close()}>
      <X size={18} aria-hidden="true" />
    </button>
  </div>
  <p>无法直接写入剪贴板，请使用系统复制命令。</p>
  <textarea readonly bind:this={field} aria-label="待复制内容" spellcheck="false"></textarea>
</dialog>

<style>
  button {
    cursor: pointer;
  }
  dialog {
    margin: auto;
    width: min(29rem, 90vw);
    background: var(--card);
    color: var(--foreground);
    border: 1px solid var(--border);
    border-radius: var(--radius-2xl);
    padding: 1rem 1.25rem 1.25rem;
    box-shadow: var(--floating-shadow);
  }
  dialog::backdrop {
    background: var(--scrim);
  }
  dialog div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  dialog button {
    display: grid;
    place-items: center;
    min-height: 44px;
    min-width: 44px;
  }
  dialog p {
    font-size: 0.9rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }
  textarea {
    display: block;
    width: 100%;
    min-height: 7rem;
    margin-top: 0.75rem;
    font: 1rem/1.5 var(--font-mono);
    background: var(--background);
    border: 1px solid var(--control-border);
    border-radius: var(--radius);
    padding: 0.75rem;
  }
</style>
