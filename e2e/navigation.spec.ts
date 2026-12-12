import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { resources } from '../src/lib/resources.ts';
import { doubleText } from './text-size.ts';

test('search prioritizes a project name over an incidental keyword and finds site pages', async ({
  page,
}) => {
  await page.goto('/');
  const open = page.getByRole('button', { name: /搜索整个工作台/ });
  await open.click();
  const dialog = page.getByRole('dialog', { name: '搜索工作台' });
  const input = dialog.getByRole('searchbox');
  await input.fill('配色');
  await expect(dialog.getByRole('link').first()).toContainText('配色工作室');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/tools\/color\/$/);
  await open.click();
  await input.fill('项目库');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('the search shortcut never stacks a second modal over customization', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '自定义' }).click();
  await expect(page.getByRole('dialog', { name: '自定义工具' })).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('resource counts reflect search, and scope changes bring the results back into view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 510 });
  await page.goto('/resources/');
  const nav = page.getByRole('navigation', { name: '资源分类' });
  const field = page.getByRole('searchbox', { name: '在资源库中搜索' });
  await field.fill('MDN');
  await expect(nav.getByRole('link', { name: /开发文档/ })).toContainText('1');
  await field.clear();
  await page.evaluate(() => window.scrollTo({ top: 620, behavior: 'instant' }));
  await nav.getByRole('link', { name: /设计参考/ }).click();
  await expect(page).toHaveURL(/group=design/);
  await expect(page.getByRole('heading', { name: /设计参考/ })).toBeInViewport({ ratio: 1 });
});

for (const width of [1280, 320]) {
  test(`quick navigation reaches all projects and resource groups at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 680 });
    await page.goto('/lab/css/');
    const trigger = page.getByRole('button', { name: '快捷导航' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('link', { name: /粒子流场/ })).toBeVisible();
    await expect(dialog.locator('a[aria-current=page]')).toContainText('渐变实验室');
    const routes = ['tools', 'lab'].flatMap((folder) =>
      readdirSync(`src/routes/${folder}`, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => `/${folder}/${e.name}/`),
    );
    const destinations = await dialog
      .locator('a[href*="/tools/"],a[href*="/lab/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(destinations.sort()).toEqual(routes.sort());
    await expect(dialog.getByRole('searchbox')).not.toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole('link', { name: /正则调试/ }).click();
    await expect(page).toHaveURL(/\/tools\/regex\/$/);
    await expect(dialog).toBeHidden();
    await trigger.click();
    await dialog.getByRole('link', { name: /开发文档/ }).click();
    await expect(page).toHaveURL(/\/resources\/\?group=development/);
    await expect(page.locator('.resource-card')).toHaveCount(
      resources.filter((r) => r.category === 'development').length,
    );
  });
}

test('the hero changes the actual composition without autoplay under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const slider = page.getByRole('slider', { name: '光轨相位' });
  await expect(slider).toBeVisible();
  await slider.press('ArrowRight');
  const phase = await slider.inputValue();
  await page.getByRole('link', { name: '开始创作' }).click();
  await expect(page).toHaveURL(new RegExp(`phase=${phase}&`));
  await expect(page.getByRole('slider', { name: '光轨相位' })).toHaveValue(phase);
});

test('jumping to a resource category starts fresh and Back restores the previous filter', async ({
  page,
}) => {
  await page.goto('/resources/');
  const field = page.getByRole('searchbox', { name: '在资源库中搜索' });
  await field.fill('MDN');
  await page.getByRole('button', { name: '列表视图' }).click();
  await page.getByRole('button', { name: '快捷导航' }).click();
  await page.getByRole('dialog').getByRole('link', { name: '设计参考' }).click();
  await expect(page).toHaveURL(/group=design/);
  await expect(field).toHaveValue('');
  await expect(page.locator('.resource-card')).toHaveCount(
    resources.filter((r) => r.category === 'design').length,
  );
  await page.goBack();
  await expect(field).toHaveValue('MDN');
  await expect(page.getByRole('button', { name: '列表视图' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.resource-card')).toHaveCount(1);
});

test('a mobile visitor can open favorites and return to all resources', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/resources/');
  await page.getByRole('button', { name: '收藏 Apple 设计指南' }).click();
  await page.getByRole('link', { name: /我的收藏 1/ }).click();
  await expect(page.locator('.resource-card')).toHaveCount(1);
  await page.getByRole('link', { name: /返回全部资源/ }).click();
  await expect(page.locator('.resource-card')).toHaveCount(resources.length);
});

test('pausing the hero freezes the composition and Enter opens that frame', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: '光轨相位' });
  const initial = await slider.inputValue();
  await page.getByRole('button', { name: '播放光轨' }).click();
  await expect(slider).not.toHaveValue(initial);
  await page.getByRole('button', { name: '暂停光轨' }).click();
  const paused = await slider.inputValue();
  await page.getByRole('link', { name: '开始创作' }).press('Enter');
  await expect(page).toHaveURL(/\/lab\/trails\/#/);
  await expect(page.getByRole('slider', { name: '光轨相位' })).toHaveValue(paused);
});

test('widening an empty scope keeps the keyword that produced matches elsewhere', async ({
  page,
}) => {
  await page.goto('/resources/?group=design');
  const field = page.getByRole('searchbox', { name: '在资源库中搜索' });
  await field.fill('MDN');
  await page.getByRole('link', { name: '在全部资源中搜索' }).click();
  await expect(page).toHaveURL(/\/resources\/$/);
  await expect(page.locator('.resource-card')).toHaveCount(1);
  await expect(field).toHaveValue('MDN');
  await expect(page.locator('.resource-card')).toContainText('MDN Web Docs');
});

test('the launcher and results fit a narrow screen with double-size text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await doubleText(page, '/');
  await page.getByRole('button', { name: '快捷导航' }).click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('searchbox');
  await expect(dialog.getByRole('link', { name: /光轨壁纸/ })).toBeAttached();
  for (const query of ['', 'CSS', 'MDN', '未找到 abc']) {
    await input.fill(query);
    await expect(dialog.getByRole('button', { name: '关闭搜索' })).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() =>
        dialog.evaluate((d) =>
          [d, ...d.querySelectorAll('.results')].map((el) => el.scrollWidth - el.clientWidth),
        ),
      )
      .toEqual([0, 0]);
  }
});

test('the compact category picker keeps keyboard focus on successive changes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/resources/');
  const select = page.getByRole('combobox', { name: /资源分类/ });
  await select.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page).toHaveURL(/group=saved/);
  await expect(page.getByRole('link', { name: '返回全部资源，已收藏 0 项' })).not.toHaveAttribute(
    'aria-current',
  );
  await expect(select).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page).toHaveURL(/group=design/);
  await expect(select).toBeFocused();
});
