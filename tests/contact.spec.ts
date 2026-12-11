import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("Contact matches the Figma composition and fits desktop, tablet and phone screens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mkdir("qa/screenshots", { recursive: true });
  for (const width of [1920, 1440, 1280, 1200, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: width < 768 ? 932 : 1080 });
    await page.goto("/contact");
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (image) => { image.loading = "eager"; return image.decode().catch(() => {}); }));
    });
    await expect(page).toHaveTitle("Contact — Sujal Amreliya");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let’s Talk About The Brand");
    await expect(page.locator("input")).toHaveCount(3);
    await expect(page.locator("textarea")).toHaveCount(1);
    await expect(page.locator(".contact-send")).toHaveText("SEND");
    await expect(page.locator(".hire-button")).toHaveAttribute("href", "/contact");
    if (width >= 1440) {
      const inset = (width - 1440) / 2;
      for (const [selector, x, y, expectedWidth, expectedHeight] of [
        [".contact-hero", 0, 0, 1440, 715],
        [".contact-portrait", 94, 168, 336, 515],
        [".contact-eyebrow", 460, 227, 866, 30],
        ["#contact-title", 460, 279, 835, 94],
        [".contact-description", 463, 383, 861, 80],
        [".contact-booking .booking-widget", 100, 823, 1240, 547],
        [".contact-divider", 70, 1422, 1300, 32],
        [".contact-form-section", 100, 1506, 1240, 833],
        ["#contact-name", 100, 1610, 1240, 76],
        ["#contact-message", 100, 2066, 1240, 180],
        [".contact-send", 100, 2276, 1240, 63],
        [".social-strip", 109, 2419, 1222, 130],
      ] as const) {
        const bounds = (await page.locator(selector).boundingBox())!;
        expect(Math.abs(bounds.x - inset - x), `${selector} horizontal position at ${width}`).toBeLessThanOrEqual(1);
        expect(Math.abs(bounds.y - y), `${selector} vertical position at ${width}`).toBeLessThanOrEqual(1);
        expect(bounds.width, `${selector} width at ${width}`).toBe(expectedWidth);
        expect(bounds.height, `${selector} height at ${width}`).toBe(expectedHeight);
      }
      const portrait = (await page.locator(".contact-portrait img").boundingBox())!;
      expect(portrait.width).toBeCloseTo(400.4784, 1);
      expect(portrait.height).toBeCloseTo(600.2325, 1);
      expect((await page.locator(".contact-title-mark").boundingBox())!.width).toBeCloseTo(45, 1);
    }
    for (const selector of [".header", ".contact-portrait", ".contact-copy", ".contact-booking", ".booking-widget", ".calendar", ".booking-times", ".time-options", ".booking-action", ".contact-divider", ".contact-form-section", ".social-strip", ".footer-content"]) {
      const bounds = (await page.locator(selector).boundingBox())!;
      expect(bounds.x, `${selector} left edge at ${width}`).toBeGreaterThanOrEqual(-1);
      expect(bounds.x + bounds.width, `${selector} right edge at ${width}`).toBeLessThanOrEqual(width + 1);
    }
    const timesPanel = (await page.locator(".booking-times").boundingBox())!;
    const action = (await page.locator(".booking-action").boundingBox())!;
    expect(action.y + action.height, `booking action inside panel at ${width}`).toBeLessThanOrEqual(timesPanel.y + timesPanel.height);
    if (width >= 1100) {
      expect(timesPanel.height).toBeLessThanOrEqual(523);
      expect(await page.locator(".time-options").evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator("img").evaluateAll((nodes) => nodes.every((node) => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await page.screenshot({ path: `qa/screenshots/contact-${width}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("Contact avatar slides in from the left once without shifting the layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1920, 390]) {
    await page.setViewportSize({ width, height: 1080 });
    if (width === 1920) {
      await page.goto("/contact");
      await expect(page.locator(".contact-portrait")).toHaveCSS("animation-play-state", "paused");
    } else {
      await page.goto("/");
      await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
      await page.getByRole("link", { name: "Hire Me", exact: true }).click();
      await expect(page).toHaveURL(/\/contact$/);
    }
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const avatar = page.locator(".contact-portrait");
    await expect(avatar).toHaveCSS("animation-name", "contact-avatar-enter");
    const foreground = () => page.locator(".header, .contact-copy").evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }));
    const layout = await foreground();
    const timing = await avatar.evaluate((node) => {
      const animation = node.getAnimations()[0];
      animation.pause();
      animation.currentTime = 0;
      return { iterations: animation.effect!.getTiming().iterations, duration: Number(animation.effect!.getTiming().duration) };
    });
    const start = (await avatar.boundingBox())!;
    expect(start.x + start.width).toBeLessThan(0);
    await avatar.evaluate((node, time) => { node.getAnimations()[0].currentTime = time; }, timing.duration / 2);
    const middle = (await avatar.boundingBox())!;
    expect(middle.x).toBeGreaterThan(start.x);
    await avatar.evaluate((node) => node.getAnimations()[0].finish());
    const end = (await avatar.boundingBox())!;
    expect(end.x).toBeGreaterThan(middle.x);
    expect(end.x).toBeGreaterThanOrEqual(0);
    expect(timing.iterations).toBe(1);
    expect(await foreground()).toEqual(layout);
    await expect(avatar).toHaveCSS("opacity", "1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(avatar).toHaveCSS("animation-name", "none");
    expect(await avatar.boundingBox()).toEqual(end);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("Hire Me opens Contact from Home and Know Me on desktop and mobile", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 932 });
    for (const route of ["/", "/know-me"]) {
      await page.goto(route);
      await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
      await page.getByRole("link", { name: "Hire Me", exact: true }).click();
      await expect(page).toHaveURL(/\/contact$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let’s Talk About The Brand");
    }
  }
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Our Work" }).click();
  await expect(page).toHaveURL(/\/our-work$/);
  await page.goto("/sitemap.xml");
  await expect(page.locator("body")).toContainText("http://localhost:3000/contact");
});

test("Contact validates enquiries and prepares an encoded email draft", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  const send = page.getByRole("button", { name: "SEND", exact: true });
  await send.click();
  await expect(page.locator("#contact-name")).toBeFocused();
  await expect(page.locator(".contact-form-status")).toHaveCount(0);
  await page.locator("#contact-name").fill("  A & B  ");
  await page.locator("#contact-business").fill("Design & Co");
  await page.locator("#contact-email").fill("not-an-email");
  await page.locator("#contact-message").fill("A new site & product interface.\nPlease tell us more.");
  await send.click();
  await expect(page.locator("#contact-email")).toBeFocused();
  await expect(page.locator(".contact-form-status")).toHaveCount(0);
  await page.locator("#contact-email").fill("design+team@example.com");
  await page.locator("#contact-message").fill("    ");
  await send.click();
  await expect(page.locator("#contact-message")).toBeFocused();
  await expect(page.locator(".contact-form-status")).toHaveCount(0);
  await page.locator("#contact-message").fill("A new site & product interface.\nPlease tell us more.");
  await send.click();
  await expect(page.getByRole("status")).toContainText("Your email draft is ready.");
  const href = (await page.locator(".contact-form-status a").getAttribute("href"))!;
  const url = new URL(href);
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe("sujalux.design@gmail.com");
  expect(url.searchParams.get("subject")).toBe("Project enquiry from A & B");
  expect(url.searchParams.get("body")).toBe("Name: A & B\nBusiness: Design & Co\nEmail: design+team@example.com\n\nA new site & product interface.\nPlease tell us more.");
  await expect(page.locator("#contact-message")).toHaveValue("A new site & product interface.\nPlease tell us more.");
});

test("Booking time zones convert slots and preserve the selected appointment on desktop and mobile", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [path, width] of [["/contact", 1440], ["/", 390]] as const) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto(path);
    await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
    const zone = page.getByRole("button", { name: "Time zone", exact: true });
    const options = page.getByRole("listbox", { name: "Time zones", exact: true });
    const chooseZone = async (value: string) => {
      await zone.click();
      await options.getByRole("option", { name: value.replaceAll("_", " "), exact: true }).click();
      await expect(options).toHaveCount(0);
    };
    await expect(zone).toHaveText("Asia/Kolkata");
    await zone.click();
    await expect.poll(() => options.locator("option").count()).toBeGreaterThan(400);
    expect(await options.evaluate((node) => {
      const values = Array.from((node as HTMLSelectElement).options, (option) => option.value);
      return Intl.supportedValuesOf("timeZone").every((value) => values.includes(value)) && values.includes("UTC");
    })).toBe(true);
    const triggerBounds = (await zone.boundingBox())!;
    const listBounds = (await options.boundingBox())!;
    expect(listBounds.x).toBe(triggerBounds.x);
    expect(listBounds.y).toBe(triggerBounds.y + triggerBounds.height + 8);
    expect(listBounds.width).toBe(triggerBounds.width);
    expect(listBounds.height).toBe(240);
    expect(await options.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
    await page.screenshot({ path: `qa/screenshots/time-zone-menu-${width}.png` });
    await options.press("Escape");
    await expect(zone).toHaveAttribute("aria-expanded", "false");
    await expect(zone).toBeFocused();
    await zone.press("ArrowDown");
    await expect(options).toBeFocused();
    await options.press("End");
    await options.press("Enter");
    await expect(zone).toHaveText("UTC");
    await chooseZone("Asia/Kolkata");
    await zone.click();
    await page.locator("#booking-title").click();
    await expect(options).toHaveCount(0);
    await page.getByRole("button", { name: "Wednesday, September 23, 2026", exact: true }).click();
    const slots = page.locator(".time-options button");
    await slots.first().click();
    await chooseZone("America/New_York");
    await expect(slots.first()).toContainText("11:30 PM – 12:00 AM");
    await expect(slots.first()).toContainText("Sep 22, 2026 – Sep 23, 2026");
    await expect(slots.first()).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#booking-preview-note")).toContainText("calendar dates in Asia/Kolkata");
    const email = new URL((await page.getByRole("link", { name: "Submit", exact: true }).getAttribute("href"))!);
    expect(email.searchParams.get("body")).toContain("Time zone: America/New_York");
    expect(email.searchParams.get("body")).toContain("Calendar date (Asia/Kolkata): 2026-09-23");
    await chooseZone("UTC");
    await expect(slots.first()).toHaveText("3:30 AM – 4:00 AM");
    await expect(slots.first()).toHaveAttribute("aria-pressed", "true");
    await chooseZone("Pacific/Kiritimati");
    await expect(slots.last()).toHaveText("1:00 AM – 1:30 AMSep 24, 2026");
    await slots.last().click();
    await chooseZone("Asia/Kolkata");
    await expect(slots.last()).toHaveText("4:30 PM – 5:00 PM");
    await expect(slots.last()).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("Contact keeps the booking controls and no-JavaScript form usable", async ({ page, browser }) => {
  await page.goto("/");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Tuesday, September 1, 2026", exact: true })).toBeEnabled();
  await page.goto("/contact");
  await expect(page.locator(".site-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("#booking-preview-note")).toContainText("Calendar preview");
  await expect(page.getByRole("button", { name: "Tuesday, September 1, 2026", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Wednesday, September 23, 2026", exact: true }).click();
  const times = page.locator(".time-options button");
  await expect(page.locator("#booking-title")).toHaveText("Book a 30 Minuteconsultation For Free");
  await expect(times).toHaveCount(16);
  await expect(times.first()).toHaveText("9:00 AM – 9:30 AM");
  await expect(times.last()).toHaveText("4:30 PM – 5:00 PM");
  await page.locator(".time-options").hover();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.locator(".time-options").evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await times.last().click();
  await expect(times.last()).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(".time-options").evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: "Submit", exact: true })).toHaveAttribute("href", /subject=Free%2030-minute%20consultation/);
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(page.locator(".calendar-toolbar h3")).toContainText("OCTOBER");
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeDisabled();
  await expect(page.locator(".time-options button[aria-pressed='true']")).toHaveCount(0);
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const plainPage = await context.newPage();
    await plainPage.goto("http://localhost:3000/contact");
    await expect(plainPage.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(plainPage.locator(".contact-portrait")).toHaveCSS("animation-name", "none");
    await expect(plainPage.locator(".contact-form")).toHaveAttribute("action", "mailto:sujalux.design@gmail.com");
    await expect(plainPage.locator("input:required, textarea:required")).toHaveCount(4);
    await expect(plainPage.locator("link[rel='canonical']")).toHaveAttribute("href", "http://localhost:3000/contact");
  } finally {
    await context.close();
  }
});
