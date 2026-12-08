import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("renders the lab home page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test("opens the JSON tool", async ({ page }) => {
  await page.goto("/tools/json/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".cm-editor")).toBeVisible();
});

test("JSON tool has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/tools/json/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test("CSS lab has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/lab/css/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});
