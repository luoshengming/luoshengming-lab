import { expect, type Page } from '@playwright/test';

const configured = new WeakSet<Page>();

// Chromium supports a browser font preference. WebKit's test driver exposes
// only page styles, so apply a user-size override after each full navigation.
export async function doubleText(page: Page, path: string) {
  const chromium = page.context().browser()?.browserType().name() === 'chromium';
  if (chromium && !configured.has(page)) {
    const session = await page.context().newCDPSession(page);
    await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 32 } });
    // Detaching resets Page.setFontSizes. Playwright closes it with the page.
    configured.add(page);
  }
  await page.goto(path);
  if (!chromium) await page.addStyleTag({ content: 'html {font-size:200%}' });
  await expect(page.locator('html')).toHaveCSS('font-size', '32px');
}
