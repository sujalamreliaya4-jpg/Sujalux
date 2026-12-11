import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

test("page scrolling eases like the reference and preserves navigation and reduced motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await page.evaluate(() => document.fonts.ready);

  const samplesPromise = page.evaluate(async () => {
    const positions: number[] = [];
    for (let frame = 0; frame < 24; frame++) {
      await new Promise(requestAnimationFrame);
      positions.push(scrollY);
    }
    return positions;
  });
  await page.mouse.move(20, 400);
  await page.mouse.wheel(0, 900);
  const samples = await samplesPromise;
  const moving = samples.filter((position) => position > 0);
  expect(moving.length).toBeGreaterThan(5);
  expect(moving[0]).toBeLessThan(400);
  expect(new Set(moving).size).toBeGreaterThan(5);
  expect(moving.every((position, index) => !index || position >= moving[index - 1])).toBe(true);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(810, 0);
  await expect(page.locator("html")).not.toHaveClass(/lenis-smooth/);

  const card = page.locator(".project-grid > div").first();
  await expect(card).toHaveCSS("opacity", "0");
  await expect(card).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 32)");
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.locator("#work").evaluate((node) => node.scrollIntoView({ block: "start", behavior: "smooth" }));
  await expect.poll(() => page.locator("#work").evaluate((node) => Math.round(node.getBoundingClientRect().top))).toBe(24);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveCSS("opacity", "1");
  await expect(card).toHaveCSS("transform", "none");
  await page.keyboard.press("End");
  await expect.poll(() => page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - scrollY))).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  await expect(card).toHaveCSS("opacity", "1");
  await expect(card).toHaveCSS("transform", "none");
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(300);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(570, 0);
  expect(errors).toEqual([]);
});

test("original banner grid bends with the cursor without moving foreground content", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    // Isolate the cursor effect from the separately requested accent animation.
    await page.addStyleTag({ content: ".hero-marks img { animation: none !important; }" });
    await expect(page.locator("#hero-title .text-word-inner").last()).toHaveCSS("filter", "blur(0px)");
    await page.locator(".portrait img").evaluate(async (node) => {
      await Promise.all(node.getAnimations().map((animation) => animation.finished));
    });
    const canvas = page.locator(".hero > .hero-liquid-background");
    await expect(canvas).toHaveAttribute("data-active", "true");
    await expect(canvas).toHaveCSS("pointer-events", "none");
    const squares = page.locator(".hero > .grid-squares");
    await expect(squares).toHaveCSS("visibility", "hidden");
    const square = await squares.locator("span").first().evaluate((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x: x - 2, y: y - 2, width: width + 4, height: height + 4 };
    });
    const renderedGrid = await page.screenshot({ clip: square });
    await canvas.evaluate((node) => { (node as HTMLElement).style.opacity = "0"; });
    await squares.evaluate((node) => { (node as HTMLElement).style.visibility = "visible"; });
    const originalGrid = await page.screenshot({ clip: square });
    await canvas.evaluate((node) => { (node as HTMLElement).style.removeProperty("opacity"); });
    await squares.evaluate((node) => { (node as HTMLElement).style.removeProperty("visibility"); });
    const difference = await page.evaluate(async (images) => {
      const decoded = await Promise.all(images.map(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        return image;
      }));
      const canvas = document.createElement("canvas");
      canvas.width = decoded[0].width;
      canvas.height = decoded[0].height;
      const context = canvas.getContext("2d")!;
      const pixels = decoded.map((image) => {
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, canvas.width, canvas.height).data;
      });
      let changed = 0;
      for (let pixel = 0; pixel < pixels[0].length; pixel += 4)
        if ([0, 1, 2].some((channel) => Math.abs(pixels[0][pixel + channel] - pixels[1][pixel + channel]) > 2)) changed++;
      return changed / (canvas.width * canvas.height);
    }, [renderedGrid.toString("base64"), originalGrid.toString("base64")]);
    expect(difference).toBeLessThan(0.02);
    const bounds = await canvas.boundingBox();
    expect(bounds!.x).toBeCloseTo(0, 0);
    expect(bounds!.width).toBe(width);
    const foreground = () => page.locator(
      ".hero h1, .hero h1 .text-word-inner, .hero-subtitle, .hero-name, .hero-current, .hero-est, .hero img, .designer-word, .header",
    ).evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height, transform: getComputedStyle(node).transform };
    }));
    const original = await foreground();
    const before = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
    await page.mouse.move(width * 0.12, 360);
    await page.mouse.move(width * 0.32, 440, { steps: 24 });
    await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).not.toBe(before);
    expect(await foreground()).toEqual(original);
    await page.screenshot({ path: `qa/screenshots/liquid-background-${width}.png` });
    await page.mouse.move(5, 950);
    await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL()), { timeout: 6000 }).toBe(before);

    await page.locator("#work").evaluate((node) => node.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect.poll(() => canvas.evaluate((node) => node.getBoundingClientRect().bottom)).toBeLessThan(0);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const stopped = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).toBe(stopped);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(canvas).not.toHaveAttribute("data-active", "true");
    await expect(canvas).toHaveCSS("opacity", "0");
    await expect(squares).toHaveCSS("visibility", "visible");
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(canvas).toHaveAttribute("data-active", "true");
  }
  expect(errors).toEqual([]);
});

