import { expect, test } from "@playwright/test";

test("photo stack changes once per drag, loops, and supports click and keyboard", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/know-me");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  const stack = page.getByRole("button", { name: /^Show next photo of Sujal/ });
  const front = page.locator(".know-photo-front img");
  const drag = async (distance: number) => {
    const bounds = (await page.locator(".know-photo-front").boundingBox())!;
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 12 });
    await page.mouse.up();
  };

  await expect(front).toHaveAttribute("src", /about-front/);
  await page.getByRole("link", { name: "Hire Me", exact: true }).hover();
  await expect(page.locator(".cursor-follower")).toHaveAttribute("data-snapped", "true");
  await page.locator(".know-photo-front").hover();
  await expect(page.locator("html")).not.toHaveClass(/has-custom-cursor/);
  await expect(page.locator(".cursor-follower")).toHaveCSS("visibility", "hidden");
  await expect(stack).toHaveCSS("border-width", "0px");
  await drag(25);
  await expect(front).toHaveAttribute("src", /about-front/);
  await expect.poll(() => page.locator(".know-photo-front").evaluate((card) => Math.abs(new DOMMatrix(getComputedStyle(card).transform).m41))).toBeLessThan(1);
  await drag(-160);
  await expect(front).toHaveAttribute("src", /about-middle/);
  await expect(stack).toHaveAccessibleName(/Photo 2 of 3/);
  await drag(140);
  await expect(front).toHaveAttribute("src", /about-back/);
  await stack.focus();
  await page.keyboard.press("Enter");
  await expect(front).toHaveAttribute("src", /about-front/);
  await page.keyboard.press("Space");
  await expect(front).toHaveAttribute("src", /about-middle/);
  await stack.click();
  await expect(front).toHaveAttribute("src", /about-back/);
  await expect(stack).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await stack.click();
  await expect(front).toHaveAttribute("src", /about-front/);
  expect(errors).toEqual([]);
});

test("phone swipes change photos while vertical gestures still scroll the page", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000/know-me");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const client = await context.newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      const bounds = (await page.locator(".know-photo-front").boundingBox())!;
      const x = bounds.x + bounds.width / 2;
      const y = bounds.y + bounds.height / 2;
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let step = 1; step <= 12; step++)
        await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * step / 12, y: y + dy * step / 12 }] });
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(-120, 0);
    await expect(page.locator(".know-photo-front img")).toHaveAttribute("src", /about-middle/);
    await page.getByRole("button", { name: /^Show next photo of Sujal/ }).tap();
    await expect(page.locator(".know-photo-front img")).toHaveAttribute("src", /about-back/);
    await swipe(0, -170);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await expect(page.locator(".know-photo-front img")).toHaveAttribute("src", /about-back/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});
