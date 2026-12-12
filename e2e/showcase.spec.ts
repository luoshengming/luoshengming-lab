import { expect, test } from '@playwright/test';

test('a visitor can switch the tour, try a work, and return to the same selection', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: /作品导览/ }).click();
  await expect(page).toHaveURL(/\/about\/#tour$/);
  const tour = page.getByRole('region', { name: '作品导览' });
  const selector = tour.getByRole('button', { name: '线框地形' });
  await selector.click();
  await expect(selector).toHaveAttribute('aria-pressed', 'true');
  await expect(tour).toContainText('原始顶点');
  await tour.getByRole('link', { name: '体验线框地形' }).click();
  await expect(page.getByRole('heading', { name: '线框地形', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(selector).toHaveAttribute('aria-pressed', 'true');
});

test('copying a project entry never shares typed data, query parameters or the fragment', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('manual copy')) },
    }),
  );
  await page.goto('/tools/codec/?private=marker#example');
  await page.getByRole('textbox', { name: '输入', exact: true }).fill('not-in-the-link');
  const summary = page.locator('summary').filter({ hasText: '玩法与实现' });
  await summary.focus();
  await summary.press('Enter');
  await expect(page.getByRole('heading', { name: '设计取舍' })).toBeVisible();
  await page.getByRole('button', { name: '复制作品链接' }).click();
  await expect(page.getByRole('textbox', { name: '待复制内容' })).toHaveValue(
    new URL('/tools/codec/', page.url()).href,
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox', { name: '输入', exact: true })).toHaveValue(
    'not-in-the-link',
  );
});
