import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { JSDOM } from 'jsdom';
import { site } from '../src/lib/site.ts';

// Limit initial markup, the largest code split, total code and offline disk use
// independently. A single heavy tool must not silently grow the entire app.
export function checkBudget(label: string, bytes: number, maxKiB: number): void {
  assert.ok(
    bytes <= maxKiB * 1024,
    `${label}: ${Math.ceil(bytes / 1024)} KiB exceeds ${maxKiB} KiB`,
  );
}

export function inspectPage(html: string, route: string): { canonical: string; title: string } {
  const { document } = new JSDOM(html).window;
  const canonical = new URL(route, site.url).href;
  assert.equal(document.querySelectorAll('h1').length, 1, route);
  const canonicalLinks = document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
  assert.equal(canonicalLinks.length, 1, route);
  const canonicalLink = canonicalLinks[0];
  assert.ok(canonicalLink, route);
  assert.equal(canonicalLink.href, canonical, route);
  assert.equal(
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content,
    canonical,
    route,
  );
  assert.ok(document.title.trim(), route);
  assert.ok(
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content.trim(),
    route,
  );
  assert.ok(
    !document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content.includes('noindex'),
    route,
  );
  return { canonical, title: document.title };
}

export function siteMap(urls: readonly string[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../build/', import.meta.url));
  const urls: string[] = [];
  const titles = new Set<string>();
  let disk = 0;
  let scriptBytes = 0;
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name === 'sitemap.xml') continue;
    const path = join(entry.parentPath, entry.name);
    const name = relative(root, path).split(sep).join('/');
    const bytes = readFileSync(path);
    disk += bytes.length;
    if (name.endsWith('.js')) {
      const size = gzipSync(bytes).length;
      checkBudget(name, size, 180);
      scriptBytes += size;
    }
    if (entry.name !== 'index.html') continue;
    const route = `/${name.slice(0, -entry.name.length)}`;
    checkBudget(name, gzipSync(bytes).length, 16);
    const { title, canonical } = inspectPage(bytes.toString(), route);
    assert.ok(!titles.has(title), `Duplicate page title: ${title}`);
    titles.add(title);
    urls.push(canonical);
  }
  assert.ok(urls.includes(`${site.url}/`), 'Missing home page');
  const xml = siteMap(urls.sort());
  disk += Buffer.byteLength(xml);
  checkBudget('All JavaScript (gzip)', scriptBytes, 512);
  checkBudget('Static export', disk, 4096);
  writeFileSync(join(root, 'sitemap.xml'), xml);
  console.log(
    `Export: ${urls.length} pages · ${Math.ceil(scriptBytes / 1024)} KiB JavaScript (gzip) · ${Math.ceil(disk / 1024)} KiB total`,
  );
}
