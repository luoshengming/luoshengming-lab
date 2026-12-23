import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { JSDOM } from 'jsdom';
import { preview } from 'vite';
import { resources } from '../src/lib/resources.ts';
import { site } from '../src/lib/site.ts';
import { checkBudget, inspectPage, siteMap } from './export.ts';

test('every registered route appears once in the production sitemap on every mount', async () => {
  const xml = await readFile(new URL('../build/sitemap.xml', import.meta.url), 'utf8');
  const urls = [
    ...new JSDOM(xml, { contentType: 'text/xml' }).window.document.querySelectorAll('loc'),
  ].map((el) => el.textContent);
  const projects = await Promise.all(
    ['lab', 'tools'].map(async (folder) =>
      (await readdir(new URL(`../src/routes/${folder}/`, import.meta.url), { withFileTypes: true }))
        .filter((item) => item.isDirectory())
        .map((item) => `/${folder}/${item.name}/`),
    ),
  );
  const expected = ['/', '/about/', '/projects/', '/resources/', ...projects.flat()].map(
    (route) => site.url + route,
  );
  assert.deepEqual(urls.sort(), expected.sort());
});

test('export guards catch invalid SEO and size regressions', () => {
  assert.throws(() => inspectPage('<h1>Missing metadata</h1>', '/'), assert.AssertionError);
  assert.throws(() => checkBudget('test', 1025, 1), /exceeds/);
  assert.doesNotThrow(() => checkBudget('test', 1024, 1));
  assert.match(siteMap(['https://example.org/a&b/']), /a&amp;b/);
});

