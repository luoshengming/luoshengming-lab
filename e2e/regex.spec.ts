import { expect, test } from '@playwright/test';

test('inspects groups, edits flags and copies the complete replacement locally', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value;
        },
      },
    }),
  );
  await page.goto('/tools/regex/');
  await expect(page.getByRole('heading', { level: 1, name: '正则调试' })).toBeVisible();
  const pattern = page.getByRole('textbox', { name: '正则表达式' });
  const input = page.getByRole('textbox', { name: '测试文本' });
  await pattern.fill('(?<id>abc)-(\\d+)');
  await input.fill('abc-4 abc-9 private-draft-123');
  await page.getByRole('textbox', { name: '替换文本' }).fill('$2.$<id>');
  const hits = page.getByRole('region', { name: '匹配高亮' }).locator('mark');
  await expect(hits).toHaveText(['abc-4', 'abc-9']);
  await page.getByRole('button', { name: '下一处匹配' }).press('Enter');
  const groups = page.getByRole('region', { name: '匹配详情' });
  await expect(groups).toContainText('[6, 11)');
  await expect(groups).toContainText('$<id>');
  const output = page.getByRole('region', { name: '替换预览' });
  await expect(output).toHaveText('4.abc 9.abc private-draft-123');
  await page.getByRole('button', { name: '复制替换结果' }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied',
    '4.abc 9.abc private-draft-123',
  );
  const global = page.getByRole('button', { name: /g 全局/ });
  await global.press('Space');
  await expect(global).toHaveAttribute('aria-pressed', 'false');
  await expect(output).toHaveText('4.abc abc-9 private-draft-123');
  await pattern.fill('(');
  await expect(page.getByText(/请检查表达式/)).toBeVisible();
  await expect(page.getByRole('button', { name: '复制替换结果' })).toBeDisabled();
  await page.getByRole('combobox', { name: '载入示例' }).selectOption({ label: '零宽断言' });
  await expect(hits).toHaveCount(2);
  await expect(page.locator('mark.empty')).toHaveCount(2);
  await page.getByRole('button', { name: '撤销载入' }).click();
  await expect(input).toHaveValue('abc-4 abc-9 private-draft-123');
  expect(
    await page.evaluate(() =>
      JSON.stringify([location.href, Object.entries(localStorage), Object.entries(sessionStorage)]),
    ),
  ).not.toContain('private-draft-123');
});

test('wraps long captures on a narrow dark display and rejects partial output', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/tools/regex/');
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  const pattern = page.getByRole('textbox', { name: '正则表达式' });
  await pattern.fill('(?<longNamedGroup>a+)');
  await page.getByRole('textbox', { name: '测试文本' }).fill('a'.repeat(250));
  await expect(page.getByRole('region', { name: '匹配详情' })).toContainText('[0, 250)');
  const root = page.locator('html');
  expect(await root.evaluate((el) => el.scrollWidth)).toBe(
    await root.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
  );
  await pattern.fill('.');
  await expect(page.getByText(/仅显示前 200 处匹配/)).toBeVisible();
  await expect(page.getByRole('button', { name: '复制替换结果' })).toBeDisabled();
});

test('keeps editing available if workers are unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'Worker', { value: undefined }));
  await page.goto('/tools/regex/');
  await expect(page.getByText(/当前环境无法启动/)).toBeVisible();
  await expect(page.getByRole('textbox', { name: '正则表达式' })).toBeEditable();
  await expect(page.getByRole('button', { name: '复制替换结果' })).toBeDisabled();
});

test('stops a stalled evaluation and can run the next expression', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      private stalled = false;
      postMessage(message: unknown) {
        if (
          typeof message === 'object' &&
          message !== null &&
          'pattern' in message &&
          message.pattern === 'stall'
        ) {
          this.stalled = true;
          return;
        }
        super.postMessage(message);
      }
      terminate() {
        if (this.stalled) document.body.dataset.terminated = 'true';
        super.terminate();
      }
    };
  });
  await page.goto('/tools/regex/');
  const pattern = page.getByRole('textbox', { name: '正则表达式' });
  await pattern.fill('stall');
  await expect(page.getByText(/匹配超时/)).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-terminated', 'true');
  await pattern.fill('\\d{4}');
  await expect(
    page.getByRole('region', { name: '匹配高亮' }).locator('mark').first(),
  ).toBeVisible();
});
