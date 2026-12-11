import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("Know Me matches the supplied sections and fits desktop, tablet and phone screens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: width < 768 ? 932 : 1080 });
    await page.goto("/know-me");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (image) => { image.loading = "eager"; return image.decode().catch(() => {}); }));
    });
    await expect(page).toHaveTitle("Know Me — Sujal Amreliya");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi Sujal Amreliya - Product Designer");
    await expect(page.locator(".know-tools li")).toHaveCount(7);
    await expect(page.locator(".know-stats > div")).toHaveCount(4);
    await expect(page.locator(".know-principles li")).toHaveCount(4);
    await expect(page.locator(".know-reels figure")).toHaveCount(4);
    await expect(page.locator(".know-engagement-list li")).toHaveCount(4);
    const dividers = page.locator(".know-me .section-divider");
    await expect(dividers).toHaveCount(4);
    const dividerGap = width >= 768 ? 60 : 19;
    for (const divider of await dividers.all()) {
      const bounds = (await divider.boundingBox())!;
      expect(bounds.x).toBe(dividerGap);
      expect(bounds.width).toBe(width - dividerGap * 2);
    }
    if (width >= 1440) {
      const inset = (width - 1440) / 2;
      for (const [selector, x, y, expectedWidth] of [
        [".know-hero", 0, 0, 1440],
        [".know-bio > img", 709, 304, 22],
        [".know-principles", 145, 1451, 1149],
        [".know-bts", 0, 1812, 1440],
        [".know-reels", 96, 2022, 1248],
        [".know-approach", 95, 2553, 1250],
        [".know-engagement .section-heading", 60, 3111, 1320],
        [".social-strip", 109, 3763, 1222],
      ] as const) {
        const bounds = (await page.locator(selector).boundingBox())!;
        expect(Math.abs(bounds.x - inset - x), `${selector} horizontal alignment at ${width}`).toBeLessThanOrEqual(1);
        expect(Math.abs(bounds.y - y), `${selector} vertical alignment at ${width}`).toBeLessThanOrEqual(1);
        expect(bounds.width, `${selector} width at ${width}`).toBe(expectedWidth);
      }
      await expect(page.locator(".footer")).toHaveCSS("width", `${width}px`);
      const stats = await page.locator(".know-stats > div").evaluateAll((nodes) => nodes.map((node) => {
        const { x, right } = node.getBoundingClientRect();
        return { x, right };
      }));
      for (let index = 1; index < stats.length; index++) expect(stats[index].x - stats[index - 1].right).toBe(200);
      await expect(page.locator(".know-stats")).toHaveCSS("margin-top", "100px");
      await expect(page.locator(".know-approach")).toHaveCSS("width", "1250px");
      await expect(page.locator(".know-approach-art")).toHaveCSS("width", "468px");
      await expect(page.locator(".know-approach-art")).toHaveCSS("height", "486px");
      await expect(page.locator(".know-approach-copy")).toHaveCSS("width", "751px");
      await expect(page.locator("#know-approach-title")).toHaveCSS("width", "701px");
      await expect(page.locator(".know-approach-description")).toHaveCSS("font-size", "18px");
      await expect(page.locator(".know-approach-description")).toHaveCSS("line-height", "31px");
    }
    expect(await page.locator(".know-photo-front").evaluate((image) => {
      const bounds = image.getBoundingClientRect();
      return image.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
    })).toBe(true);
    expect(await page.locator(".know-approach-art img").evaluate((image) => new DOMMatrix(getComputedStyle(image).transform).m11)).toBe(-1);
    const bio = (await page.locator(".know-bio").boundingBox())!;
    const tools = (await page.locator(".know-tools").boundingBox())!;
    expect(bio.y + bio.height, `bio spacing at ${width}`).toBeLessThanOrEqual(tools.y);
    const approach = (await page.locator(".know-approach-description").boundingBox())!;
    const divider = (await page.locator(".know-approach-divider").boundingBox())!;
    expect(approach.y + approach.height, `approach spacing at ${width}`).toBeLessThanOrEqual(divider.y);
    for (const selector of [".know-me .footer-headline-line", ".know-me .footer-email-intro > a"])
      expect(await page.locator(selector).evaluate((node) => node.scrollWidth <= node.clientWidth), `${selector} at ${width}`).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const selector of [".header", ".know-bio", ".know-tools", ".know-stats", ".know-principles", ".know-reels", ".know-approach", ".know-engagement", ".social-strip", ".footer-content"]) {
      const bounds = (await page.locator(selector).boundingBox())!;
      expect(bounds.x, `${selector} at ${width}`).toBeGreaterThanOrEqual(-1);
      expect(bounds.x + bounds.width, `${selector} at ${width}`).toBeLessThanOrEqual(width + 1);
    }
    expect(await page.locator(".know-me img").evaluateAll((nodes) => nodes.every((node) => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
    if (width === 1920) await page.locator(".know-approach").screenshot({ path: "qa/screenshots/know-me-approach-1920.png" });
    await page.screenshot({ path: `qa/screenshots/know-me-${width}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("experience counters count from zero once when scrolled into view", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 700 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/know-me");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  const section = page.locator(".know-stats");
  const counters = section.locator("[data-count]");
  const targets = ["4+", "12+", "10+", "19+"];
  await expect(counters).toHaveText(["0+", "0+", "0+", "0+"]);
  await expect(section.locator(".sr-only")).toHaveText(targets);
  const before = (await section.boundingBox())!;
  const samples = page.evaluate(async () => {
    const counter = document.querySelector(".know-stats [data-count='19']")!;
    const values = [Number.parseInt(counter.textContent!, 10)];
    const observer = new MutationObserver(() => values.push(Number.parseInt(counter.textContent!, 10)));
    observer.observe(counter, { childList: true, characterData: true, subtree: true });
    await new Promise((resolve) => setTimeout(resolve, 2200));
    observer.disconnect();
    return values;
  });
  await section.scrollIntoViewIfNeeded();
  await expect(counters).toHaveText(targets);
  const values = await samples;
  expect(values[0]).toBe(0);
  expect(values.some((value) => value > 0 && value < 19)).toBe(true);
  expect(values.every((value, index) => value <= 19 && (!index || value >= values[index - 1]))).toBe(true);
  const after = (await section.boundingBox())!;
  expect({ width: after.width, height: after.height }).toEqual({ width: before.width, height: before.height });
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await section.scrollIntoViewIfNeeded();
  expect(await counters.allTextContents()).toEqual(targets);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(counters).toHaveText(targets);
});

test("Know Me uses Home's header typography and footer layout", async ({ page }) => {
  for (const width of [1920, 1440, 390]) {
    await page.setViewportSize({ width, height: 1080 });
    const appearance = () => page.evaluate(() => {
      const footerTop = document.querySelector(".footer")!.getBoundingClientRect().top;
      return [".header", ".header nav", ".header > .hire-button", ".footer", ".footer-banner", ".footer-content", ".footer h2", ".footer-email", ".footer-email-intro", ".footer-navigation", ".footer-bottom"].map((selector) => {
        const node = document.querySelector(selector)!;
        const style = getComputedStyle(node);
        const bounds = node.getBoundingClientRect();
        return {
          selector,
          style: ["font-family", "font-size", "font-weight", "display", "gap", "padding", "align-self", "background-color", "border-radius"].map((property) => style.getPropertyValue(property)),
          geometry: selector === ".header nav" ? undefined : {
            x: bounds.x, y: Math.round(bounds.y - (selector.startsWith(".footer") ? footerTop : 0)), width: bounds.width, height: bounds.height,
          },
        };
      });
    });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    const home = await appearance();
    await page.goto("/know-me");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    expect(await appearance(), `shared appearance at ${width}`).toEqual(home);
  }
});

test("How I Work animates icon parts once per hover without moving the icon or card", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/know-me");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.locator(".know-work").scrollIntoViewIfNeeded();
  const cards = page.locator(".know-principles li");
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS("transform", "none");
    const icon = card.locator(".principle-icon");
    await expect.poll(() => icon.evaluate((node) => (node as SVGGraphicsElement).getBBox().width)).toBeGreaterThan(10);
    await card.evaluate((node) => {
      node.setAttribute("data-icon-starts", "0");
      node.addEventListener("animationstart", (event) => {
        if (event.target instanceof SVGUseElement) node.setAttribute("data-icon-starts", String(Number(node.getAttribute("data-icon-starts")) + 1));
      });
    });
    const content = card.locator("h3, span");
    const before = await content.evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }));
    const bounds = await card.boundingBox();
    const iconBounds = await icon.boundingBox();
    await card.hover();
    await expect.poll(async () => Number(await card.getAttribute("data-icon-starts"))).toBeGreaterThan(0);
    const animations = await icon.evaluate(async (node) => {
      const animations = node.getAnimations({ subtree: true });
      await Promise.all(animations.map((animation) => animation.finished));
      return animations.map((animation) => ({ iterations: animation.effect!.getTiming().iterations, state: animation.playState }));
    });
    expect(animations.length).toBeGreaterThan(0);
    expect(animations.every(({ iterations, state }) => iterations === 1 && state === "finished")).toBe(true);
    expect(await icon.boundingBox()).toEqual(iconBounds);
    expect(await card.boundingBox()).toEqual(bounds);
    expect(await content.evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }))).toEqual(before);
    const starts = Number(await card.getAttribute("data-icon-starts"));
    await page.mouse.move(20, 20);
    expect(await icon.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
    await card.hover();
    await expect.poll(async () => Number(await card.getAttribute("data-icon-starts"))).toBeGreaterThan(starts);
    await page.mouse.move(20, 20);
  }
  await cards.first().hover();
  await expect(cards.first().locator("svg")).toHaveCSS("transform", "matrix(-1, 0, 0, 1, 0, 0)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await cards.first().locator("svg").evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
});

test("Know Me shares Home's liquid grid across its wide desktop backgrounds", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1920, 1440]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto("/know-me");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    for (const selector of [".know-hero", ".know-bts"]) {
      const section = page.locator(selector);
      const canvas = section.locator(".hero-liquid-background");
      await section.scrollIntoViewIfNeeded();
      await expect(section.locator("[data-text-reveal] .text-word-inner").last()).toHaveCSS("filter", "blur(0px)");
      await expect(canvas).toHaveAttribute("data-active", "true");
      await expect(canvas).toHaveCSS("pointer-events", "none");
      const bounds = (await canvas.boundingBox())!;
      expect(bounds.x).toBeCloseTo(0, 0);
      expect(bounds.width).toBe(width);
      const heading = section.getByRole("heading");
      const foreground = await heading.boundingBox();
      const before = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
      await page.mouse.move(80, bounds.y + 140);
      await page.mouse.move(300, bounds.y + 180, { steps: 20 });
      await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).not.toBe(before);
      expect(await heading.boundingBox()).toEqual(foreground);
      await page.screenshot({ path: `qa/screenshots/know-me-liquid-${selector.slice(1)}-${width}.png` });
    }
    await expect(page.locator(".know-grid-squares")).toHaveCSS("visibility", "hidden");
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const canvas of await page.locator(".hero-liquid-background").all()) {
      await expect(canvas).not.toHaveAttribute("data-active", "true");
      await expect(canvas).toHaveCSS("opacity", "0");
    }
    await expect(page.locator(".know-grid-squares")).toHaveCSS("visibility", "visible");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  expect(errors).toEqual([]);
});

test("home and Know Me navigation work on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.locator(".desktop-nav").getByRole("link", { name: "Know Me" }).click();
  await expect(page).toHaveURL(/\/know-me$/);
  await expect(page.locator(".desktop-nav a[aria-current='page']")).toHaveText("Know Me");
  await page.locator(".desktop-nav").getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/#home$/);
  await page.getByRole("link", { name: "More About me" }).click();
  await expect(page).toHaveURL(/\/know-me$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Our Work" }).click();
  await expect(page).toHaveURL(/\/our-work$/);
  await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
});

test("Know Me stays readable without JavaScript and links back to the booking section", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000/know-me");
    await expect(page.locator(".know-stats [data-count]")).toHaveText(["4+", "12+", "10+", "19+"]);
    await expect(page.getByRole("heading", { name: "Quiet design. Clear purpose. Strong presence." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Hire Me" })).toHaveAttribute("href", "/contact");
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", "http://localhost:3000/know-me");
  } finally {
    await context.close();
  }
});

test("Know Me reveals its headings and preserves the footer letter hover effect", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/know-me");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("#know-title .text-word-inner").last()).toHaveCSS("filter", "blur(0px)");
  await page.locator("#know-work-title").scrollIntoViewIfNeeded();
  await expect(page.locator("#know-work-title .text-word-inner").last()).toHaveCSS("opacity", "1");
  await page.locator(".footer-banner .hover-letter-hit").first().hover();
  await expect(page.locator(".footer-banner .hover-letter-fill").first()).toHaveCSS("clip-path", "inset(0px) view-box");
  expect(errors).toEqual([]);
});
