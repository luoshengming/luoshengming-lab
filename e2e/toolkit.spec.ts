import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('custom shortcuts are ordered, persisted and resettable', async ({ page }) => {
  await page.goto('/');
  const shelf = page.getByRole('region', { name: '我的工具' });
  await expect(shelf.getByRole('link', { name: /正则调试/ })).toBeVisible();
  await shelf.getByRole('button', { name: '自定义' }).click();
  const picker = page.getByRole('dialog', { name: '自定义工具' });
  await picker.getByRole('checkbox', { name: '时间戳转换' }).uncheck();
  await picker.getByRole('checkbox', { name: '粒子流场' }).check();
  await picker.getByRole('button', { name: '完成' }).click();
  await page.reload();
  await expect(shelf.getByRole('link', { name: /粒子流场/ })).toBeVisible();
  await expect(shelf.getByRole('link', { name: /时间戳转换/ })).toHaveCount(0);
  await shelf.getByRole('button', { name: '自定义' }).click();
  await picker.getByRole('button', { name: '恢复默认' }).click();
  await picker.getByRole('button', { name: '完成' }).click();
  await expect(shelf.getByRole('link', { name: /时间戳转换/ })).toBeVisible();
});

test('converts an instant, compares zones and recovers from invalid dates', async ({ page }) => {
  await page.goto('/tools/time/');
  const input = page.getByRole('textbox', { name: '时间戳或日期' });
  await input.fill('0');
  await expect(page.getByText('1970-01-01T00:00:00.000Z')).toBeVisible();
  await page.getByRole('slider', { name: '推移小时' }).press('ArrowRight');
  await expect(page.getByText('1970-01-01T01:00:00.000Z')).toBeVisible();
  await input.fill('2025-02-29T00:00:00Z');
  await expect(page.getByRole('alert')).toContainText('日期不存在');
  await input.fill('2026-12-12T09:30:00+08:00');
  await expect(page.getByText('2026-12-12T01:30:00.000Z')).toBeVisible();
  await page.getByRole('button', { name: '毫秒', exact: true }).click();
  await input.fill('1');
  await expect(page.getByText('1970-01-01T00:00:00.001Z')).toBeVisible();
});

test('codec makes UTF-8 bytes inspectable and can recover from failed clipboard access', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('denied');
        },
      },
    }),
  );
  await page.goto('/tools/codec/');
  const input = page.getByRole('textbox', { name: '输入', exact: true });
  const output = page.getByRole('textbox', { name: '输出', exact: true });
  await input.fill('🌠');
  await expect(output).toHaveValue('8J+MoA==');
  await expect(page.getByText('F0 9F 8C A0', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '交换并反向转换' }).click();
  await expect(output).toHaveValue('🌠');
  await page.getByRole('button', { name: '复制结果' }).click();
  await expect(page.getByRole('textbox', { name: '待复制内容' })).toHaveValue('🌠');
  await page.keyboard.press('Escape');
  await input.fill('???');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(output).toHaveValue('');
});

for (const path of ['time', 'codec', 'color', 'regex']) {
  test(`accessibility for ${path}`, async ({ page }) => {
    await page.goto(`/tools/${path}/`);
    await expect(page.locator('main h1')).toBeVisible();
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations).toEqual([]);
  });
}

test('plain JSON stays light and loads a validator only on demand', async ({ page }) => {
  const workers: string[] = [];
  page.on('worker', (w) => workers.push(w.url()));
  await page.goto('/tools/json/');
  await page.getByRole('textbox', { name: 'JSON 输入' }).fill('{"name": "Lab"}');
  await expect(page.getByRole('region', { name: '格式化结果' })).toContainText('Lab');
  expect(workers.some((url) => url.includes('json-analysis'))).toBe(false);
  await page.getByText('JSON Schema 校验', { exact: true }).click();
  await page.getByRole('switch', { name: '启用 Schema 校验' }).click();
  await expect(page.getByText(/缺少必填字段 stack/)).toBeVisible();
  await page.getByRole('textbox', { name: 'JSON 输入' }).fill('{"name":"Lab","stack":[]}');
  await expect(page.getByText('校验通过', { exact: true })).toBeVisible();
});

test('JSON Schema still works without web workers', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'Worker', { value: undefined }));
  await page.goto('/tools/json/');
  await page.getByText('JSON Schema 校验', { exact: true }).click();
  await page.getByRole('switch', { name: '启用 Schema 校验' }).click();
  await expect(page.getByText('校验通过', { exact: true })).toBeVisible();
});

test('a late worker startup error cannot strand later JSON edits', async ({ page }) => {
  await page.addInitScript(() => {
    class FailedWorker {
      onerror?: () => void;
      constructor() {
        window.addEventListener('lab-test-worker-error', () => this.onerror?.(), { once: true });
      }
      postMessage() {
        document.body.dataset.attempted = 'true';
      }
      terminate() {}
    }
    Object.defineProperty(window, 'Worker', { value: FailedWorker });
  });
  await page.goto('/tools/json/');
  await page.getByText('JSON Schema 校验', { exact: true }).click();
  const validator = page.getByRole('switch', { name: '启用 Schema 校验' });
  await validator.click();
  await expect(page.locator('body')).toHaveAttribute('data-attempted', 'true');
  await validator.click();
  await expect(validator).not.toBeChecked();
  await page.evaluate(() => window.dispatchEvent(new Event('lab-test-worker-error')));
  await page.getByRole('textbox', { name: 'JSON 输入' }).fill('{"name":"new draft"}');
  await validator.click();
  await expect(page.getByText(/缺少必填字段 stack/)).toBeVisible();
  await expect(page.getByRole('region', { name: '格式化结果' })).toContainText('new draft');
});

test('oversized hex output stays copyable without replacing the original input', async ({
  page,
}) => {
  await page.goto('/tools/codec/');
  await page.getByRole('button', { name: '十六进制', exact: true }).click();
  const input = page.getByRole('textbox', { name: '输入', exact: true });
  await input.fill('测'.repeat(60000));
  await expect(page.getByRole('button', { name: '交换并反向转换' })).toBeDisabled();
  await expect(page.getByText(/结果超出/)).toBeVisible();
  await expect(page.getByRole('button', { name: '复制结果' })).toBeEnabled();
  expect((await input.inputValue()).length).toBe(60000);
  expect((await page.getByRole('textbox', { name: '输出', exact: true }).inputValue()).length).toBe(
    539999,
  );
});