test("hero accent pops gently and stops for reduced motion", async ({ page }) => {
  for (const width of [1440, 430]) {
    await page.setViewportSize({ width, height: 932 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const accent = page.locator(".hero-marks");
    const layout = await accent.boundingBox();
    const mark = accent.locator("img").first();
    const moving = () => mark.evaluate((node) => !new DOMMatrix(getComputedStyle(node).transform).isIdentity);
    await expect.poll(moving).toBe(true);
    await expect.poll(moving).toBe(false);
    expect(await accent.boundingBox()).toEqual(layout);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const image of await accent.locator("img").all()) {
      await expect(image).toHaveCSS("animation-name", "none");
      await expect(image).toHaveCSS("transform", "none");
    }
    expect(await accent.boundingBox()).toEqual(layout);
  }
});

test("DESIGNER rises smoothly, settles after one bounce and replays on refresh", async ({ page }) => {
  for (const width of [1440, 430]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const entrance = page.locator(".designer-entrance");
    await expect(entrance).toHaveCSS("animation-name", "designer-rise");
    const result = await entrance.evaluate((node) => {
      const animation = node.getAnimations()[0];
      const timing = animation.effect!.getComputedTiming();
      const started = animation.playState === "running" && Number(animation.currentTime) < Number(timing.endTime);
      animation.pause();
      const foreground = () => Array.from(document.querySelectorAll(
        ".portrait, .hero h1, .hero-name, .hero-current, .hero-est",
      ), (element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      });
      const before = foreground();
      const positions = Array.from({ length: 21 }, (_, index) => {
        animation.currentTime = Number(timing.delay) + Number(timing.duration) * index / 20;
        return new DOMMatrix(getComputedStyle(node).transform).m42;
      });
      const after = foreground();
      animation.finish();
      return { started, positions, before, after };
    });
    expect(result.started).toBe(true);
    expect(result.positions[0]).toBeGreaterThan(340);
    expect(Math.min(...result.positions)).toBeLessThan(-5);
    expect(Math.min(...result.positions)).toBeGreaterThan(-25);
    const peak = result.positions.indexOf(Math.min(...result.positions));
    const landing = result.positions.slice(peak);
    expect(landing.every((position, index) => !index || position >= landing[index - 1])).toBe(true);
    expect(Math.abs(result.positions.at(-2)!)).toBeLessThan(1);
    expect(result.positions.at(-1)).toBe(0);
    expect(result.after).toEqual(result.before);

    await page.reload();
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    expect(await entrance.evaluate((node) => node.getAnimations().some(
      (animation) => animation.playState === "running" && Number(animation.currentTime) < Number(animation.effect!.getComputedTiming().endTime),
    ))).toBe(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(entrance).toHaveCSS("animation-name", "none");
    await expect(entrance).toHaveCSS("transform", "none");
    await expect(page.locator(".designer-base")).toHaveText("DESIGNER");
  }
});

test("avatar rises with DESIGNER on refresh, keeps its layout and respects reduced motion", async ({ page }) => {
  for (const width of [1440, 430]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const portrait = page.locator(".portrait");
    const image = portrait.locator("img");
    await expect(image).toHaveJSProperty("complete", true);
    const layout = await portrait.boundingBox();
    const entrance = await image.evaluate((node) => {
      const animation = node.getAnimations()[0];
      const designer = document.querySelector(".designer-entrance")!.getAnimations()[0];
      const sync = Math.abs(Number(animation.startTime) - Number(designer.startTime));
      animation.pause();
      animation.currentTime = 0;
      const hidden = getComputedStyle(node).opacity;
      animation.currentTime = 1000;
      const lifted = new DOMMatrix(getComputedStyle(node).transform).m42;
      animation.finish();
      return { sync, hidden, lifted };
    });
    expect(entrance.sync).toBeLessThan(50);
    expect(entrance.hidden).toBe("0");
    expect(entrance.lifted).toBeLessThan(0);
    await expect(image).toHaveCSS("opacity", "1");
    expect(await image.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).isIdentity)).toBe(true);
    expect(await portrait.boundingBox()).toEqual(layout);

    await page.reload();
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    expect(await image.evaluate((node) => node.getAnimations().some(
      (animation) => animation.playState === "running" && Number(animation.currentTime) < Number(animation.effect!.getComputedTiming().endTime),
    ))).toBe(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(image).toHaveCSS("animation-name", "none");
    await expect(image).toHaveCSS("opacity", "1");
    await expect(image).toHaveCSS("transform", "none");
    expect(await portrait.boundingBox()).toEqual(layout);
  }
});

test("hero and footer letters fill separately in soft black on hover and clear on exit", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  for (const width of [1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const selector of [".designer-word", ".footer-banner"]) {
      const banner = page.locator(selector);
      const hits = banner.locator(".hover-letter-hit");
      const fills = banner.locator(".hover-letter-fill");
      await expect(hits).toHaveCount(selector === ".designer-word" ? 8 : 24);
      await expect(fills.first()).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
      await hits.first().hover();
      await expect(fills.first()).toHaveCSS("fill", "rgb(32, 32, 32)");
      await expect.poll(() => fills.first().evaluate(
        (node) => parseFloat(getComputedStyle(node).clipPath.slice(6)),
      )).toBeLessThan(100);
      await expect(fills.first()).toHaveCSS("clip-path", "inset(0px) view-box");
      const blackCoverage = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        let black = 0;
        for (let pixel = Math.floor(canvas.height / 2) * canvas.width * 4; pixel < data.length; pixel += 4)
          if (data[pixel] === 32 && data[pixel + 1] === 32 && data[pixel + 2] === 32) black++;
        return black / (canvas.width * canvas.height);
      }, (await hits.first().screenshot()).toString("base64"));
      expect(blackCoverage).toBeGreaterThan(0.05);
      await expect(fills.nth(1)).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
      await page.screenshot({ path: `qa/screenshots/${selector.slice(1)}-hover-${width}.png` });
      await hits.nth(1).hover();
      await expect(fills.nth(1)).toHaveCSS("clip-path", "inset(0px) view-box");
      await expect(fills.first()).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
      await page.mouse.move(5, 5);
      await expect(fills.nth(1)).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const selector of [".designer-word", ".footer-banner"]) {
    const banner = page.locator(selector);
    await banner.locator(".hover-letter-hit").first().hover();
    await expect(banner.locator(".hover-letter-fill").first()).toHaveCSS("transition-property", "none");
    await expect(banner.locator(".hover-letter-fill").first()).toHaveCSS("clip-path", "inset(0px) view-box");
  }
  expect(errors).toEqual([]);
});

