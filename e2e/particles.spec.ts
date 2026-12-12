import { expect, type Locator, test } from '@playwright/test';

function frameHash(frame: Locator) {
  return frame.evaluate(async (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    if (!data.some((value, i) => i % 4 !== 3 && value > 160)) return 'blank';
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data))).join('-');
  });
}

test('the paused frame responds to field controls, pointer and keyboard and exports to PNG', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/particles/');
  const play = page.getByRole('button', { name: '播放', exact: true });
  await expect(play).toBeVisible();
  const frame = page.locator('main canvas');
  const fingerprint = () => frameHash(frame);
  const start = await fingerprint();
  expect(start).not.toBe('blank');
  await page.getByRole('radio', { name: '极光' }).check();
  await expect.poll(fingerprint).not.toBe(start);
  const aurora = await fingerprint();
  await frame.click({ position: { x: 60, y: 50 } });
  await expect.poll(fingerprint).not.toBe(aurora);
  const touched = await fingerprint();
  await page.getByRole('button', { name: '移动涡心' }).press('ArrowRight');
  await expect.poll(fingerprint).not.toBe(touched);
  const moved = await fingerprint();
  await page.getByRole('slider', { name: '拖尾长度' }).press('End');
  await expect.poll(fingerprint).not.toBe(moved);
  await page.getByRole('button', { name: '恢复默认' }).click();
  await expect.poll(fingerprint).toBe(start);
  await play.click();
  await expect.poll(fingerprint).not.toBe(start);
  await page.getByRole('button', { name: '暂停', exact: true }).click();
  const paused = await fingerprint();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载 PNG' }).click();
  const stream = await (await download).createReadStream();
  const bytes: Buffer[] = [];
  for await (const chunk of stream) bytes.push(chunk);
  const png = Buffer.concat(bytes);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual(
    await frame.evaluate((el: HTMLCanvasElement) => [el.width, el.height]),
  );
  expect(await fingerprint()).toBe(paused);
});

test('a failed PNG export leaves the particle controls usable', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = (callback) => callback(null);
  });
  await page.goto('/lab/particles/');
  const download = page.getByRole('button', { name: '下载 PNG' });
  await download.click();
  await expect(page.getByText('生成图片失败，请重试')).toBeVisible();
  await expect(download).toBeEnabled();
});

test.describe('compact field', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 780 } });

  test('a touch positions the focus and enlarged controls stay in the viewport', async ({
    page,
  }) => {
    await page.goto('/lab/particles/');
    const field = page.getByRole('button', { name: '移动涡心' });
    const frame = field.locator('canvas');
    const initial = await frameHash(frame);
    await field.tap({ position: { x: 50, y: 45 } });
    await expect.poll(() => frameHash(frame)).not.toBe(initial);
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.getByRole('radio', { name: '焰羽' }).tap();
    await expect(page.getByRole('radio', { name: '焰羽' })).toBeChecked();
  });
});
