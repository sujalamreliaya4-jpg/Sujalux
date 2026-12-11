import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("Our Work matches the supplied frame and fits desktop, tablet and phone screens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto("/our-work");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveTitle("Our Work — Sujal Amreliya");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Great design feels effortless when it works perfectly.");
    await expect(page.locator(".our-work-card")).toHaveCount(4);
    await expect(page.locator(".our-work-card a, .our-work-card button")).toHaveCount(0);
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", "http://localhost:3000/our-work");
    if (width >= 1440) {
      const inset = (width - 1440) / 2;
      for (const [selector, x, y, expectedWidth, expectedHeight] of [
        [".header", 280, 30, 880, 78],
        [".our-work-hero .badge", 604, 172, 232, 51],
        ["#our-work-title", 300, 237, 840, 116],
        [".our-work-card:nth-child(1)", 145, 409, 1150, 500],
        [".our-work-card:nth-child(2)", 145, 933, 1150, 500],
        [".our-work-card:nth-child(3)", 145, 1457, 1150, 500],
        [".our-work-card:nth-child(4)", 145, 1981, 1150, 500],
        [".social-strip", 109, 2788, 1222, 130],
      ] as const) {
        const bounds = (await page.locator(selector).boundingBox())!;
        expect(bounds.x, `${selector} left edge at ${width}`).toBeCloseTo(x + inset, 0);
        expect(bounds.y, `${selector} top edge at ${width}`).toBeCloseTo(y, 0);
        expect(bounds.width, `${selector} width at ${width}`).toBe(expectedWidth);
        expect(bounds.height, `${selector} height at ${width}`).toBe(expectedHeight);
      }
      expect((await page.locator(".footer").boundingBox())!.y).toBe(2968);
      await expect(page.locator(".desktop-nav a[aria-current='page']")).toHaveText("Our Work");
      const dot = (await page.locator(".our-work-hero .badge img").boundingBox())!;
      expect([dot.width, dot.height]).toEqual([27, 27]);
      const active = (await page.locator(".desktop-nav a[aria-current='page'] img").boundingBox())!;
      expect([active.width, active.height]).toEqual([11, 11]);
    }
    for (const selector of [".header", "#our-work-title", ".our-work-projects", ".social-strip", ".footer-content"]) {
      const bounds = (await page.locator(selector).boundingBox())!;
      expect(bounds.x, `${selector} left edge at ${width}`).toBeGreaterThanOrEqual(-1);
      expect(bounds.x + bounds.width, `${selector} right edge at ${width}`).toBeLessThanOrEqual(width + 1);
    }
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.images, (image) => {
        image.loading = "eager";
        return image.decode().catch(() => {});
      }));
    });
    expect(await page.locator("img").evaluateAll((nodes) => nodes.every((node) => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `qa/screenshots/our-work-${width}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("Our Work is reachable from every page and keeps the shared navigation usable", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 932 });
    for (const path of ["/", "/know-me", "/contact"]) {
      await page.goto(path);
      await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
      if (width < 768) await page.getByRole("button", { name: "Open navigation" }).click();
      const navigation = page.getByRole("navigation", { name: width < 768 ? "Mobile navigation" : "Main navigation", exact: true });
      await navigation.getByRole("link", { name: "Our Work", exact: true }).click();
      await expect(page).toHaveURL(/\/our-work$/);
      await expect(page.locator(".our-work-card")).toHaveCount(4);
      await expect(page.getByRole("link", { name: "Hire Me", exact: true })).toHaveAttribute("href", "/contact");
      if (width < 768) await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
    }
    await page.getByRole("link", { name: "Hire Me", exact: true }).click();
    await expect(page).toHaveURL(/\/contact$/);
  }
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.getByRole("link", { name: "MORE WORK", exact: true }).click();
  await expect(page).toHaveURL(/\/our-work$/);
  await expect(page.getByRole("link", { name: "Case Studies", exact: true })).toHaveAttribute("href", "/our-work");
  await page.goto("/sitemap.xml");
  await expect(page.locator("body")).toContainText("http://localhost:3000/our-work");
});

test("Our Work remains readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000/our-work");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".our-work-card")).toHaveCount(4);
    await expect(page.getByRole("link", { name: "Hire Me", exact: true })).toHaveAttribute("href", "/contact");
  } finally {
    await context.close();
  }
});
