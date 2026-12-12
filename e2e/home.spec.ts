import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('renders the lab home page', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('shows the three sites in the footer on a tool page', async ({ page }) => {
  await page.goto('/tools/json/');
  const footer = page.getByRole('contentinfo');
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const links = width === 320 ? footer.locator('.footer-signature a') : footer.getByRole('link');
    const tops = await links.evaluateAll((items) =>
      items.map((item) => Math.round(item.getBoundingClientRect().top)),
    );
    expect(new Set(tops).size, `footer alignment at ${width}px`).toBe(1);
  }
  const sites = footer.getByRole('navigation', { name: '站点导航' });
  await expect(sites.locator(':scope > *')).toHaveText([
    '数字花园 .com',
    '数字花园 .cn',
    'Luo Lab',
  ]);
  await expect(sites.locator('[aria-current=true]')).toHaveText('Luo Lab');
  await expect(sites.getByRole('link', { name: '数字花园 .com' })).toHaveAttribute(
    'href',
    'https://luoshengming.com',
  );
  await expect(sites.getByRole('link', { name: '数字花园 .cn' })).toHaveAttribute(
    'href',
    'https://luoshengming.cn',
  );
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/luoshengming',
  );
});

test('has no automatically detectable accessibility violations', async ({ page }) => {
  await page.goto('/');

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('opens the JSON tool', async ({ page }) => {
  await page.goto('/tools/json/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.cm-editor')).toBeVisible();
});

test('JSON tool has no automatically detectable accessibility violations', async ({ page }) => {
  await page.goto('/tools/json/');

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('CSS lab has no automatically detectable accessibility violations', async ({ page }) => {
  await page.goto('/lab/css/');

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('the wallpaper editor has no automatically detectable accessibility violations', async ({
  page,
}) => {
  await page.goto('/lab/trails/');
  await page.getByRole('button', { name: '分享配方' }).click();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('finds a project by keyword, combines filters and recovers from no matches', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '项目库' })
    .click();
  await expect(page).toHaveURL(/\/projects\/$/);
  const search = page.getByRole('searchbox', { name: '搜索项目' });
  await expect(search).toBeVisible();
  const projectCount = await page.locator('.project-card').count();
  const projectLink = page.locator('.project-card').first();
  await projectLink.focus();
  await page.keyboard.press('/');
  await expect(projectLink).toBeFocused();
  await search.fill('  jSoNc  schema ');
  await expect(page.locator('.project-card')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'JSON 格式化' })).toBeVisible();
  await page.getByRole('button', { name: /交互实验/ }).click();
  await expect(page.getByRole('heading', { name: '没有找到匹配的项目' })).toBeVisible();
  await page.getByRole('button', { name: '清除筛选' }).click();
  await expect(page.locator('.project-card')).toHaveCount(projectCount);
  await page.getByRole('button', { name: '列表视图' }).click();
  await expect(page.locator('.project-card img')).toHaveCount(0);
  await page.getByRole('link', { name: /实用工具.*JSON 格式化/ }).click();
  await expect(page.locator('.cm-editor')).toBeVisible();
});

test('changes and restores the wireframe parameters', async ({ page }) => {
  await page.goto('/');
  await page.locator('.project-card').filter({ hasText: '线框地形' }).click();
  const height = page.getByRole('slider', { name: '高度' });
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect(page.locator('.terrain-view img')).toHaveCount(0);
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  const initial = await pixels();
  await height.focus();
  await height.press('End');
  await expect(height).toHaveValue('90');
  await expect.poll(pixels).not.toBe(initial);
  await page.getByRole('button', { name: '恢复默认' }).click();
  await expect.poll(pixels).toBe(initial);
});

test('can navigate on mobile and keep the selected theme', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const root = page.locator('html');
  expect(await root.evaluate((el) => el.scrollWidth)).toBe(
    await root.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
  );
  await page.getByLabel('外观设置').click();
  await page.getByRole('button', { name: '深色', exact: true }).click();
  await page
    .getByRole('navigation', { name: '移动端导航' })
    .getByRole('link', { name: '资源导航' })
    .click();
  await expect(page.getByRole('heading', { name: /资源导航/, level: 1 })).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: '移动端导航' }).getByRole('link', { name: '资源导航' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: /MDN Web Docs/ })).toHaveAttribute(
    'href',
    'https://developer.mozilla.org/zh-CN/',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations)).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('lists openable projects and resources in static HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await page
      .getByRole('region', { name: '项目选集' })
      .getByRole('link', { name: /交互实验.*渐变实验室/ })
      .click();
    await expect(page.getByRole('heading', { level: 1, name: '渐变实验室' })).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: '项目库' }).click();
    await expect(page.getByRole('heading', { level: 1, name: '项目库' })).toBeVisible();
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '资源导航' })
      .click();
    await expect(page.getByRole('link', { name: /Svelte Playground/ })).toBeVisible();
  });
});

