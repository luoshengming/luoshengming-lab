<script lang="ts">
  import { Search, X } from '@lucide/svelte';
  import CompassRose from './CompassRose.svelte';
  let { mounted, query = $bindable() }: { mounted: boolean; query: string } = $props();
  let searchInput = $state<HTMLInputElement>();
</script>

<div class="directory">
  <div class="rose"><CompassRose /></div>
  <div class="directory-content">
    <h1>资源导航</h1>
    <p>从设计规范到浏览器兼容性，找到下一步要用的资料。</p>
    {#if mounted}<div class="local-search" role="search" aria-label="筛选资源">
        <Search size={18} aria-hidden="true" /><input
          bind:this={searchInput}
          type="search"
          bind:value={query}
          placeholder="搜名称、用途或域名"
          aria-label="在资源库中搜索"
        />{#if query}<button
            type="button"
            aria-label="清空资源搜索"
            onclick={() => {
              query = '';
              searchInput?.focus();
            }}
          >
            <X size={16} />
          </button>{/if}
      </div>{/if}
  </div>
</div>

<style>
  .directory {
    isolation: isolate;
    position: relative;
    border: 1px solid var(--border);
    border-radius: 1.8rem;
    overflow: hidden;
    background:
      radial-gradient(
        ellipse 40% 110% at 80% 80%,
        color-mix(in srgb, var(--primary) 20%, transparent),
        transparent
      ),
      radial-gradient(
        ellipse 45% 130% at 94% 6%,
        color-mix(in srgb, var(--accent) 28%, transparent),
        transparent
      ),
      linear-gradient(120deg, var(--card), var(--selected));
  }
  .directory::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(var(--grid) 1px, transparent 1.3px);
    background-size: 14px 14px;
    mask-image: linear-gradient(90deg, transparent 25%, black);
    z-index: -1;
  }
  .rose {
    position: absolute;
    z-index: -1;
    width: clamp(17rem, 28vw, 21rem);
    top: 50%;
    right: 6%;
    translate: 0 -50%;
  }
  .directory-content {
    width: 64%;
    padding: clamp(1.5rem, 3vw, 2.35rem) clamp(1.5rem, 4vw, 3rem);
  }
  h1 {
    font-size: clamp(2.1rem, 4.2vw, 3.05rem);
    line-height: 1.18;
    font-weight: 700;
    letter-spacing: -0.04em;
  }
  .directory-content p {
    color: var(--muted-foreground);
    text-wrap: pretty;
    line-height: 1.65;
    margin-top: 0.6rem;
  }
  .directory .local-search {
    width: min(100%, 29rem);
    margin-top: 1.2rem;
    min-height: 3.15rem;
    border-radius: 1rem;
    box-shadow: var(--card-shadow);
    border-color: color-mix(in srgb, var(--control-border) 70%, var(--border));
    padding-right: 0.3rem;
  }
  .directory input {
    font-size: 1rem;
  }
  @media (max-width: 900px) {
    .rose {
      right: 2%;
    }
  }
  @media (max-width: 43.75rem) {
    .rose {
      width: 8rem;
      right: -0.45rem;
      top: -0.7rem;
      translate: 0;
    }
    .directory {
      border-radius: 1.3rem;
    }
    .directory-content {
      padding: 1.35rem 1.15rem 1.15rem;
      width: 100%;
    }
    .directory-content h1 {
      font-size: min(2rem, 8vw);
      margin: 1rem 0 1.75rem;
    }
    .directory-content p {
      display: none;
    }
    .directory .local-search {
      margin: 0;
      min-height: 46px;
    }
  }
  @media (max-width: 24rem) {
    .rose {
      width: 6.75rem;
      right: -0.4rem;
      top: -0.55rem;
    }
    .directory-content h1 {
      margin: 0.65rem 0 1.5rem;
    }
  }
  @media (max-width: 20rem) {
    .directory-content h1 {
      font-size: 7.5vw;
    }
    .rose {
      width: min(38vw, 6.5rem);
      right: -0.4rem;
      top: -0.35rem;
    }
  }
</style>
