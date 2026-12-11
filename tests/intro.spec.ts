import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("loader slides the avatar in smoothly without turning and replays on refresh", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 1440, 430]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1024 : 932 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const loader = page.getByRole("status");
    await expect(loader).toBeVisible();
    await expect(page.locator(".site-content")).toHaveCSS("visibility", "hidden");
    await expect(page.locator(".designer-entrance")).toHaveCSS("animation-play-state", "paused");
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    await page.mouse.wheel(0, 500);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    const avatar = page.locator(".loading-crop img");
    await expect(avatar).toHaveJSProperty("complete", true);
    expect(await avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(loader).toHaveAttribute("data-phase", "rolling");
    const motion = await page.locator(".loading-rider").evaluate((node) => {
      const animation = node.getAnimations()[0];
      const duration = Number(animation.effect!.getComputedTiming().duration);
      animation.pause();
      animation.currentTime = 0;
      const from = node.getBoundingClientRect().right;
      const samples = [0, 0.25, 0.5, 0.75, 1].map((progress) => {
        animation.currentTime = duration * progress;
        const matrix = new DOMMatrix(getComputedStyle(node).transform);
        return { x: matrix.m41, upright: matrix.m11 === 1 && matrix.m22 === 1 && matrix.m12 === 0 && matrix.m21 === 0 && matrix.m13 === 0 && matrix.m42 === 0 };
      });
      const { x, width } = node.getBoundingClientRect();
      return { from, samples, duration, center: x + width / 2 };
    });
    expect(motion.from).toBeLessThan(0);
    expect(motion.center).toBeCloseTo(width / 2, 0);
    expect(motion.duration).toBeGreaterThanOrEqual(2400);
    expect(motion.duration).toBeLessThanOrEqual(2800);
    expect(motion.samples.every((sample) => sample.upright)).toBe(true);
    expect(motion.samples.every((sample, index) => !index || sample.x >= motion.samples[index - 1].x)).toBe(true);
    expect(Math.abs(motion.samples[1].x)).toBeGreaterThan(Math.abs(motion.samples[0].x) * 0.5);
    await expect(page.locator(".loading-caption")).toHaveText("Just a Moment. Please wait..");
    await expect(page.locator(".loading-message")).toHaveCSS("opacity", "1");
    await expect(page.locator(".loading-support")).toHaveText("A little patience. A lot of thoughtful design.");
    await expect(page.locator(".loading-caption span")).toHaveCSS("color", "rgb(2, 85, 167)");
    await page.screenshot({ path: `qa/screenshots/loading-screen-${width}.png` });
    await expect(page.locator(".loading-counter")).toHaveText("100");
    await expect(loader).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".designer-entrance")).toHaveCSS("animation-play-state", "running");
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(loader).toBeVisible();
    await expect(loader).toHaveCount(0, { timeout: 15_000 });
  }
  expect(errors).toEqual([]);
});

test("counter advances steadily and the bottom loading line follows its progress", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".site-loader")).toHaveAttribute("data-phase", "rolling");
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 10));
  const counter = page.locator(".loading-counter");
  const initial = Number(await counter.textContent());
  await page.clock.runFor(1000);
  const progress = Number(await counter.textContent());
  expect(progress - initial).toBeGreaterThanOrEqual(20);
  expect(progress - initial).toBeLessThanOrEqual(25);
  const track = page.locator(".loading-progress");
  expect(await track.boundingBox()).toEqual({ x: 0, y: 1021, width: 1440, height: 3 });
  const filled = () => track.locator("span").evaluate((node) => node.getBoundingClientRect().width / innerWidth);
  await expect.poll(filled).toBeCloseTo(progress / 100, 2);
  await page.clock.runFor(3500);
  await expect(counter).toHaveText("100");
  await expect.poll(filled).toBe(1);
  await page.clock.runFor(1500);
  await expect(page.locator(".site-loader")).toHaveCount(0);
});

test("loading shutter lifts upward with an orange shade beneath its edge", async ({ page }) => {
  await mkdir("qa/screenshots", { recursive: true });
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1920, 430]) {
    await page.setViewportSize({ width, height: 932 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const loader = page.locator(".site-loader");
    await expect(loader).toHaveAttribute("data-phase", "rolling");
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 10));
    await page.clock.runFor(4600);
    await expect(loader).toHaveAttribute("data-phase", "revealing");
    const shutter = await loader.evaluate((node) => {
      const animation = node.getAnimations()[0];
      const duration = Number(animation.effect!.getComputedTiming().duration);
      animation.pause();
      const shade = getComputedStyle(node, "::after");
      const shadeHeight = parseFloat(shade.height);
      const samples = [0, 0.5, 1].map((progress) => {
        animation.currentTime = duration * progress;
        return { bottom: node.getBoundingClientRect().bottom, opacity: getComputedStyle(node).opacity };
      });
      animation.currentTime = duration * 0.5;
      const beneath = document.elementFromPoint(innerWidth / 2, innerHeight - 8);
      return { samples, shadeHeight, shadeOpacity: Number(shade.opacity), color: shade.backgroundImage, shadeWidth: parseFloat(shade.width), homepageRevealed: Boolean(beneath?.closest(".site-content")) };
    });
    expect(shutter.samples[0].bottom).toBe(932);
    expect(shutter.samples[1].bottom).toBeGreaterThan(0);
    expect(shutter.samples[1].bottom).toBeLessThan(932);
    expect(shutter.samples[2].bottom + shutter.shadeHeight).toBeLessThanOrEqual(1);
    expect(shutter.samples.every((sample) => sample.opacity === "1")).toBe(true);
    expect(shutter.color).toContain("rgb(255, 132, 0)");
    expect(shutter.shadeHeight).toBeLessThanOrEqual(48);
    expect(shutter.shadeOpacity).toBeLessThanOrEqual(0.5);
    expect(shutter.shadeWidth).toBe(width);
    expect(shutter.homepageRevealed).toBe(true);
    await page.screenshot({ path: `qa/screenshots/loading-shutter-${width}.png` });
    await page.clock.runFor(1300);
    await expect(loader).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await page.clock.resume();
  }
});

