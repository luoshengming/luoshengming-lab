<script lang="ts">
  import { ArrowRight, ArrowUpRight, Layers3, Blend } from "@lucide/svelte";
  import { pageHref } from "#lib/links.ts";
  import { projects } from "#lib/catalog.ts";
  import { featuredGuide } from "#lib/resources.ts";
  import layers from "#lib/images/interface.webp";
  import ribbon from "#lib/images/ribbon.webp";
</script>

<div class="features">
  <a
    class="feature guide"
    href={featuredGuide.url}
    target="_blank"
    rel="noreferrer"
  >
    <img src={layers} alt="" width="1200" height="800" fetchpriority="high" />
    <div class="feature-copy">
      <span class="feature-label">
        <Layers3 size={15} aria-hidden="true" />设计精选
      </span>
      <h2>{featuredGuide.title}</h2>
      <p>浏览导航、排版与交互规范。</p>
      <span class="feature-action">
        阅读指南 <ArrowUpRight size={14} aria-hidden="true" />
      </span>
    </div>
  </a>
  <a class="feature experiment" href={pageHref(projects.gradient.route)}>
    <img src={ribbon} alt="" width="1200" height="800" />
    <div class="feature-copy">
      <span class="feature-label">
        <Blend size={15} aria-hidden="true" />交互实验
      </span>
      <h2>{projects.gradient.title}</h2>
      <p>混合色彩，实时预览 CSS。</p>
      <span class="feature-action">
        打开实验 <ArrowRight size={14} aria-hidden="true" />
      </span>
    </div>
  </a>
</div>

<style>
  .features {
    display: grid;
    grid-template-columns: 1.36fr 1fr;
    gap: 1rem;
  }
  .feature {
    isolation: isolate;
    position: relative;
    overflow: hidden;
    min-height: 16.75rem;
    display: flex;
    align-items: center;
    border-radius: 1.45rem;
    text-decoration: none;
  }
  .feature img {
    position: absolute;
    z-index: -2;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s;
  }
  .guide {
    color: #271b45;
    background: #dcd6fc;
  }
  .guide img {
    width: 80%;
    left: auto;
    right: 0;
    object-fit: contain;
    object-position: right center;
    mask-image: linear-gradient(to right, transparent, #000 27%);
  }
  .experiment {
    color: #fff;
    background: #15082a;
  }
  .experiment img {
    object-position: 70% center;
  }
  .experiment::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    background: linear-gradient(
      90deg,
      rgba(12, 6, 29, 0.96),
      rgba(12, 6, 29, 0.84) 30%,
      rgba(12, 6, 29, 0) 73%
    );
  }
  .feature-copy {
    padding: 1.75rem clamp(1.3rem, 2.7vw, 2.1rem);
    position: relative;
  }
  .feature-label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.72rem;
    font-weight: 620;
    letter-spacing: 0.04em;
  }
  .guide .feature-label {
    color: #59457e;
  }
  .experiment .feature-label {
    color: #dfd0f5;
  }
  h2 {
    margin: 0.85rem 0 0.4rem;
    font-size: clamp(1.55rem, 2.5vw, 2.2rem);
    font-weight: 690;
    letter-spacing: -0.052em;
    line-height: 1.2;
  }
  p {
    line-height: 1.65;
    font-size: 0.86rem;
  }
  .guide p {
    color: #514260;
  }
  .experiment p {
    color: #ece7f9;
  }
  .feature-action {
    margin-top: 1.4rem;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 2.15rem;
    border-radius: 99px;
    padding: 0.32rem 0.85rem;
    font-size: 0.78rem;
    font-weight: 600;
    background: rgb(255 255 255 /0.86);
    color: #302440;
  }
  .experiment .feature-action {
    background: rgb(255 255 255 /0.15);
    color: #fff;
    box-shadow: inset 0 0 0 1px rgb(255 255 255 /0.23);
  }
  @media (hover: hover) {
    .feature:hover img {
      transform: scale(1.035);
    }
  }
  @media (max-width: 760px) {
    .features {
      grid-template-columns: 1.15fr 1fr;
    }
    .feature-copy {
      padding: 1.1rem;
    }
  }
  @media (max-width: 620px) {
    .features {
      grid-template-columns: 1fr;
      gap: 0.7rem;
    }
    .feature {
      min-height: 12rem;
    }
    .guide img {
      width: 70%;
      object-fit: cover;
      object-position: right center;
      right: -5%;
    }
    .guide::before {
      content: "";
      position: absolute;
      z-index: -1;
      inset: 0;
      background: linear-gradient(
        90deg,
        #dcd6fc 25%,
        rgb(220 214 252 / 0.97) 49%,
        transparent 80%
      );
    }
    .feature-copy {
      padding: 1.25rem;
    }
    .feature-action {
      margin-top: 0.85rem;
    }
    .experiment {
      min-height: 10.6rem;
    }
  }
</style>
