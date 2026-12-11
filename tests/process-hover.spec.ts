import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("More Work reveals an orange band without moving or hiding the existing content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1440, 1920]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".process").scrollIntoViewIfNeeded();
    const rows = page.locator(".process li");
    await expect(rows).toHaveCount(4);
    for (const row of await rows.all()) await expect(row).toHaveCSS("transform", "none");
    const layout = () => page.locator(".process, .process ol, .process li, .process h4, .process li > p").evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }));
    const before = await layout();
    const band = (row: ReturnType<typeof rows.nth>) => row.evaluate((node) => {
      const style = getComputedStyle(node, "::before");
      return { opacity: style.opacity, scale: new DOMMatrixReadOnly(style.transform).a, color: style.backgroundColor, width: parseFloat(style.width) };
    });
    for (const [index, row] of (await rows.all()).entries()) {
      await expect.poll(async () => (await band(row)).opacity).toBe("0");
      await row.hover();
      const scales = await row.evaluate(async (node) => {
        const values: number[] = [];
        for (let frame = 0; frame < 8; frame++) {
          await new Promise(requestAnimationFrame);
          values.push(new DOMMatrixReadOnly(getComputedStyle(node, "::before").transform).a);
        }
        return values;
      });
      expect(scales.some((scale) => scale > 0.5 && scale < 1)).toBe(true);
      await expect.poll(async () => (await band(row)).scale).toBe(1);
      expect(await band(row)).toEqual({ opacity: "1", scale: 1, color: "rgb(255, 132, 0)", width });
      await expect(row.locator("h4")).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(row.locator("p")).toBeVisible();
      expect(await layout()).toEqual(before);
      if (index === 1) await page.screenshot({ path: `qa/screenshots/more-work-hover-${width}.png` });
      await page.locator(".process > h3").hover();
      await expect.poll(async () => (await band(row)).opacity).toBe("0");
    }
    await page.locator(".process > h3 a").focus();
    await page.keyboard.press("Tab");
    await expect(rows.first()).toBeFocused();
    await expect.poll(async () => (await band(rows.first())).scale).toBe(1);
    expect(await layout()).toEqual(before);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await rows.first().evaluate((node) => parseFloat(getComputedStyle(node, "::before").transitionDuration))).toBeLessThanOrEqual(0.001);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("More Work keeps its original readable layout on touch screens", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 932 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.locator(".process").scrollIntoViewIfNeeded();
    for (const row of await page.locator(".process li").all()) await expect(row.locator("p")).toBeVisible();
    const first = page.locator(".process li").first();
    await first.tap();
    expect(await first.evaluate((node) => getComputedStyle(node, "::before").opacity)).toBe("0");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});