test('the static export works on its configured mount', async (t) => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const manifest = JSON.parse(
    await readFile(new URL('../build/manifest.webmanifest', import.meta.url), 'utf8'),
  ) as { scope: string };
  // Serve an actual second worker script without rewriting the build on disk.
  const worker = await readFile(new URL('../build/sw.js', import.meta.url), 'utf8');
  const terrain = new JSDOM(
    await readFile(new URL('../build/lab/terrain/index.html', import.meta.url), 'utf8'),
  ).window.document;
  const nodes = [...terrain.querySelectorAll('link[rel="modulepreload"][href*="/nodes/"]')];
  const oldChunk = nodes.at(-1)?.getAttribute('href');
  if (oldChunk === null || oldChunk === undefined || !oldChunk.startsWith(manifest.scope)) {
    throw new Error(`missing terrain modulepreload chunk under ${manifest.scope}`);
  }
  const name = oldChunk.split('/').at(-1);
  if (name === undefined) throw new Error(`cannot resolve chunk name from ${oldChunk}`);
  assert.ok(worker.includes(name));
  const newChunk = oldChunk.replace(name, `next-${name}`);
  const terrainScript = await readFile(
    new URL(`../build/${oldChunk.slice(manifest.scope.length)}`, import.meta.url),
  );
  let version = 1;
  const server = await preview({
    plugins: [
      {
        name: 'simulate-local-release',
        configurePreviewServer(previewServer) {
          previewServer.middlewares.use((req, res, next) => {
            if (version > 1) {
              const path = (req.url ?? '').split('?')[0];
              if (path === oldChunk) {
                res.writeHead(404).end();
                return;
              }
              if (path === newChunk) {
                res.setHeader('Content-Type', 'text/javascript');
                res.end(terrainScript);
                return;
              }
              if (path === `${manifest.scope}_app/version.json`) {
                res.setHeader('Content-Type', 'application/json');
                res.end('{"version":"next"}');
                return;
              }
            }
            if (req.url !== `${manifest.scope}sw.js`) return next();
            res.setHeader('Content-Type', 'text/javascript');
            res.setHeader('Cache-Control', 'no-store');
            const script = version === 1 ? worker : worker.replaceAll(name, `next-${name}`);
            res.end(`${script}\n// release ${version}\n`);
          });
        },
      },
    ],
    root,
    configFile: false,
    base: manifest.scope,
    appType: 'mpa',
    build: { outDir: 'build' },
    preview: { host: '127.0.0.1', port: 0 },
  });
  t.after(async () => {
    if ('closeAllConnections' in server.httpServer) {
      server.httpServer.closeAllConnections();
    }
    await server.close();
  });
  const address = server.httpServer.address();
  if (address === null || typeof address === 'string') {
    throw new Error('preview server did not bind a TCP port');
  }
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const url = new URL(manifest.scope, `http://127.0.0.1:${address.port}`);

  await t.test('a nested missing link offers a working home link without JavaScript', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      // GitHub Pages serves 404.html at the originally requested URL.
      const errorHtml = await readFile(new URL('../build/404.html', import.meta.url), 'utf8');
      const missing = new URL('unknown/nested/page', url).href;
      await page.route(missing, (route) =>
        route.fulfill({
          status: 404,
          contentType: 'text/html',
          body: errorHtml,
        }),
      );
      const response = await page.goto(missing);
      assert.ok(response);
      assert.equal(response.status(), 404);
      await expect(page.getByRole('heading', { name: '没有找到这个页面' })).toBeVisible();
      await page.getByRole('link', { name: '返回工作台' }).click();
      await expect(page).toHaveURL(url.href);
    } finally {
      await context.close();
    }
  });

  await t.test('internal links keep the trailing-slash URLs served offline', async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      await page.goto(url.href);
      const hrefs = await page
        .locator(`a[href^="${manifest.scope}"]`)
        .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
      assert.ok(hrefs.length > 0);
      const withoutSlash = hrefs.filter((href) => !new URL(href, url).pathname.endsWith('/'));
      assert.deepEqual(withoutSlash, []);
    } finally {
      await context.close();
    }
  });

  await t.test(
    'an update waits for consent and never reloads a second tab editing a draft',
    async () => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await page.goto(url.href);
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        const editor = page.getByRole('textbox', { name: 'JSON 输入' });
        await page.goto(new URL('tools/json/', url).href);
        await editor.fill('{"example":"in-memory"}');
        const other = await context.newPage();
        await other.goto(new URL('tools/codec/', url).href);
        const field = other.getByRole('textbox', { name: '输入', exact: true });
        await field.fill('keep this tab');
        await other
          .getByRole('navigation', { name: '主导航' })
          .getByRole('link', { name: '工作台' })
          .click();
        await expect(other.getByRole('heading', { name: '探索工作台' })).toBeVisible();
        const update = page.getByRole('button', { name: '查看更新' });
        await expect(update).toHaveCount(0);
        version++;
        await page.evaluate(async () => {
          await (await navigator.serviceWorker.ready).update();
        });
        await expect(update).toBeVisible({ timeout: 12000 });
        await update.click();
        await page.getByRole('button', { name: '稍后再说' }).click();
        await expect(editor).toContainText('in-memory');
        assert.ok(await page.evaluate(async () => !!(await navigator.serviceWorker.ready).waiting));
        await update.click();
        const reloaded = page.waitForEvent('framenavigated', {
          predicate: (frame) => frame === page.mainFrame(),
          timeout: 10000,
        });
        await page.getByRole('button', { name: '更新并刷新' }).click();
        await reloaded;
        await expect(editor).toBeVisible();
        await expect(editor).not.toContainText('in-memory');
        await expect(update).toHaveCount(0);
        await expect(other.getByRole('button', { name: '查看更新' })).toBeVisible();
        await other.getByRole('button', { name: '快捷导航' }).click();
        await other.getByRole('dialog').getByRole('link', { name: '文本编解码' }).click();
        await expect(field).toHaveValue('keep this tab');
        // The new release removed the old terrain chunk. A stale tab must
        // not follow the framework's automatic hard-reload fallback.
        await other.getByRole('button', { name: '快捷导航' }).click();
        await other.getByRole('dialog').getByRole('link', { name: '线框地形' }).click();
        await expect(other.getByRole('button', { name: '稍后再说' })).toBeVisible();
        await other.getByRole('button', { name: '稍后再说' }).click();
        await expect(field).toHaveValue('keep this tab');
        // A third deployment can arrive while this tab still runs the first
        // release. Its waiting worker must not re-enable stale imports.
        version++;
        await page.evaluate(async () => {
          await (await navigator.serviceWorker.ready).update();
        });
        await other.waitForFunction(
          async () => (await navigator.serviceWorker.ready).waiting?.state === 'installed',
          undefined,
          { timeout: 12000 },
        );
        assert.deepEqual(
          await other
            .locator('body')
            .evaluate((el) => [el.dataset.sveltekitPreloadData, el.dataset.sveltekitPreloadCode]),
          ['false', 'false'],
        );
        await other.getByRole('button', { name: '快捷导航' }).click();
        await other.getByRole('dialog').getByRole('link', { name: '线框地形' }).click();
        await expect(other.getByRole('button', { name: '刷新并前往' })).toBeVisible();
        await other.getByRole('button', { name: '稍后再说' }).click();
        await expect(field).toHaveValue('keep this tab');
        await other.getByRole('button', { name: '查看更新' }).click();
        await expect(other.getByRole('button', { name: '刷新此标签页' })).toBeVisible();
      } finally {
        version = 1;
        await context.close();
      }
    },
  );

  await t.test('offline deep links retain their route, query and tool interaction', async () => {
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      await page.goto(url.href);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, {
        timeout: 20000,
      });
      await context.setOffline(true);
      for (const [route, title] of [
        ['projects/', '项目库'],
        ['resources/?group=design', '资源导航'],
        ['about/', '关于工作台'],
        ['lab/terrain/', '线框地形'],
        ['lab/trails/#v=1&palette=tide', '光轨壁纸'],
        ['lab/css/', '渐变实验室'],
        ['tools/regex/', '正则调试'],
        ['tools/color/', '配色工作室'],
        ['tools/time/', '时间戳转换'],
        ['tools/codec/', '文本编解码'],
        ['lab/particles/', '粒子流场'],
        ['tools/json/', 'JSON 格式化'],
      ]) {
        const response = await page.goto(new URL(route, url).href);
        assert.ok(response);
        assert.ok(response.fromServiceWorker(), route);
        await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
        if (route.startsWith('tools/regex')) {
          await expect(page.locator('main mark').first()).toBeVisible();
        }
        if (route.startsWith('resources'))
          await expect(page.locator('.resource-card')).toHaveCount(
            resources.filter((r) => r.category === 'design').length,
          );
      }
      const editor = page.getByRole('textbox', { name: 'JSON 输入' });
      await editor.fill('{"id":9007199254740993}');
      await expect(page.getByRole('region', { name: '格式化结果' })).toContainText(
        '9007199254740993',
      );
    } finally {
      await context.close();
    }
  });
});
