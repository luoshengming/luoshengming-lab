import { expect, test } from '@playwright/test';
import { doubleText } from './text-size.ts';

for (const width of [320, 390]) {
  test(`narrow pages reflow at twice the browser's default text size at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      '/',
      '/resources/',
      '/projects/',
      '/tools/json/',
      '/tools/time/',
      '/tools/codec/',
      '/tools/regex/',
      '/tools/color/',
      '/lab/particles/',
      '/lab/css/',
      '/lab/terrain/',
      '/lab/trails/',
      '/about/',
      '/404.html',
    ]) {
      await doubleText(page, path);
      await expect(page.getByRole('button', { name: /搜索整个工作台/ })).toBeVisible();
      const root = page.locator('html');
      expect(await root.evaluate((el) => el.scrollWidth), path).toBe(
        await root.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
      );
    }
  });
}

test('large documents are analyzed in a worker', async ({ page }) => {
  await page.goto('/tools/json/');
  const payload = JSON.stringify(
    Object.fromEntries(
      Array.from({ length: 4000 }, (_, index) => [`key_${index}`, 'x'.repeat(20)]),
    ),
  );
  await page.locator('.cm-content').fill(payload);
  await expect(page.getByRole('region', { name: '格式化结果' })).toContainText('"key_3999"', {
    timeout: 20000,
  });
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some((entry) => entry.name.includes('json-analysis.worker')),
    ),
  ).toBe(true);
});

test('JSON starts with optional validation and can undo a cleared draft', async ({ page }) => {
  await page.goto('/tools/json/');
  const editor = page.getByRole('textbox', { name: 'JSON 输入' });
  await editor.fill('{"id":9007199254740993}');
  await expect(page.getByRole('region', { name: '格式化结果' })).toContainText('9007199254740993');
  await page.getByRole('button', { name: '清空', exact: true }).click();
  await page.getByRole('button', { name: '撤销清空' }).click();
  await expect(editor).toHaveText(/9007199254740993/);
  await page.getByText('JSON Schema 校验', { exact: true }).click();
  await expect(page.getByRole('switch', { name: '启用 Schema 校验' })).not.toBeChecked();
});

test('exported CSS reproduces the preview including its light spot', async ({ page }) => {
  await page.goto('/lab/css/');
  const angle = page.getByRole('slider', { name: '渐变角度' });
  await angle.press('End');
  const code = page.getByRole('region', { name: '生成的 CSS' });
  const css = await code.textContent();
  if (!css) throw new Error('The gradient tool did not produce CSS');
  const result = await page.evaluate((css) => {
    const frame = document.createElement('iframe');
    document.body.append(frame);
    const doc = frame.contentDocument;
    const view = frame.contentWindow;
    if (!doc || !view) throw new Error('The CSS preview frame is missing');
    const el = doc.createElement('div');
    el.className = 'surface';
    doc.body.append(el);
    const style = doc.createElement('style');
    style.textContent = css;
    doc.head.append(style);
    const sample = document.querySelector('.gradient-surface');
    if (!sample) throw new Error('The live preview is missing');
    const props = (view: Window, node: Element) => [
      view.getComputedStyle(node).backgroundImage,
      ...['content', 'backgroundColor', 'filter'].map((key) =>
        Reflect.get(view.getComputedStyle(node, '::after'), key),
      ),
    ];
    return {
      exported: props(view, el),
      preview: props(window, sample),
    };
  }, css);
  expect(result.exported).toEqual(result.preview);
  expect(result.exported[0]).toContain('360deg');
  expect(result.exported[3]).toContain('blur(');
});

test('returning from a project restores its search and view', async ({ page }) => {
  await page.goto('/projects/');
  const search = page.getByRole('searchbox', { name: '搜索项目' });
  await search.fill('JSON');
  await page.getByRole('button', { name: '列表视图' }).click();
  await page.getByRole('link', { name: /实用工具.*JSON 格式化/ }).click();
  await expect(page.locator('.cm-editor')).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('JSON');
  await expect(page.getByRole('button', { name: '列表视图' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the current tab keeps its JSON draft through internal navigation without writing it to storage', async ({
  page,
}) => {
  await page.goto('/tools/json/');
  const input = page.getByRole('textbox', { name: 'JSON 输入' });
  await input.fill('{"draft":"only-this-tab-88"}');
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '工作台', exact: true })
    .click();
  await page
    .getByRole('region', { name: '我的工具' })
    .getByRole('link', { name: /JSON 格式化/ })
    .click();
  await expect(input).toContainText('only-this-tab-88');
  const storage = await page.evaluate(() =>
    JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]),
  );
  expect(storage).not.toContain('only-this-tab-88');
  await page.reload();
  await expect(input).not.toContainText('only-this-tab-88');
});

test('mobile resources can be filtered by category and domain', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/resources/');
  const scope = page.getByRole('combobox', { name: /资源分类/ });
  await scope.selectOption('development');
  await expect(page).toHaveURL(/group=development/);
  await page.getByRole('searchbox', { name: '在资源库中搜索' }).fill('developer.mozilla.org');
  await expect(page.locator('.resource-card')).toHaveCount(1);
  await expect(page.locator('.resource-card')).toContainText('MDN Web Docs');
  await page.reload();
  await expect(scope).toHaveValue('development');
});

test('manual dark appearance changes the browser chrome as well as the page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/about/');
  await page.getByLabel('外观设置').click();
  await page.getByRole('button', { name: '深色', exact: true }).click();
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#151518');
});

test('selects the generated CSS when the clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('unavailable');
        },
      },
    }),
  );
  await page.goto('/lab/css/');
  await page.getByRole('button', { name: '复制 CSS' }).click();
  const css = await page.getByRole('region', { name: '生成的 CSS' }).textContent();
  // Firefox on Windows serializes the selection using native CRLF.
  await expect
    .poll(() => page.evaluate(() => window.getSelection()?.toString().replaceAll('\r\n', '\n')))
    .toBe(css?.replaceAll('\r\n', '\n'));
});

test.describe('static error page', () => {
  test.use({ javaScriptEnabled: false });
  test('gives visitors a way home when scripts are turned off', async ({ page }) => {
    await page.goto('/404.html');
    await expect(page.getByRole('heading', { name: '没有找到这个页面' })).toBeVisible();
    await page.getByRole('link', { name: '返回工作台' }).click();
    await expect(page.getByRole('heading', { name: '探索工作台' })).toBeVisible();
  });
});
test('takes a color from the workbench to a reproducible wallpaper and exports a phone PNG', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('radio', { name: '潮汐' }).check();
  await page.getByRole('link', { name: '开始创作' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '光轨壁纸' })).toBeVisible();
  await expect(page.getByRole('radio', { name: '潮汐' })).toBeChecked();
  const canvas = page.locator('main canvas');
  const pixels = () =>
    canvas.evaluate(async (el: HTMLCanvasElement) => {
      const ctx = el.getContext('2d');
      if (!ctx) throw new Error('No canvas context');
      const data = ctx.getImageData(0, 0, el.width, el.height).data;
      if (data[3] === 0) return 'blank';
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest)).join('-');
    });
  const before = await pixels();
  const phase = page.getByRole('slider', { name: '光轨相位' });
  await phase.press('Home');
  await expect.poll(pixels).not.toBe(before);
  await page.getByRole('radio', { name: '手机' }).check();
  await page.getByRole('button', { name: '分享配方' }).click();
  const recipe = await page.getByRole('textbox', { name: '配方链接' }).inputValue();
  const match = await pixels();
  expect(match).not.toBe('blank');
  await page.goto('/');
  await page.goto(recipe);
  await expect(page.getByRole('radio', { name: '手机' })).toBeChecked();
  await expect(phase).toHaveValue('0');
  await expect.poll(pixels).toBe(match);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载 PNG' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.png$/);
  const stream = await file.createReadStream();
  const bytes: Buffer[] = [];
  for await (const chunk of stream) bytes.push(chunk);
  const png = Buffer.concat(bytes);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1440, 3200]);
});

test('recent projects keep only their route and can be cleared from home', async ({ page }) => {
  await page.goto('/tools/json/');
  await page.getByRole('textbox', { name: 'JSON 输入' }).fill('{"private":"no-persistence-919"}');
  await page.goto('/');
  const recent = page.getByRole('navigation', { name: '最近使用' });
  await expect(recent.getByRole('link', { name: 'JSON 格式化' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
  expect(stored).not.toContain('no-persistence-919');
  await recent.getByRole('button', { name: '清除最近使用' }).click();
  await page.reload();
  await expect(recent).toHaveCount(0);
});

test('surfaces resource bookmarks in home shortcuts without duplicate links', async ({ page }) => {
  await page.goto('/resources/');
  await page.getByRole('button', { name: '收藏 MDN Web Docs', exact: true }).click();
  await page.goto('/');
  const quick = page.getByRole('region', { name: '快速访问' });
  await expect(quick.getByRole('link', { name: /MDN/ })).toHaveCount(1);
  await expect(quick.getByRole('link', { name: /MDN/ })).toContainText('已收藏');
  await quick.getByRole('link', { name: '我的收藏' }).click();
  await expect(page).toHaveURL(/resources\/\?group=saved$/);
  await expect(page.locator('.resource-card')).toHaveCount(1);
});

test('keeps the phone preview visible while tuning the final slider', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab/trails/');
  await page.getByRole('radio', { name: '手机' }).check();
  await page
    .getByRole('slider', { name: '光带宽度' })
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('main canvas')).toBeInViewport({ ratio: 1 });
});

test('keeps a working recipe when the keyboard skip link is activated', async ({ page }) => {
  await page.goto('/lab/trails/#v=1&palette=ember&phase=10');
  const phase = page.getByRole('slider', { name: '光轨相位' });
  await expect(phase).toHaveValue('10');
  await phase.press('ArrowRight');
  await page.getByRole('link', { name: '跳到主要内容' }).press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(phase).toHaveValue('11');
  await page.goBack();
  await expect(page).toHaveURL(/#v=1&palette=ember&phase=10$/);
  await expect(phase).toHaveValue('11');
  await page.goto('/lab/trails/#v=1&palette=tide&phase=250');
  await expect(phase).toHaveValue('250');
});

test('unavailable Canvas describes the actual poster rather than a shared design', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  );
  await page.goto('/lab/trails/#v=1&palette=ember&format=phone&phase=10');
  await expect(page.locator('html')).toHaveClass(/hydrated/);
  await expect(page.getByRole('img', { name: '光轨壁纸静态预览' })).toBeVisible();
  await expect(page.locator('figcaption')).toContainText('静态预览');
  await expect(page.getByRole('button', { name: '下载 PNG' })).toHaveCount(0);
});

test('motion is opt-in and the editor freezes the shared frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/trails/');
  const phase = page.getByRole('slider', { name: '光轨相位' });
  const initial = await phase.inputValue();
  await page.getByRole('button', { name: '预览流动' }).click();
  await expect(phase).not.toHaveValue(initial);
  await page.getByRole('button', { name: '分享配方' }).click();
  const url = new URL(await page.getByRole('textbox', { name: '配方链接' }).inputValue());
  await expect(page.getByRole('button', { name: '预览流动' })).toBeVisible();
  await expect(phase).toHaveValue(new URLSearchParams(url.hash.slice(1)).get('phase') ?? '');
  await page.getByRole('button', { name: '恢复默认' }).click();
  await expect(phase).toHaveValue(initial);
});

test('a single project search result keeps the normal card width', async ({ page }) => {
  await page.goto('/projects/');
  const cards = page.locator('.project-card');
  const width = await cards.first().evaluate((el) => el.getBoundingClientRect().width);
  await page.getByRole('searchbox', { name: '搜索项目' }).fill('光轨');
  await expect(cards).toHaveCount(1);
  expect(await cards.evaluate((el) => el.getBoundingClientRect().width)).toBeCloseTo(width, 0);
});

test('the terrain preview rotates, resets and exports a reusable 3D mesh', async ({ page }) => {
  await page.goto('/lab/terrain/');
  const preview = page.getByRole('button', { name: '旋转地形' });
  const rotation = page.getByRole('slider', { name: '视角' });
  const initial = await rotation.inputValue();
  await preview.press('ArrowRight');
  await expect(rotation).not.toHaveValue(initial);
  await page.getByRole('radio', { name: '火山口' }).check();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出 OBJ' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.obj$/);
  const parts: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) parts.push(chunk);
  const mesh = Buffer.concat(parts).toString();
  const count = Number(await page.getByRole('slider', { name: '网格密度' }).inputValue());
  expect(mesh.match(/^v /gm)).toHaveLength((count + 1) ** 2);
  expect(mesh.match(/^f /gm)).toHaveLength(2 * count * count);
  await page.getByRole('button', { name: '恢复默认' }).click();
  await expect(rotation).toHaveValue(initial);
  await expect(page.getByRole('radio', { name: '群山' })).toBeChecked();
});

test('tool drafts survive switching in this tab but never a reload, another tab or storage', async ({
  page,
}) => {
  await page.goto('/tools/regex/');
  const jump = async (title: string) => {
    await page.getByRole('button', { name: '快捷导航' }).click();
    await page.getByRole('dialog').getByRole('link', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
  };
  const text = (name: string) => page.getByRole('textbox', { name, exact: true });
  await text('测试文本').fill('temporary-regex-draft');
  await text('替换文本').fill('swap-with-this');
  await text('正则表达式').fill('draft');
  await jump('文本编解码');
  await text('输入').fill('temporary-codec-draft');
  await jump('时间戳转换');
  await text('时间戳或日期').fill('1672502400123');
  await page.getByRole('slider', { name: '推移小时' }).press('ArrowRight');
  await jump('配色工作室');
  await text('前景色').fill('#3399AA');
  await jump('正则调试');
  await expect(text('测试文本')).toHaveValue('temporary-regex-draft');
  await expect(text('替换文本')).toHaveValue('swap-with-this');
  await expect(text('正则表达式')).toHaveValue('draft');
  await jump('时间戳转换');
  await expect(text('时间戳或日期')).toHaveValue('1672502400123');
  await expect(page.getByRole('slider', { name: '推移小时' })).toHaveValue('1');
  await jump('配色工作室');
  await expect(text('前景色')).toHaveValue('#3399AA');
  await jump('文本编解码');
  await expect(text('输入')).toHaveValue('temporary-codec-draft');
  const tab = await page.context().newPage();
  await tab.goto('/tools/codec/');
  await expect(tab.getByRole('textbox', { name: '输入', exact: true })).not.toHaveValue(
    'temporary-codec-draft',
  );
  await tab.close();
  await page.reload();
  await expect(text('输入')).not.toHaveValue('temporary-codec-draft');
  const persisted = await page.evaluate(() =>
    JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]),
  );
  expect(persisted).not.toMatch(
    /temporary-(?:regex|codec)-draft|swap-with-this|1672502400123|3399AA/,
  );
  await jump('正则调试');
  await expect(text('测试文本')).not.toHaveValue('temporary-regex-draft');
});

test('bookmark write failures are disclosed and the current tab keeps its selection', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.includes('resource-bookmarks'))
        throw new DOMException('Storage full', 'QuotaExceededError');
      return write.call(this, key, value);
    };
  });
  await page.goto('/resources/');
  const save = page.getByRole('button', { name: '收藏 CodePen' });
  await save.click();
  await expect(
    page.getByRole('status').filter({ hasText: '收藏仅在当前标签页有效' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '工作台' })
    .click();
  await expect(
    page.getByRole('region', { name: '快速访问' }).getByRole('link', { name: /CodePen/ }),
  ).toBeVisible();
  await page.getByRole('link', { name: '我的收藏' }).click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('heading', { name: '收藏夹还是空的' })).toBeVisible();
});

test('bookmark writes replay local edits over newer changes from another tab', async ({ page }) => {
  const other = await page.context().newPage();
  await page.goto('/resources/');
  await other.goto('/resources/');
  const saved = (name: string) => page.getByRole('button', { name: `收藏 ${name}` });
  await other.getByRole('button', { name: '收藏 WebKit' }).click();
  await expect(saved('WebKit')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    let blocked = 2;
    Storage.prototype.setItem = function (key, value) {
      if (key.includes('resource-bookmarks') && blocked-- > 0)
        throw new DOMException('Storage full', 'QuotaExceededError');
      return write.call(this, key, value);
    };
  });
  await saved('WebKit').click();
  await saved('CodePen').click();
  await other.getByRole('button', { name: '收藏 Figma Community' }).click();
  await saved('MDN Web Docs').click();
  await expect(saved('Figma Community')).toHaveAttribute('aria-pressed', 'true');
  await expect(other.getByRole('button', { name: '收藏 CodePen' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(other.getByRole('button', { name: '收藏 WebKit' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.reload();
  await expect(saved('MDN Web Docs')).toHaveAttribute('aria-pressed', 'true');
  await expect(saved('Figma Community')).toHaveAttribute('aria-pressed', 'true');
  await other.close();
});