test("touch screens keep hero and footer lettering static after a tap", async ({ browser }) => {
  const context = await browser.newContext({
    isMobile: true, hasTouch: true, viewport: { width: 430, height: 932 }, reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await expect(page.locator(".designer-word .hover-letter-hit")).toHaveCount(8);
    await page.locator(".designer-word .hover-letter-hit").first().tap();
    await expect(page.locator(".designer-word .hover-letter-fill").first()).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
    await expect(page.locator(".footer-banner .hover-letter-hit")).toHaveCount(24);
    await page.locator(".footer-banner .hover-letter-hit").first().tap();
    await expect(page.locator(".footer-banner .hover-letter-fill").first()).toHaveCSS("clip-path", "inset(100% 0px 0px) view-box");
    expect(await page.locator(".designer-word").evaluate((node) => node.getBoundingClientRect().width)).toBe(430);
    await expect(page.locator(".hero > .hero-liquid-background")).not.toHaveAttribute("data-active", "true");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator(".hero > .hero-liquid-background")).toHaveCSS("opacity", "0");
  } finally {
    await context.close();
  }
});

test("text animation follows reading progress and reveals headings word by word", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1920, 1440, 430]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("#hero-title")).toHaveText(
      "Empathetic designer who crafts Intuitive experiences",
    );
    await expect(page.locator(".hero-highlight")).toHaveCSS("color", "rgb(2, 85, 167)");
    const heading = page.locator("#work-title .text-word-inner");
    await expect(heading.first()).toHaveCSS("opacity", "0");

    const paragraph = page.locator(".intro-statement");
    const words = paragraph.locator(".text-word-inner");
    expect((await words.allTextContents()).join(" ")).toBe(
      (await paragraph.innerText()).replace(/\s+/g, " ").trim(),
    );
    const range = await paragraph.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      const top = bounds.top + scrollY;
      return { start: top - innerHeight * 0.85, end: top + bounds.height - innerHeight * 0.45 };
    });
    const opacity = (index: number) => words.nth(index).evaluate((node) => Number(getComputedStyle(node).opacity));
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), range.start - 10);
    await expect.poll(() => opacity(0)).toBeCloseTo(0.2, 2);
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (range.start + range.end) / 2);
    await expect.poll(() => opacity(0)).toBeCloseTo(1, 2);
    await expect.poll(() => opacity(-1)).toBeCloseTo(0.2, 2);
    await page.screenshot({ path: `qa/screenshots/text-scroll-${width}.png` });
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), range.end + 10);
    await expect.poll(() => words.evaluateAll(
      (nodes) => nodes.every((node) => getComputedStyle(node).opacity === "1"),
    )).toBe(true);
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), range.start - 10);
    await expect.poll(() => opacity(0)).toBeCloseTo(0.2, 2);

    await page.locator("#work-title").evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => heading.first().evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(0.4);
    expect(await heading.last().evaluate((node) => Number(getComputedStyle(node).opacity))).toBeLessThan(0.9);
    await expect(heading.last()).toHaveCSS("opacity", "1");
    await expect(heading.last()).toHaveCSS("filter", "blur(0px)");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => page.locator(".text-word-inner").evaluateAll(
      (words) => words.every((word) => getComputedStyle(word).opacity === "1"),
    )).toBe(true);
    await expect(heading.first()).toHaveCSS("transform", "none");
    await expect(heading.first()).toHaveCSS("filter", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  expect(errors).toEqual([]);
});

