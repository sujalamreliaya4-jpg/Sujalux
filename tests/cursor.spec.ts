import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("orange cursor follows the pointer and morphs into buttons without blocking clicks", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.stack ?? error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#hero-title .text-word-inner").last()).toHaveCSS("filter", "blur(0px)");
  const root = page.locator("html");
  const follower = page.locator(".cursor-follower");
  const outline = page.locator(".cursor-outline");
  const dot = page.locator(".cursor-dot");
  await expect(dot).toHaveCSS("visibility", "hidden");
  await page.mouse.move(40, 140);
  await expect(root).toHaveClass(/has-custom-cursor/);
  await expect(dot).toHaveCSS("background-color", "rgb(255, 132, 0)");
  await expect(dot).toHaveCSS("mix-blend-mode", "normal");
  await expect(dot).toHaveCSS("pointer-events", "none");
  await expect(follower).toHaveCSS("pointer-events", "none");
  await expect(follower).toHaveCSS("mix-blend-mode", "normal");
  await expect(outline).toHaveCSS("pointer-events", "none");
  await expect(outline).toHaveCSS("border-color", "rgb(0, 0, 0)");
  await expect(root).toHaveCSS("cursor", "none");
  await page.mouse.move(300, 380);
  await expect.poll(async () => {
    const bounds = await dot.boundingBox();
    return Math.abs(bounds!.x + bounds!.width / 2 - 300) + Math.abs(bounds!.y + bounds!.height / 2 - 380);
  }).toBeLessThan(1);
  await expect(outline).toHaveCSS("width", "32px");
  await expect(follower).toHaveAttribute("data-snapped", "false");

  const snap = async (selector: string) => {
    const target = page.locator(selector);
    await target.hover();
    await expect(follower).toHaveAttribute("data-snapped", "true");
    await expect.poll(async () => {
      const button = (await target.boundingBox())!;
      const ring = (await outline.boundingBox())!;
      return Math.max(
        Math.abs(ring.width - button.width - 8), Math.abs(ring.height - button.height - 8),
        Math.abs(ring.x + ring.width / 2 - button.x - button.width / 2),
        Math.abs(ring.y + ring.height / 2 - button.y - button.height / 2),
      );
    }).toBeLessThan(3);
  };
  await snap(".hire-button");
  await expect(follower).toHaveAttribute("data-accent", "true");
  await expect(outline).toHaveCSS("border-color", "rgb(0, 0, 0)");
  await expect(dot).toHaveCSS("background-color", "rgb(255, 132, 0)");
  await mkdir("qa/screenshots", { recursive: true });
  await page.screenshot({ path: "qa/screenshots/cursor-hire-me.png", clip: { x: 250, y: 15, width: 940, height: 110 } });
  await snap(".header-brand > a");
  await expect.poll(() => outline.evaluate((node) => parseFloat(getComputedStyle(node).borderRadius))).toBeGreaterThan(30);
  await page.screenshot({ path: "qa/screenshots/cursor-logo.png", clip: { x: 250, y: 15, width: 940, height: 110 } });
  await snap(".desktop-nav a[href='/our-work']");
  await expect(follower).toHaveAttribute("data-accent", "false");
  await expect(outline).toHaveCSS("border-radius", "6px");
  await page.locator(".desktop-nav a[href='/our-work']").click();
  await expect(page).toHaveURL(/\/our-work$/);
  await expect(page.locator(".desktop-nav a[aria-current='page']")).toHaveText("Our Work");

  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.locator(".desktop-nav button:disabled").hover();
  await expect(root).not.toHaveClass(/has-custom-cursor/);
  await expect(dot).toHaveCSS("visibility", "hidden");
  await page.mouse.move(40, 140);
  await expect(root).toHaveClass(/has-custom-cursor/);
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await expect(root).not.toHaveClass(/has-custom-cursor/);
  await page.mouse.move(45, 145);
  await expect(root).toHaveClass(/has-custom-cursor/);
  await page.mouse.move(-10, -10);
  await expect(root).not.toHaveClass(/has-custom-cursor/);
  await page.mouse.move(40, 140);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).not.toHaveClass(/has-custom-cursor/);
  await expect(dot).toHaveCSS("visibility", "hidden");
  await expect(root).not.toHaveCSS("cursor", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(root).toHaveClass(/\blenis\b/);
  const edge = await page.evaluate(() => ({ x: document.documentElement.clientWidth - 2, y: 990 }));
  await page.mouse.move(edge.x, edge.y);
  await expect(root).toHaveClass(/has-custom-cursor/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("touch devices keep their native interaction without a custom cursor", async ({ browser }) => {
  const context = await browser.newContext({
    isMobile: true, hasTouch: true, viewport: { width: 430, height: 932 }, reducedMotion: "no-preference",
  });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.mouse.move(40, 140);
    await expect(page.locator("html")).not.toHaveClass(/has-custom-cursor/);
    await expect(page.locator(".cursor-dot")).toHaveCSS("visibility", "hidden");
    await expect(page.locator(".cursor-follower")).toHaveCSS("visibility", "hidden");
    await page.getByRole("button", { name: "Open navigation" }).tap();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  } finally {
    await context.close();
  }
});