test('global search opens from the JSON editor', async ({ page }) => {
  await page.goto('/tools/json/');
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: '搜索工作台' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('searchbox')).toBeFocused();
});

test('global search opens from a tool, supports keyboard selection and restores focus on Escape', async ({
  page,
}) => {
  await page.goto('/lab/css/');
  const trigger = page.getByRole('button', { name: '搜索整个工作台' });
  await trigger.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: '搜索工作台' });
  const field = dialog.getByRole('searchbox');
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-style', 'none');
  const surface = dialog.locator('.search-field');
  const focusedBorder = await surface.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(focusedBorder).not.toBe('rgba(0, 0, 0, 0)');
  await field.fill('浏览器 API');
  await expect(dialog.getByRole('link', { name: /MDN Web Docs/ })).toBeVisible();
  await field.press('ArrowDown');
  await expect(dialog.getByRole('link', { name: /MDN Web Docs/ })).toBeFocused();
  await expect(surface).not.toHaveCSS('border-top-color', focusedBorder);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await field.fill('JSONC schema');
  await field.press('Enter');
  await expect(page.locator('.cm-editor')).toBeVisible();
  await expect(dialog).toBeHidden();
});

test('library scopes can be shared, bookmarks persist, and no-match searches can recover', async ({
  page,
}) => {
  await page.goto('/resources/?group=design');
  const nav = page.getByRole('navigation', { name: '资源分类' });
  await expect(nav.getByRole('link', { name: /设计参考/ })).toHaveAttribute('aria-current', 'true');
  const save = page.getByRole('button', {
    name: '收藏 Apple 设计指南',
    exact: true,
  });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await nav.getByRole('link', { name: /我的收藏/ }).click();
  await expect(page).toHaveURL(/group=saved/);
  await page.reload();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.resource-card')).toHaveCount(1);
  const field = page.getByRole('searchbox', { name: '在资源库中搜索' });
  await field.fill('missing-resource-123');
  await expect(page.getByRole('heading', { name: '没有找到匹配的资源' })).toBeVisible();
  await page.getByRole('button', { name: '清空资源搜索' }).click();
  await save.focus();
  await save.press('Space');
  await expect(page.getByRole('link', { name: '浏览全部资源' })).toBeFocused();
  await expect(page.getByRole('heading', { name: '收藏夹还是空的' })).toBeVisible();
  await page.getByRole('link', { name: '浏览全部资源' }).click();
  await expect(page.getByRole('heading', { name: 'MDN Web Docs' })).toBeVisible();
});

test('system appearance tracks live changes and a manual preference survives reload', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveAttribute('data-theme', 'dark');
  const appearance = page.getByLabel('外观设置');
  await appearance.click();
  await page.getByRole('button', { name: '浅色', exact: true }).click();
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await appearance.click();
  await page.getByRole('button', { name: '跟随系统' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});