test("text stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "no-preference" });
  try {
    const page = await context.newPage();
    await page.goto("http://localhost:3000");
    await expect(page.getByRole("heading", { name: "Work A Selection of recent Projects." })).toBeVisible();
    await expect(page.locator(".intro-statement .text-word-inner").first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".about-copy strong").first()).toHaveText("Hi, I’m Sujal");
    await expect(page.locator("#hero-title .text-word-inner").first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".designer-base")).toHaveText("DESIGNER");
    await expect(page.locator(".hero > .hero-liquid-background")).toHaveCSS("opacity", "0");
  } finally {
    await context.close();
  }
});

test("the mascot journey jumps onto the line, runs to its midpoint and returns home", async ({
  page,
}) => {
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 430]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    const track = page.locator(".mascot-line");
    const home = page.locator(".mascot-home");
    const rail = page.locator(".mascot-rail");
    const traveller = page.locator(".mascot-traveller");
    await track.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const start = (await home.boundingBox())!;
    const line = (await rail.boundingBox())!;
    const position = async () => (await traveller.boundingBox())!;
    await page.emulateMedia({ reducedMotion: "no-preference" });

    await expect(traveller).toHaveAttribute("data-phase", "jump-on");
    await expect
      .poll(async () => (await position()).y)
      .toBeLessThan(start.y - start.height / 2);
    await expect(traveller).toHaveAttribute("data-phase", "walk-out");
    expect(Math.abs((await position()).y + start.height - line.y)).toBeLessThan(
      1,
    );
    const walkingX = (await position()).x;
    await expect(traveller).toHaveAttribute("data-phase", "run-out");
    expect((await position()).x).toBeGreaterThan(walkingX);

    await expect(traveller).toHaveAttribute("data-phase", "turn");
    const middle = await position();
    expect(
      Math.abs(middle.x + middle.width / 2 - (line.x + line.width / 2)),
    ).toBeLessThan(1);
    const row = (await track.boundingBox())!;
    await page.screenshot({
      path: `qa/screenshots/mascot-midpoint-${width}.png`,
      clip: { x: 0, y: Math.max(0, row.y - 60), width, height: 120 },
    });

    await expect(traveller).toHaveAttribute("data-phase", "run-back");
    await expect
      .poll(async () => (await position()).x)
      .toBeLessThan(middle.x - 5);
    expect(
      await page
        .locator(".mascot-facing")
        .evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).a),
    ).toBe(-1);
    await expect(traveller).toHaveAttribute("data-phase", "walk-back");
    expect(Math.abs((await position()).y + start.height - line.y)).toBeLessThan(
      1,
    );
    await expect(traveller).toHaveAttribute("data-phase", "jump-off");
    await expect.poll(async () => (await position()).x).toBeLessThan(line.x);
    await expect(traveller).toHaveAttribute("data-phase", "land");
    await expect(traveller).toHaveAttribute("data-phase", "idle");
    const returned = await position();
    expect(Math.abs(returned.x - start.x)).toBeLessThan(0.5);
    expect(Math.abs(returned.y - start.y)).toBeLessThan(0.5);

    await expect(traveller).toHaveAttribute("data-phase", "jump-on");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(traveller).toHaveAttribute("data-phase", "idle");
    await expect
      .poll(async () => Math.abs((await position()).x - start.x))
      .toBeLessThan(0.5);
    const still = await traveller.screenshot({ animations: "allow" });
    await page.waitForTimeout(350);
    expect(
      (await traveller.screenshot({ animations: "allow" })).equals(still),
    ).toBe(true);
  }
});

