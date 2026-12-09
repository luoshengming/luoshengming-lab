import { expect, test } from "@playwright/test";

test("narrow pages reflow at twice the browser's default text size", async ({
  page,
  browserName,
}) => {
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page);
    await session.send("Page.setFontSizes", {
      fontSizes: { standard: 32, fixed: 32 },
    });
  }
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      "/",
      "/resources/",
      "/projects/",
      "/tools/json/",
      "/lab/css/",
      "/lab/terrain/",
      "/about/",
      "/404.html",
    ]) {
      await page.goto(path);
      if (browserName !== "chromium")
        await page.addStyleTag({ content: "html { font-size: 200% }" });
      await expect(
        page.getByRole("button", { name: /搜索整个工作台/ }),
      ).toBeVisible();
      const root = page.locator("html");
      expect(await root.evaluate((el) => el.scrollWidth), path).toBe(
        await root.evaluate((el) =>
          Math.round(el.getBoundingClientRect().width),
        ),
      );
    }
  }
});

test("large documents are analyzed in a worker", async ({ page }) => {
  await page.goto("/tools/json/");
  const payload = JSON.stringify(
    Object.fromEntries(
      Array.from({ length: 4000 }, (_, index) => [
        `key_${index}`,
        "x".repeat(20),
      ]),
    ),
  );
  await page.locator(".cm-content").fill(payload);
  await expect(page.getByRole("region", { name: "格式化结果" })).toContainText(
    '"key_3999"',
    { timeout: 20000 },
  );
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((entry) => entry.name.includes("json-analysis.worker")),
    ),
  ).toBe(true);
});

test("JSON starts with optional validation and can undo a cleared draft", async ({
  page,
}) => {
  await page.goto("/tools/json/");
  const editor = page.getByRole("textbox", { name: "JSON 输入" });
  await editor.fill('{"id":9007199254740993}');
  await expect(page.getByRole("region", { name: "格式化结果" })).toContainText(
    "9007199254740993",
  );
  await page.getByRole("button", { name: "清空", exact: true }).click();
  await page.getByRole("button", { name: "撤销清空" }).click();
  await expect(editor).toHaveText(/9007199254740993/);
  await page.getByText("JSON Schema 校验", { exact: true }).click();
  await expect(
    page.getByRole("switch", { name: "启用 Schema 校验" }),
  ).not.toBeChecked();
});

test("exported CSS reproduces the preview including its light spot", async ({
  page,
}) => {
  await page.goto("/lab/css/");
  const angle = page.getByRole("slider", { name: "渐变角度" });
  await angle.press("End");
  const code = page.getByRole("region", { name: "生成的 CSS" });
  const css = await code.textContent();
  if (!css) throw new Error("The gradient tool did not produce CSS");
  const result = await page.evaluate((css) => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const doc = frame.contentDocument;
    const view = frame.contentWindow;
    if (!doc || !view) throw new Error("The CSS preview frame is missing");
    const el = doc.createElement("div");
    el.className = "surface";
    doc.body.append(el);
    const style = doc.createElement("style");
    style.textContent = css;
    doc.head.append(style);
    const sample = document.querySelector(".gradient-surface");
    if (!sample) throw new Error("The live preview is missing");
    const props = (view: Window, node: Element) => [
      view.getComputedStyle(node).backgroundImage,
      ...["content", "backgroundColor", "filter"].map((key) =>
        Reflect.get(view.getComputedStyle(node, "::after"), key),
      ),
    ];
    return {
      exported: props(view, el),
      preview: props(window, sample),
    };
  }, css);
  expect(result.exported).toEqual(result.preview);
  expect(result.exported[0]).toContain("360deg");
  expect(result.exported[3]).toContain("blur(");
});

test("returning from a project restores its search and view", async ({
  page,
}) => {
  await page.goto("/projects/");
  const search = page.getByRole("searchbox", { name: "搜索项目" });
  await search.fill("JSON");
  await page.getByRole("button", { name: "列表视图" }).click();
  await page.locator(".project-card").click();
  await expect(page.locator(".cm-editor")).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue("JSON");
  await expect(page.getByRole("button", { name: "列表视图" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("the current tab keeps its JSON draft through internal navigation without writing it to storage", async ({
  page,
}) => {
  await page.goto("/tools/json/");
  const input = page.getByRole("textbox", { name: "JSON 输入" });
  await input.fill('{"draft":"only-this-tab-88"}');
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "工作台", exact: true })
    .click();
  await page
    .locator(".project-card")
    .filter({ hasText: "JSON 格式化" })
    .click();
  await expect(input).toContainText("only-this-tab-88");
  const storage = await page.evaluate(() =>
    JSON.stringify([
      Object.entries(localStorage),
      Object.entries(sessionStorage),
    ]),
  );
  expect(storage).not.toContain("only-this-tab-88");
  await page.reload();
  await expect(input).not.toContainText("only-this-tab-88");
});

test("mobile resources can be filtered by category and domain", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/resources/");
  const scope = page.getByRole("combobox", { name: /资源分类/ });
  await scope.selectOption("development");
  await expect(page).toHaveURL(/group=development/);
  await page
    .getByRole("searchbox", { name: "在资源库中搜索" })
    .fill("developer.mozilla.org");
  await expect(page.locator(".resource-card")).toHaveCount(1);
  await expect(page.locator(".resource-card")).toContainText("MDN Web Docs");
  await page.reload();
  await expect(scope).toHaveValue("development");
});

test("manual dark appearance changes the browser chrome as well as the page", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/about/");
  await page.getByLabel("外观设置").click();
  await page.getByRole("button", { name: "深色", exact: true }).click();
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#151518",
  );
});

test("selects the generated CSS when the clipboard is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new Error("unavailable");
        },
      },
    }),
  );
  await page.goto("/lab/css/");
  await page.getByRole("button", { name: "复制 CSS" }).click();
  const css = await page
    .getByRole("region", { name: "生成的 CSS" })
    .textContent();
  await expect
    .poll(() => page.evaluate(() => window.getSelection()?.toString()))
    .toBe(css);
});

test.describe("static error page", () => {
  test.use({ javaScriptEnabled: false });
  test("gives visitors a way home when scripts are turned off", async ({
    page,
  }) => {
    await page.goto("/404.html");
    await expect(
      page.getByRole("heading", { name: "没有找到这个页面" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "返回工作台" }).click();
    await expect(
      page.getByRole("heading", { name: "探索工作台" }),
    ).toBeVisible();
  });
});