test("wheel smoke stays behind the moving chair and dissipates after it stops", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".site-loader")).toHaveAttribute("data-phase", "rolling");
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 10));
  const rider = page.locator(".loading-rider");
  await rider.evaluate((node) => node.getAnimations()[0].pause());
  for (let frame = 32; frame <= 112; frame++) {
    await rider.evaluate((node, time) => { node.getAnimations()[0].currentTime = time; }, frame * 16);
    await page.clock.runFor(16);
  }
  const smoke = await page.locator(".loading-smoke").evaluate((svg) => {
    const wheel = document.querySelector(".loading-wheel-origin")!.getBoundingClientRect();
    const puffs = Array.from(svg.querySelectorAll("circle"), (node) => ({
      opacity: Number(getComputedStyle(node).opacity),
      x: Number(node.getAttribute("cx")),
      y: Number(node.getAttribute("cy")),
      r: Number(node.getAttribute("r")),
    })).filter((puff) => puff.opacity > 0.01);
    return { wheel: { x: wheel.x, y: wheel.y }, puffs };
  });
  expect(smoke.puffs.length).toBeGreaterThan(1);
  expect(smoke.puffs.every((puff) => puff.x < smoke.wheel.x)).toBe(true);
  expect(smoke.puffs.every((puff) => Math.abs(puff.y - smoke.wheel.y) < 30 && puff.r < 40)).toBe(true);
  await page.screenshot({ path: "qa/screenshots/wheel-smoke.png" });
  await rider.evaluate((node) => node.getAnimations()[0].finish());
  await page.clock.runFor(1000);
  expect(await page.locator(".loading-puff").evaluateAll((nodes) => nodes.every((node) => Number(getComputedStyle(node).opacity) === 0))).toBe(true);
});

test("loader fits the full width from 1920px desktop to small and landscape phones", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".site-loader")).toHaveAttribute("data-phase", "rolling");
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  await page.locator(".loading-scene").evaluate((node) => {
    for (const animation of node.getAnimations({ subtree: true })) animation.finish();
  });
  for (const [width, height] of [[1920, 1080], [1440, 1024], [1280, 720], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 667], [320, 568], [430, 320], [932, 430]]) {
    await page.setViewportSize({ width, height });
    const scene = (await page.locator(".loading-scene").boundingBox())!;
    expect(scene).toEqual({ x: 0, y: 0, width, height });
    const avatar = (await page.locator(".loading-avatar").boundingBox())!;
    const message = (await page.locator(".loading-message").boundingBox())!;
    const counter = (await page.locator(".loading-counter").boundingBox())!;
    expect(avatar.x + avatar.width / 2).toBeCloseTo(width / 2, 0);
    expect(avatar.y + avatar.height).toBeLessThan(message.y);
    const track = (await page.locator(".loading-progress").boundingBox())!;
    expect(track).toEqual({ x: 0, y: height - 3, width, height: 3 });
    if (message.x < counter.x + counter.width && counter.x < message.x + message.width)
      expect(message.y + message.height).toBeLessThanOrEqual(counter.y);
    for (const selector of [".loading-avatar", ".loading-message", ".loading-marks", ".loading-counter"]) {
      const bounds = (await page.locator(selector).boundingBox())!;
      expect(bounds.x, `${selector} at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect(bounds.y, `${selector} at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(height);
    }
  }
  await page.clock.runFor(6000);
  await expect(page.locator(".site-loader")).toHaveCount(0);
});

test("reduced motion and failed avatar downloads still open the homepage", async ({ page }) => {
  await page.route("**/_next/image?*", (route) => {
    if (route.request().url().includes("loading-chair-avatar")) return route.abort();
    return route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".loading-rider")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".loading-crop img")).toHaveCSS("transform", "none");
  await expect(page.locator(".loading-puff").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("the homepage remains accessible without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000");
    await expect(page.locator(".site-loader")).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Skip to content" }).focus();
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  } finally {
    await context.close();
  }
});