test("both skill rows fill the viewport throughout a complete animation loop", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1920, 3840, 430]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    for (const row of await page.locator(".marquee-window").all()) {
      const bounds = await row.boundingBox();
      expect(bounds!.x).toBe(0);
      expect(bounds!.width).toBe(width);
    }
    const result = await page.evaluate(
      async (duration) => {
        let maxGap = 0;
        let samples = 0;
        const started = performance.now();
        await new Promise<void>((resolve) => {
          const sample = () => {
            for (const row of document.querySelectorAll(".marquee-window")) {
              const viewport = row.getBoundingClientRect();
              let covered = 0;
              for (const pill of row.querySelectorAll(".skill-pill")) {
                const bounds = pill.getBoundingClientRect();
                const left = Math.max(0, bounds.left - viewport.left);
                const right = Math.min(
                  viewport.width,
                  bounds.right - viewport.left,
                );
                if (right <= 0 || left >= viewport.width) continue;
                maxGap = Math.max(maxGap, left - covered);
                covered = Math.max(covered, right);
              }
              maxGap = Math.max(maxGap, viewport.width - covered);
            }
            samples++;
            if (performance.now() - started >= duration) resolve();
            else requestAnimationFrame(sample);
          };
          sample();
        });
        return { maxGap, samples };
      },
      width === 3840 ? 8500 : 150,
    );
    // The design's regular 24px pill spacing is allowed; empty strip ends are not.
    expect(result.maxGap, `${width}px viewport`).toBeLessThanOrEqual(24.1);
    expect(result.samples).toBeGreaterThan(1);
  }
});

