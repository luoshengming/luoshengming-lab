import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";
import { preview } from "vite";

test("the static export works on its configured mount", async (t) => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const manifest = JSON.parse(
    await readFile(
      new URL("../build/manifest.webmanifest", import.meta.url),
      "utf8",
    ),
  );
  const server = await preview({
    root,
    configFile: false,
    base: manifest.scope,
    appType: "mpa",
    build: { outDir: "build" },
    preview: { host: "127.0.0.1", port: 0 },
  });
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const url = new URL(
    manifest.scope,
    `http://127.0.0.1:${server.httpServer.address().port}`,
  );

  await t.test(
    "a nested missing link offers a working home link without JavaScript",
    async () => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await context.newPage();
        // GitHub Pages serves 404.html at the originally requested URL.
        const errorHtml = await readFile(
          new URL("../build/404.html", import.meta.url),
          "utf8",
        );
        const missing = new URL("unknown/nested/page", url).href;
        await page.route(missing, (route) =>
          route.fulfill({
            status: 404,
            contentType: "text/html",
            body: errorHtml,
          }),
        );
        const response = await page.goto(missing);
        assert.equal(response.status(), 404);
        await expect(
          page.getByRole("heading", { name: "没有找到这个页面" }),
        ).toBeVisible();
        await page.getByRole("link", { name: "返回工作台" }).click();
        await expect(page).toHaveURL(url.href);
      } finally {
        await context.close();
      }
    },
  );

  await t.test(
    "internal links keep the trailing-slash URLs served offline",
    async () => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await context.newPage();
        await page.goto(url.href);
        const hrefs = await page
          .locator(`a[href^="${manifest.scope}"]`)
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute("href") ?? ""),
          );
        assert.ok(hrefs.length > 0);
        const withoutSlash = hrefs.filter(
          (href) => !new URL(href, url).pathname.endsWith("/"),
        );
        assert.deepEqual(withoutSlash, []);
      } finally {
        await context.close();
      }
    },
  );

  await t.test(
    "reloads a controlled page when a new service worker takes over",
    async () => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await page.goto(url.href);
        await page.waitForFunction(
          () => !!navigator.serviceWorker.controller,
          undefined,
          { timeout: 20000 },
        );
        await page.reload();
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        const navigated = page.waitForEvent("framenavigated", {
          predicate: (frame) => frame === page.mainFrame(),
        });
        await page.evaluate(() =>
          navigator.serviceWorker.dispatchEvent(new Event("controllerchange")),
        );
        await navigated;
        await expect(
          page.getByRole("heading", { name: "探索工作台", level: 1 }),
        ).toBeVisible();
      } finally {
        await context.close();
      }
    },
  );

  await t.test(
    "offline deep links retain their route, query and tool interaction",
    async () => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await page.goto(url.href);
        await page.waitForFunction(
          () => !!navigator.serviceWorker.controller,
          undefined,
          { timeout: 20000 },
        );
        await context.setOffline(true);
        for (const [route, title] of [
          ["projects/", "项目库"],
          ["resources/?group=design", "资源导航"],
          ["about/", "关于工作台"],
          ["lab/terrain/", "线框地形"],
          ["lab/css/", "渐变实验室"],
          ["tools/json/", "JSON 格式化"],
        ]) {
          const response = await page.goto(new URL(route, url).href);
          assert.ok(response.fromServiceWorker(), route);
          await expect(
            page.getByRole("heading", { name: title, level: 1 }),
          ).toBeVisible();
          if (route.startsWith("resources"))
            await expect(page.locator(".resource-card")).toHaveCount(4);
        }
        const editor = page.getByRole("textbox", { name: "JSON 输入" });
        await editor.fill('{"id":9007199254740993}');
        await expect(
          page.getByRole("region", { name: "格式化结果" }),
        ).toContainText("9007199254740993");
      } finally {
        await context.close();
      }
    },
  );
});
