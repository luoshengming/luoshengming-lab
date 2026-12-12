import { expect, test } from '@playwright/test';
import { doubleText } from './text-size.ts';

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test('keeps each control in place across routes, search and appearance', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/about/');
  // Keep the two routes on opposite sides of the scrolling threshold as content grows.
  await page.addStyleTag({
    content: '#main { min-height: 0 } #main:has(.home) { min-height: 120vh }',
  });
  const nav = page.getByRole('navigation', { name: '主导航', exact: true });
  const trigger = page.getByRole('button', { name: /搜索整个工作台/ });
  await expect(trigger).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const positions = () =>
    page
      .locator('.site-toolbar .brand, .desktop-nav a, .search-trigger, .site-toolbar summary')
      .evaluateAll((items) =>
        items.map((item) => {
          const { x, y, width, height } = item.getBoundingClientRect();
          return { x, y, width, height };
        }),
      );
  const original = await positions();
  await nav.getByRole('link', { name: '工作台' }).click();
  await expect(nav.getByRole('link', { name: '工作台' })).toHaveAttribute('aria-current', 'page');
  const longPage = await positions();
  await trigger.click();
  await expect(page.getByRole('searchbox', { name: '搜索项目与资源' })).toBeFocused();
  expect(await positions()).toEqual(longPage);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(await positions()).toEqual(longPage);
  expect(longPage).toEqual(original);
  for (const name of ['资源导航', '项目库', '关于']) {
    const link = nav.getByRole('link', { name });
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'page');
    expect(await positions()).toEqual(original);
  }
  const appearance = page.getByLabel('外观设置');
  await appearance.click();
  await expect(page.getByRole('group', { name: '外观' })).toBeVisible();
  expect(await positions()).toEqual(original);
});

test('shows the skip link above the toolbar on first Tab', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('外观设置')).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: '跳到主要内容' });
  await expect(skip).toBeFocused();
  expect(
    await skip.evaluate((link) => {
      const { x, y, width, height } = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    }),
  ).toBe(true);
  await skip.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('moves from appearance to search without leaving a menu behind', async ({ page }) => {
  await page.goto('/');
  const appearance = page.getByLabel('外观设置');
  await appearance.click();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '跟随系统' })).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: '外观' })).toBeHidden();
  await expect(appearance).toBeFocused();
});

test('refines and clears a scrolled search without losing the input', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.getByRole('button', { name: /搜索整个工作台/ }).click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('searchbox');
  await input.press('ArrowUp');
  await expect(dialog.getByRole('link').last()).toBeFocused();
  await input.fill('e');
  await expect(dialog.getByRole('link').first()).toBeInViewport();
  await input.fill('JSONC');
  await expect(dialog.getByRole('link')).toHaveCount(1);
  await dialog.getByRole('button', { name: '清空搜索' }).click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(dialog.getByRole('link').first()).toBeInViewport();
});

test('keeps the tablet toolbar usable at twice the default text size', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await doubleText(page, '/');
  await expect(page.getByLabel('外观设置')).toBeInViewport({ ratio: 1 });
  const tabs = page.getByRole('navigation', { name: '移动端导航' });
  await expect(tabs).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        const footer = document.querySelector('.footer-sites');
        const bar = document.querySelector('.mobile-tabs');
        return !!(
          bar &&
          footer &&
          footer.getBoundingClientRect().bottom <= bar.getBoundingClientRect().top
        );
      }),
    )
    .toBe(true);
});