test("skill animation moves normally and stops when reduced motion is selected", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  const track = page.locator(".marquee-track").first();
  const transform = () =>
    track.evaluate((node) => getComputedStyle(node).transform);
  const initial = await transform();
  await expect.poll(transform).not.toBe(initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      track.evaluate((node) =>
        Math.abs(
          node.getBoundingClientRect().x -
            node.parentElement!.getBoundingClientRect().x,
        ),
      ),
    )
    .toBeLessThan(0.1);
  const stopped = await transform();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(await transform()).toBe(stopped);
});

test("Home fits every requested viewport and keeps the 1920px background full width", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: width < 768 ? 932 : 1080 });
    await page.goto("/");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const banner = await page.locator(".designer-word").boundingBox();
    expect(banner!.x).toBeCloseTo(0, 0);
    expect(banner!.width).toBeCloseTo(width, 0);
    const lettering = await page.locator(".designer-base").boundingBox();
    expect(lettering!.width).toBeGreaterThan(width * 0.98);
    expect(lettering!.x).toBeGreaterThanOrEqual(-1);
    expect(lettering!.x + lettering!.width).toBeLessThanOrEqual(width + 1);
    for (const selector of [
      ".header",
      ".hero h1",
      ".intro-statement",
      ".project-grid",
      ".about-copy",
      ".expertise-grid",
      ".booking-widget",
      ".footer-content",
    ]) {
      const bounds = await page.locator(selector).boundingBox();
      expect(bounds, selector).not.toBeNull();
      expect(bounds!.x, selector).toBeGreaterThanOrEqual(-1);
      expect(bounds!.x + bounds!.width, selector).toBeLessThanOrEqual(
        width + 1,
      );
    }
    if (width === 1920) {
      const layout = await page.locator(".hero").evaluate((node) => ({
        width: node.getBoundingClientRect().width,
        backgroundWidth: parseFloat(getComputedStyle(node, "::before").width),
      }));
      expect(layout.width).toBe(1440);
      expect(layout.backgroundWidth).toBe(1920);
    }
    for (const selector of [".about", ".expertise", ".booking", ".footer"])
      await page.locator(selector).scrollIntoViewIfNeeded();
    await page.evaluate(async () => {
      for (const image of document.images) image.loading = "eager";
      await Promise.all(
        [...document.images].map((image) => image.decode().catch(() => {})),
      );
    });
    const broken = await page.evaluate(() =>
      [...document.images]
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => image.getAttribute("src")),
    );
    expect(broken).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    if ([1440, 430].includes(width))
      await writeFile(
        `qa/screenshots/metrics-${width}.json`,
        JSON.stringify(
          await page.evaluate(() =>
            Object.fromEntries(
              [
                ".hero",
                ".intro",
                ".work",
                ".project-grid",
                ".process",
                ".about",
                ".expertise",
                ".expertise-grid",
                ".booking",
                ".testimonials",
                ".social-strip",
                ".footer",
              ].map((selector) => {
                const rect = document
                  .querySelector(selector)!
                  .getBoundingClientRect();
                return [
                  selector,
                  {
                    x: rect.x,
                    y: rect.y,
                    width: rect.width,
                    height: rect.height,
                  },
                ];
              }),
            ),
          ),
          null,
          2,
        ),
      );
    if ([1920, 1440, 430, 320].includes(width))
      await page.screenshot({
        path: `qa/screenshots/home-${width}.png`,
        fullPage: width !== 1920,
      });
  }
  expect(errors).toEqual([]);
});

test("mobile navigation supports keyboard close and booking stays a clearly labelled preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Our Work" })
    .click();
  await expect(page).toHaveURL(/\/our-work$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.goto("/#booking");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await page.locator("#booking").scrollIntoViewIfNeeded();
  await expect(page.locator("#booking-preview-note")).toContainText(
    "Calendar preview",
  );
  await page
    .getByRole("button", { name: "Wednesday, September 23, 2026", exact: true })
    .click();
  await page
    .getByRole("button", { name: "9:00 AM – 9:30 AM", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Submit", exact: true }),
  ).toHaveAttribute("href", /^mailto:/);
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(page.locator(".calendar-toolbar h3")).toContainText("OCTOBER");
  await expect(
    page.getByRole("button", { name: "Submit", exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await page.goto("/robots.txt");
  await expect(page.locator("body")).toContainText("User-Agent");
});
