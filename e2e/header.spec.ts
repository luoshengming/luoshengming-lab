import { expect, test } from "@playwright/test";

test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test("keeps each control in place across routes, search and appearance", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/about/");
  // Keep the two routes on opposite sides of the scrolling threshold as content grows.
  await page.addStyleTag({
    content: "#main { min-height: 0 } #main:has(.home) { min-height: 120vh }",
  });
  const nav = page.getByRole("navigation", { name: "主导航", exact: true });
  const trigger = page.getByRole("button", { name: /搜索整个工作台/ });
  await expect(trigger).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const positions = () =>
    page
      .locator(
        ".site-toolbar .brand, .desktop-nav a, .search-trigger, .site-toolbar summary",
      )
      .evaluateAll((items) =>
        items.map((item) => {
          const { x, y, width, height } = item.getBoundingClientRect();
          return { x, y, width, height };
        }),
      );
  const original = await positions();
  await nav.getByRole("link", { name: "工作台" }).click();
  await expect(nav.getByRole("link", { name: "工作台" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const longPage = await positions();
  await trigger.click();
  await expect(
    page.getByRole("searchbox", { name: "搜索项目与资源" }),
  ).toBeFocused();
  expect(await positions()).toEqual(longPage);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  expect(await positions()).toEqual(longPage);
  expect(longPage).toEqual(original);
  for (const name of ["资源导航", "项目库", "关于"]) {
    const link = nav.getByRole("link", { name });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    expect(await positions()).toEqual(original);
  }
  const appearance = page.getByLabel("外观设置");
  await appearance.click();
  await expect(page.getByRole("group", { name: "外观" })).toBeVisible();
  expect(await positions()).toEqual(original);
});
