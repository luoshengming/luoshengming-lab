import { expect, test } from '@playwright/test';

test('edits both colors, repairs contrast, and recovers from invalid input', async ({ page }) => {
  await page.goto('/tools/color/');
  const ink = page.getByRole('textbox', { name: '前景色', exact: true });
  const surface = page.getByRole('textbox', { name: '背景色', exact: true });
  const ratio = page.getByLabel('文字对比度', { exact: true });
  await ink.fill('hsl(240 100% 50%)');
  await surface.fill('rgb(255,255,255)');
  await expect(ratio).toHaveText('8.59:1');
  await page.getByRole('button', { name: '交换前景与背景' }).click();
  await expect(ink).toHaveValue('rgb(255,255,255)');
  await expect(surface).toHaveValue('hsl(240 100% 50%)');
  await ink.fill('#00f');
  await expect(ratio).toHaveText('1.00:1');
  await page.getByRole('button', { name: /应用建议前景色/ }).press('Enter');
  await expect(page.getByText('正文 AA 通过', { exact: true })).toBeVisible();
  await surface.fill('#ffcc');
  await expect(surface).toHaveAttribute('aria-invalid', 'true');
  await expect(ratio).toHaveCount(0);
  await expect(page.getByRole('button', { name: '复制 CSS' })).toBeDisabled();
  await surface.fill('#fff');
  await ink.fill('#000');
  await expect(ratio).toHaveText('21.00:1');
  await expect(page.getByRole('button', { name: '复制 CSS' })).toBeEnabled();
});

test('copies the active palette and keeps entered values out of persistent storage', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    });
  });
  await page.goto('/tools/color/');
  await page.getByRole('textbox', { name: '前景色', exact: true }).fill('#813ABA');
  await page.getByRole('textbox', { name: '背景色', exact: true }).fill('#fefefe');
  await page.getByRole('button', { name: '复制 CSS' }).click();
  const css = await page.locator('body').getAttribute('data-copied');
  expect(css).toContain('--ink: #813ABA;');
  expect(css).toContain('--surface: #FEFEFE;');
  expect(css?.match(/--tone-/g)).toHaveLength(9);
  await page.getByRole('button', { name: '复制色阶' }).click();
  const tones = await page.locator('body').getAttribute('data-copied');
  expect(tones?.match(/#[0-9A-F]{6}/g)).toEqual(css?.match(/#[0-9A-F]{6}/g)?.slice(2));
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toMatch(
    /813aba/i,
  );
  await page.reload();
  await expect(page.getByRole('textbox', { name: '前景色', exact: true })).not.toHaveValue(
    '#813ABA',
  );
});

test('low-contrast suggestions and expanded CSS fit on a narrow screen with enlarged text', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/tools/color/');
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  await page.getByRole('textbox', { name: '前景色', exact: true }).fill('rgb(103 123 117)');
  await page.getByRole('textbox', { name: '背景色', exact: true }).fill('#fff');
  await expect(page.getByRole('button', { name: /应用建议前景色/ })).toBeVisible();
  await page.getByText('查看 CSS 变量').click();
  await expect(page.locator('main pre')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
