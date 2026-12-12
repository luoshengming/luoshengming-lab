import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { projectList } from './catalog.ts';
import { quickResources, resourceCategories, resources } from './resources.ts';
import { canonicalPageUrl, site } from './site';

describe('canonicalPageUrl', () => {
  it.each([
    ['/projects/', '', '/projects/'],
    ['/lab-preview/projects/', '/lab-preview', '/projects/'],
    ['/lab-preview/', '/lab-preview', '/'],
    ['/lab-preview', '/lab-preview', '/'],
    ['/lab-preview-extra/', '/lab-preview', '/lab-preview-extra/'],
  ])('preserves the canonical destination for %s with mount %s', (path, base, expected) => {
    expect(canonicalPageUrl(path, base)).toBe(site.url + expected);
  });
});

describe('static project catalog', () => {
  it('keeps project routes, artwork and registration in sync', () => {
    const routes = ['tools', 'lab'].flatMap((group) =>
      readdirSync(`src/routes/${group}`, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `/${group}/${entry.name}`),
    );
    expect(routes.length).toBeGreaterThan(0);
    expect(projectList.map((p) => p.route).sort()).toEqual(routes.sort());
    for (const project of projectList) {
      expect(existsSync(`src/routes${project.route}/+page.svelte`)).toBe(true);
      for (const part of Object.values(project.guide))
        expect(part.trim(), project.title).not.toBe('');
      expect(project.keywords.length).toBeGreaterThan(0);
      if (project.category === 'experiment') expect(project.cover, project.title).toBeTruthy();
      else expect(project.icon, project.title).toBeTruthy();
    }
    expect(new Set(projectList.map((p) => p.title)).size).toBe(projectList.length);
  });

  it('keeps stable bookmark IDs and resource destinations unique', () => {
    expect(new Set(resources.map((r) => r.id)).size).toBe(resources.length);
    expect(new Set(resources.map((r) => r.url)).size).toBe(resources.length);
    for (const resource of resources) {
      expect(new URL(resource.url).protocol).toBe('https:');
      expect(resourceCategories[resource.category]).toBeTruthy();
      expect(quickResources([resource.id])[0].id).toBe(resource.id);
    }
  });
});
