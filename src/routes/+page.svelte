<script lang="ts">
  import { ChevronRight } from "@lucide/svelte";
  import { pageHref } from "#lib/links.ts";
  import WorkbenchHero from "#lib/components/WorkbenchHero.svelte";
  import ExperimentCard from "#lib/components/ExperimentCard.svelte";
  import { projectList } from "#lib/catalog.ts";
  import ResourceIcon from "#lib/components/ResourceIcon.svelte";
  import SEO from "#lib/components/SEO.svelte";
  import { quickResources, resourceCategories } from "#lib/resources.ts";
</script>

<SEO />
<div class="site-frame home">
  <div class="page-intro">
    <div>
      <h1>探索工作台</h1>
      <p>设计资源、开发工具，以及我的交互实验。</p>
    </div>
  </div>
  <WorkbenchHero />
  <section class="quick" aria-labelledby="quick-heading">
    <div class="section-row">
      <h2 id="quick-heading">快速访问</h2>
      <a class="text-link" href={pageHref("/resources")}>
        浏览资源库 <ChevronRight size={15} aria-hidden="true" />
      </a>
    </div>
    <div class="quick-grid">
      {#each quickResources as resource (resource.id)}
        <a href={resource.url} target="_blank" rel="noreferrer">
          <ResourceIcon {resource} /><span>
            <b>{resource.short}</b><small>
              {resourceCategories[resource.category]}
            </small>
          </span>
        </a>
      {/each}
    </div>
  </section>
  <section id="projects" aria-labelledby="featured-projects">
    <div class="section-row">
      <h2 id="featured-projects">项目选集</h2>
      <a class="text-link" href={pageHref("/projects")}>
        浏览项目库 <ChevronRight size={15} aria-hidden="true" />
      </a>
    </div>
    <div class="project-preview">
      {#each projectList.slice(0, 3) as project (project.route)}
        <ExperimentCard {project} href={pageHref(project.route)} />
      {/each}
    </div>
  </section>
</div>

<style>
  .home {
    padding-block: 2.25rem 3.5rem;
  }
  .home :global(.page-intro) {
    margin-bottom: 1.45rem;
  }
  .quick {
    margin: 2rem 0 2.2rem;
  }
  .project-preview {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
  }
  .quick-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.7rem;
  }
  .quick-grid a {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 4.85rem;
    padding: 0.8rem 0.72rem;
    border: 1px solid var(--border);
    border-radius: 1rem;
    background: var(--card);
    box-shadow: var(--card-shadow);
    transition:
      transform 0.16s,
      box-shadow 0.16s;
  }
  .quick-grid b,
  .quick-grid small {
    display: block;
  }
  .quick-grid b {
    font-size: 0.88rem;
    font-weight: 620;
    letter-spacing: -0.025em;
  }
  .quick-grid small {
    font-size: 0.7rem;
    color: var(--muted-foreground);
    margin-top: 0.13rem;
  }
  @media (hover: hover) {
    .quick-grid a:hover {
      transform: translateY(-2px);
      box-shadow: var(--floating-shadow);
    }
  }
  @media (max-width: 960px) {
    .quick-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 620px) {
    .home {
      padding-top: 1.6rem;
    }
    .quick {
      margin: 1.55rem 0;
    }
    .quick-grid {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
      gap: 0.55rem;
    }
    .quick-grid a {
      min-height: 4rem;
      padding: 0.55rem 0.7rem;
    }
    .quick-grid a > span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  }
</style>
