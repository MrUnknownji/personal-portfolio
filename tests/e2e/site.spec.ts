import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home is accessible, indexable and ships the site's look", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Sandeep Kumar" })).toBeVisible();
  await expect(page.locator(".ld-tblock").first()).toContainText(
    "Assistant System Engineer at TCS",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index, follow/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/?$/,
  );
  await expect(page.locator(".ld-sheet")).toHaveCount(4);
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-ldt-surface", "flat");
  await expect(html).toHaveAttribute("data-ldt-lines", "ruled");
  await expect(html).toHaveAttribute("data-ldt-cursor", "dot");
  await expect(html).toHaveAttribute("style", /--ldt-accent:\s*#7fe3b4/);
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent())!,
  );
  expect(data["@graph"].map((node: { "@type": string }) => node["@type"])).toEqual([
    "WebSite",
    "Person",
    "ProfilePage",
  ]);
  const [site, person, profile] = data["@graph"];
  expect(profile.mainEntity["@id"]).toBe(person["@id"]);
  expect(profile.isPartOf["@id"]).toBe(site["@id"]);
  expect(person.jobTitle).toBe("Assistant System Engineer");
  expect(person.worksFor[0].name).toContain("Tata Consultancy Services");
  expect(person.sameAs).toContain("https://github.com/MrUnknownji");
  expect(person.sameAs).toContain("https://linkedin.com/in/sandeep-kumar-sk1707");
  expect(person.hasCredential).toHaveLength(12);
  for (const credential of person.hasCredential) {
    const card = page.locator(`#credentials a[href="${credential.url}"]`);
    await expect(card).toContainText(credential.name);
    await expect(card).toContainText(credential.publisher.name);
  }
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

test("the hero makes selected work and career details easy to reach", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const hero = page.locator(".ld-hero");
  const work = hero.getByRole("link", { name: "Explore selected work" });
  await expect(work).toBeVisible();
  await expect(work).toHaveAttribute("href", "#work");
  await expect(hero.getByRole("link", { name: /Résumé PDF/ })).toBeVisible();
  const details = (await hero.locator(".ld-tblock").boundingBox())!;
  const actions = [
    work,
    hero.getByRole("link", { name: /Résumé PDF/ }),
    hero.getByRole("button", { name: "Copy email" }),
    hero.getByRole("link", { name: "GitHub" }),
    hero.getByRole("link", { name: "LinkedIn" }),
  ];
  for (const action of actions) {
    await expect(action).toBeVisible();
    const box = (await action.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(details.x - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(details.x + details.width + 1);
  }
  if (testInfo.project.name.includes("mobile")) {
    const summary = await hero.locator(".ld-thesis").boundingBox();
    const portrait = await hero.locator(".ld-portrait").boundingBox();
    expect(summary!.y + summary!.height).toBeLessThan(portrait!.y);
  }
  await work.click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole("heading", { name: "Work that holds up." })).toBeVisible();
});

test("the mobile name bounces without reflowing the hero", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "Mobile name interaction");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const display = page.locator(".ld-hero .ld-display");
  const portrait = page.locator(".ld-hero .ld-portrait");
  const letter = display.locator(".ld-ch").first();
  const initial = (await display.boundingBox())!;
  const initialPortrait = (await portrait.boundingBox())!;
  const initialFont = await letter.evaluate((el) => getComputedStyle(el).fontVariationSettings);
  const bounds = (await letter.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  try {
    await expect
      .poll(() => letter.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe("none");
    expect(await letter.evaluate((el) => getComputedStyle(el).fontVariationSettings)).toBe(
      initialFont,
    );
    expect((await display.boundingBox())!.height).toBeCloseTo(initial.height, 1);
    expect((await portrait.boundingBox())!.y).toBeCloseTo(initialPortrait.y, 1);
  } finally {
    await page.mouse.up();
  }
  expect((await display.boundingBox())!.height).toBeCloseTo(initial.height, 1);
  expect((await portrait.boundingBox())!.y).toBeCloseTo(initialPortrait.y, 1);
});

test("every page renders in the site shell with its own canonical address", async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of ["/my-projects", "/my-projects/9", "/quick", "/motion"]) {
    await page.goto(path);
    await expect(page.locator(".ld-top")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${path.replace(/\//g, "\\/")}$`),
    );
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((violation) => `${path}: ${violation.id}`)).toEqual([]);
  }
  const missing = await page.goto("/not-a-sheet");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /isn.t in the set/ })).toBeVisible();
});

test("old review addresses redirect to the same page at the root", async ({ page }) => {
  await page.goto("/review/quick");
  await expect(page).toHaveURL(/\/quick$/);
  await page.goto("/review");
  await expect(page).toHaveURL(/\/$/);
});

test("project sheets have no hold-to-inspect layer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-ld-inspect], [data-ld-layer], #ld-holdring")).toHaveCount(0);
});

test("the race preview packet centers sit on their dashed tracks", async ({ page }) => {
  await page.goto("/");
  const preview = page.locator(".ld-lab").filter({ hasText: "Two bids, one price" });
  const distances = await preview.locator(".ld-preview").evaluate((svg) => {
    const wires = [...svg.querySelectorAll<SVGPathElement>(".ld-preview-wire")];
    const packets = [...svg.querySelectorAll<SVGCircleElement>(".ld-preview-packet")];
    return packets.map((packet, index) => {
      const path = wires[index];
      const length = path.getTotalLength();
      const cx = packet.cx.baseVal.value;
      const cy = packet.cy.baseVal.value;
      let closest = Infinity;
      for (let sample = 0; sample <= 1000; sample++) {
        const point = path.getPointAtLength((length * sample) / 1000);
        closest = Math.min(closest, Math.hypot(point.x - cx, point.y - cy));
      }
      return closest;
    });
  });
  expect(distances).toHaveLength(2);
  for (const distance of distances) expect(distance).toBeLessThan(0.5);
});

test("portfolio controls suppress touch tint and retain keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const clear = "rgba(0, 0, 0, 0)";
  await expect(page.locator("html")).toHaveCSS("-webkit-tap-highlight-color", clear);
  const toggles = page.locator(".ld-lab-toggle");
  await expect(toggles).toHaveCount(2);
  const first = toggles.first();
  await first.focus();
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "solid");
  for (const toggle of await toggles.all()) {
    await expect(toggle).toHaveCSS("-webkit-tap-highlight-color", clear);
    await expect(toggle).toHaveCSS("user-select", "none");
  }
  await expect(page.locator(".ld-hero .ld-key").first()).toHaveCSS(
    "-webkit-tap-highlight-color",
    clear,
  );
  await page.getByRole("button", { name: "Two bids, one price" }).click();
  const rule = page.getByRole("radio", { name: "Authority + IDs" });
  await expect(rule).toHaveCSS("-webkit-tap-highlight-color", clear);
  await expect(rule).toHaveCSS("user-select", "none");
  await rule.click();
  await expect(rule).toHaveAttribute("aria-checked", "true");
});

test("lab cards open in place and close again", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByRole("button", { name: "A storyboard grid" });
  const race = page.getByRole("button", { name: "Two bids, one price" });
  await grid.scrollIntoViewIfNeeded();
  await expect(page.locator(".ld-tile")).toHaveCount(0);
  await grid.click();
  await expect(grid).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".ld-tile")).toHaveCount(6);
  await race.click();
  await expect(grid).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".ld-tile")).toHaveCount(0);
  await expect(page.getByRole("radiogroup", { name: "Bidder A's network" })).toBeVisible();
  await race.click();
  await expect(race).toHaveAttribute("aria-expanded", "false");
});

test("a dragged beat lands on a free cell even while the readout updates", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "A storyboard grid" }).click();
  await expect(page.locator(".ld-tile")).toHaveCount(6);
  // Pointer input goes to the view transition's overlay until the morph finishes.
  await expect(page.locator("html")).not.toHaveClass(/ld-vt-lab/);
  const beat = page.locator(".ld-tile").nth(5);
  await beat.scrollIntoViewIfNeeded();
  await expect(beat).toHaveAccessibleName(/Outro.*cell D2/);
  const box = (await beat.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  for (let step = 1; step <= 12; step++) {
    await page.mouse.move(box.x + 30 - step * 12, box.y + 30);
  }
  await page.mouse.up();
  await expect(page.locator(".ld-readout")).toContainText(/Outro landed on [A-Z]\d/);
  await expect(beat).not.toHaveClass(/is-dragging/);
  await expect(beat).not.toHaveAccessibleName(/cell D2/);
});

test("dragging a beat never selects its text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "A storyboard grid" }).click();
  await expect(page.locator(".ld-tile")).toHaveCount(6);
  await expect(page.locator("html")).not.toHaveClass(/ld-vt-lab/);
  const beat = page.locator(".ld-tile").nth(5);
  await beat.scrollIntoViewIfNeeded();
  await expect(beat).toHaveCSS("user-select", "none");
  await beat.dblclick();
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? "")).toBe("");
});

test("two bids: signal bars set the network and a run ends with a verdict", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Two bids, one price" }).click();
  const bars = page.getByRole("radiogroup", { name: "Bidder B's network" });
  await expect(bars.getByRole("radio", { checked: true })).toHaveAccessibleName(/3G, 300 ms/);
  await bars.getByRole("radio", { checked: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(bars.getByRole("radio", { checked: true })).toHaveAccessibleName(/4G, 120 ms/);
  await page.getByRole("button", { name: /Both bid/ }).click();
  await expect(page.locator(".ld-rl-verdict")).toContainText("lost update");
  await page.getByRole("radio", { name: "Authority + IDs" }).click();
  await page.getByRole("button", { name: /Both bid/ }).click();
  await expect(page.locator(".ld-rl-verdict")).toContainText("exactly once");
  const results = await new AxeBuilder({ page }).include(".ld-rl").analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

test("keyboard: arrows move a storyboard beat", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "A storyboard grid" }).click();
  const beat = page.locator(".ld-tile").first();
  await expect(beat).toHaveAccessibleName(/Hook.*cell A1/);
  await beat.scrollIntoViewIfNeeded();
  await beat.focus();
  await page.keyboard.press("ArrowRight");
  await expect(beat).toHaveAccessibleName(/Hook.*cell B1/);
  await expect(page.locator(".ld-readout")).toContainText("Hook landed on B1");
});

test("nothing moves on its own: the only time-based animations are ones the visitor started", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForTimeout(1500);
  const timeBased = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter((animation) => animation.timeline === document.timeline)
        .filter((animation) => animation.playState === "running")
        .filter(
          (animation) =>
            !(animation instanceof CSSAnimation && animation.animationName === "ld-pin-float"),
        ).length,
  );
  expect(timeBased).toBe(0);
});

test("the header keeps the résumé and the night switch, and makes no sound", async ({ page }) => {
  await page.goto("/");
  const header = page.locator(".ld-top");
  await expect(header.getByRole("link", { name: /Résumé/ })).toBeVisible();
  await expect(header.getByRole("switch", { name: "Night" })).toBeVisible();
  await expect(header.getByRole("switch", { name: "Sound" })).toHaveCount(0);
});

test("night draft persists across pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("switch", { name: "Night" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ld-theme", "dark");
  await page.goto("/quick");
  await expect(page.locator("html")).toHaveAttribute("data-ld-theme", "dark");
  await expect(page.getByRole("switch", { name: "Night" })).toHaveAttribute("aria-checked", "true");
});

test("the note form validates before sending", async ({ page }) => {
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Send note" }).click();
  await expect(page.locator("#ld-contact-name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#ld-contact-name")).toBeFocused();
});

test("robots.txt and the sitemap open the site to crawlers", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("Disallow: /api/");
  expect(robots).not.toContain("/review");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/my-projects", "/quick", "/motion", "/my-projects/9"])
    expect(sitemap).toContain(`${path}</loc>`);
});

test("pages send security headers", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the tweak panel loads on demand and its colour picker stays on screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#ldt-panel")).toHaveCount(0);
  await page.getByRole("button", { name: /Tweaks/ }).click();
  const panel = page.getByRole("complementary", { name: "Tweaks and toys" });
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Any colour" }).click();
  const picker = page.locator(".ldt-picker");
  await expect(picker).toBeInViewport({ ratio: 0.98 });
  await page.getByRole("textbox", { name: "Hex colour" }).fill("#ff9a7d");
  await expect(page.locator("html")).toHaveAttribute("style", /--ldt-accent:\s*#ff9a7d/);
  await page.getByRole("button", { name: "Reset all" }).click();
  await expect(page.locator("html")).toHaveAttribute("style", /--ldt-accent:\s*#7fe3b4/);
});

test("lazy tweak styles and alternate fonts still apply when selected", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Tweaks/ }).click();
  const panel = page.getByRole("complementary", { name: "Tweaks and toys" });
  await expect(panel).toBeVisible();
  await panel.getByText("Warm", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ldt-paper", "warm");
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ld-paper").trim(),
      ),
    )
    .toBe("#efebe2");
  await panel.getByText("Typography").click();
  await panel.getByText("Fraunces", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ldt-display", "fraunces");
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.querySelector(".ld")!).getPropertyValue("--ldf-fraunces").trim(),
      ),
    )
    .not.toBe("");
  await page.getByRole("button", { name: "Reset all" }).click();
});

test("portrait defers on narrow phones and preloads crisp AVIF on tablet and desktop", async ({
  page,
}, testInfo) => {
  const isMobile = testInfo.project.name.includes("mobile");
  if (!isMobile) await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");

  const portrait = page.locator(".ld-portrait picture img");
  await expect(portrait).toHaveAttribute("loading", "lazy");
  await expect(portrait).toHaveAttribute("fetchpriority", "low");

  const preloadState = await page.evaluate(() => {
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="preload"][as="image"]');
    return {
      exists: Boolean(link),
      media: link?.media ?? "",
      matches: link?.media ? window.matchMedia(link.media).matches : true,
      type: link?.type ?? "",
      fetchPriority: link?.getAttribute("fetchpriority") ?? "",
    };
  });
  expect(preloadState.exists).toBe(true);
  expect(preloadState.type).toBe("image/avif");
  expect(preloadState.fetchPriority).toBe("high");
  expect(preloadState.matches).toBe(!isMobile);

  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toBeVisible();
  await expect
    .poll(() => portrait.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  expect(await portrait.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\.avif$/);
});

test("delayed web fonts keep hero layout shift well below 0.05 across devices", async ({
  page,
}) => {
  await page.route("**/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.continue();
  });
  await page.addInitScript(() => {
    const w = window as unknown as { __e2eCls: number };
    w.__e2eCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value?: number;
        hadRecentInput?: boolean;
      })[]) {
        if (!entry.hadRecentInput && typeof entry.value === "number") w.__e2eCls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const cls = await page.evaluate(() => (window as unknown as { __e2eCls: number }).__e2eCls);
  expect(cls).toBeLessThan(0.05);
});

test("rapid viewport resizing keeps RaceLab playhead and SnapField tiles within bounds", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 860 });
  await page.goto("/");

  await page.getByRole("button", { name: "Two bids, one price" }).click();
  await page.getByRole("button", { name: /Both bid/ }).click();
  await expect(page.locator(".ld-rl-verdict")).toContainText("lost update");

  // Resize from desktop down to a narrow phone after a completed run.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const track = document.querySelector(".ld-rl-track")?.getBoundingClientRect();
        const head = document.querySelector(".ld-rl-head")?.getBoundingClientRect();
        if (!track || !head) return 999;
        return Math.abs(head.left + head.width / 2 - track.right);
      }),
    )
    .toBeLessThan(3);

  await page.getByRole("button", { name: "A storyboard grid" }).click();
  await expect(page.locator(".ld-tile")).toHaveCount(6);
  for (const [width, height] of [
    [900, 900],
    [360, 740],
    [1200, 860],
  ]) {
    await page.setViewportSize({ width, height });
  }
  const outOfBounds = await page.evaluate(() => {
    const field = document.querySelector(".ld-field")?.getBoundingClientRect();
    if (!field) return -1;
    return [...document.querySelectorAll(".ld-tile")]
      .map((tile) => tile.getBoundingClientRect())
      .filter(
        (rect) =>
          rect.left < field.left - 2 ||
          rect.right > field.right + 2 ||
          rect.bottom > field.bottom + 2,
      ).length;
  });
  expect(outOfBounds).toBe(0);
  expect(errors).toEqual([]);
});

test("offline lazy chunk errors fail gracefully without poisoning retry once back online", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  await page.addInitScript(() => {
    const w = window as unknown as { __unhandled: string[] };
    w.__unhandled = [];
    window.addEventListener("unhandledrejection", (event) => {
      w.__unhandled.push(String(event.reason));
    });
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto("/", { waitUntil: "networkidle" });

  let offline = true;
  await page.route("**/_next/static/chunks/**", (route) => {
    if (offline) return route.abort("internetdisconnected");
    return route.continue();
  });

  // Night switch snaps visually even when the springs chunk cannot load.
  const night = page.getByRole("switch", { name: "Night" });
  await night.click();
  await expect(page.locator("html")).toHaveAttribute("data-ld-theme", "dark");
  await expect
    .poll(() => page.locator(".ld-drop-knob").evaluate((el) => (el as HTMLElement).style.transform))
    .toMatch(/translateX\(16/);

  // Lab study shows a recoverable message offline, then opens cleanly after reconnecting.
  const grid = page.getByRole("button", { name: "A storyboard grid" });
  await grid.click();
  await expect(page.locator(".ld-lab").first()).toContainText("Unable to load this study");

  // Tweaks hover/click while offline produces no uncaught error.
  const tweaks = page.getByRole("button", { name: /Tweaks/ });
  await tweaks.click();
  await expect(page.locator("#ldt-panel")).toHaveCount(0);

  offline = false;
  await grid.click();
  await expect(grid).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".ld-tile")).toHaveCount(6);

  const unhandled = await page.evaluate(
    () => (window as unknown as { __unhandled: string[] }).__unhandled,
  );
  expect(pageErrors).toEqual([]);
  expect(unhandled).toEqual([]);
});

test("case study defers below-the-fold films behind click-to-play lazy CDN posters", async ({
  page,
}) => {
  const mp4Requests: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes(".mp4")) mp4Requests.push(req.url());
  });
  await page.goto("/my-projects/13", { waitUntil: "load" });
  await expect(page.locator(".ld-film-figure video")).toHaveCount(0);
  const posters = page.locator(".ld-film-poster-btn img");
  await expect(posters).toHaveCount(2);
  await expect(posters.first()).toHaveAttribute("loading", "lazy");
  expect(mp4Requests).toEqual([]);
  await posters.first().scrollIntoViewIfNeeded();
  await expect(posters.first()).toHaveAttribute(
    "src",
    /res\.cloudinary\.com\/dfwgprzxo\/image\/upload\/.*portfolio\/projects\/framerelay\/showcase-poster\.webp/,
  );
  await expect
    .poll(
      () =>
        posters.first().evaluate((img: HTMLImageElement) => (img.complete ? img.naturalWidth : 0)),
      { timeout: 10_000 },
    )
    .toBeGreaterThan(0);
});

test("delayed lazy chunks preserve toggle parity for Tweaks and Lab cards", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto("/", { waitUntil: "networkidle" });

  // Delay all subsequent on-demand chunk fetches so double-toggles and Escape run while pending.
  await page.route("**/_next/static/chunks/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });

  // 1) TweakLauncher: double-click while chunk is pending must leave the panel closed.
  const tweaksBtn = page.getByRole("button", { name: /Tweaks/ });
  await tweaksBtn.click();
  await tweaksBtn.click();
  await page.waitForTimeout(500);
  await expect(tweaksBtn).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#ldt-panel")).toBeHidden();

  // Shift+T then Escape -> stays closed; then explicit click -> opens cleanly.
  await page.keyboard.press("Shift+T");
  await page.keyboard.press("Escape");
  await expect(tweaksBtn).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#ldt-panel")).toBeHidden();
  await tweaksBtn.click();
  await expect(page.getByRole("complementary", { name: "Tweaks and toys" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tweaksBtn).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#ldt-panel")).toBeHidden();

  // 2) LabStudies: double-click SnapField while pending -> stays closed; click Snap then Race -> opens Race.
  const snapBtn = page.getByRole("button", { name: "A storyboard grid" });
  const raceBtn = page.getByRole("button", { name: "Two bids, one price" });
  await snapBtn.scrollIntoViewIfNeeded();
  await snapBtn.click();
  await snapBtn.click();
  await page.waitForTimeout(500);
  await expect(snapBtn).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".ld-tile")).toHaveCount(0);

  await snapBtn.click();
  await raceBtn.click();
  await expect(raceBtn).toHaveAttribute("aria-expanded", "true");
  await expect(snapBtn).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /Both bid/ })).toBeVisible();

  // Navigating away mid-interaction never leaves ld-vt-lab stuck.
  await page.locator('.ld-nav a[href="/my-projects"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "Selected work." })).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/ld-vt-lab/);
  expect(pageErrors).toEqual([]);
});

test("night toggle settles at updated track width if resized mid-animation", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const night = page.getByRole("switch", { name: "Night" });
  await night.hover();
  await page.waitForTimeout(100);
  await night.click();
  // Resize the track mid-spring-animation from 40px to 64px (expected travel = 40px).
  await page.evaluate(() => {
    const track = document.querySelector<HTMLElement>(".ld-drop-track");
    if (track) track.style.width = "64px";
  });
  await expect
    .poll(() =>
      page.locator(".ld-drop-knob").evaluate((el) => {
        const match = /translateX\(([-\d.]+)px\)/.exec((el as HTMLElement).style.transform);
        return match ? Number(match[1]) : -1;
      }),
    )
    .toBeCloseTo(40, 0);
});

test("toys reach the whole site and put it back exactly", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop toy check");
  await page.goto("/");
  const touched = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>("#ld-main *, .ld-top *, .ld-footer *")].filter(
          (el) =>
            el.style.visibility === "hidden" ||
            el.style.willChange ||
            el.getAnimations().some((animation) => !(animation instanceof CSSAnimation)) ||
            (el.style.transform && !el.matches(".ld-drop-knob")),
        ).length,
    );
  const before = await touched();
  for (const toy of ["gravity", "float", "snap", "burn", "party"]) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press("Shift+T");
    await page.locator(`[data-toy="${toy}"]`).click();
    const back = page.getByRole("button", { name: /Put it back|Stop the party/ });
    await expect(back).toBeVisible();
    if (toy === "snap") {
      // Half of everything, including what is far below the fold.
      const below = await page.evaluate(
        () =>
          [...document.querySelectorAll<HTMLElement>(".ldp-dusting")].filter(
            (el) => el.getBoundingClientRect().top > window.innerHeight * 2,
          ).length,
      );
      expect(below).toBeGreaterThan(5);
    }
    // The page keeps scrolling while a toy runs.
    await page.mouse.wheel(0, 900);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    if (toy === "party") {
      await expect(page.getByRole("button", { name: "Sound" })).toBeVisible();
      // The hidden seek bar is a real slider.
      await expect(page.getByRole("slider", { name: "Song position" })).toBeAttached();
      // The track switcher moves on to the next track, and the sign says so.
      const next = page.getByRole("button", { name: /^Now playing .+\. Play the next track/ });
      const label = await next.getAttribute("aria-label");
      const upcoming = label!.split("Play the next track: ")[1];
      await next.click();
      await expect(page.locator(".ldp-sign-track")).toContainText(upcoming);
      await expect(next).toHaveAttribute("aria-label", new RegExp(`^Now playing ${upcoming}\\.`));
    }
    await back.click();
    await expect(
      page.locator(".ldp-club, .ldp-canvas, .ldp-caption, .ldp-dusting, .ldp-seek, .ldp-subs"),
    ).toHaveCount(0);
    await expect.poll(touched).toBe(before);
    await expect(page.locator("html")).toHaveAttribute("style", /--ldt-accent:\s*#7fe3b4/);
  }
});

test("accessibility and focus restoration cover RaceLab, modified TweakPanel, and ProjectIndex", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });

  // RaceLab segmented radiogroups resolve valid slugified aria-labelledby IDs.
  await page.getByRole("button", { name: "Two bids, one price" }).click();
  await expect(page.getByRole("radiogroup", { name: "Server rule" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "Network trouble" })).toBeVisible();

  // Modified TweakPanel has zero Axe violations (no nested-interactive) and restores focus on Escape.
  const launch = page.getByRole("button", { name: /Tweaks/ });
  await launch.click();
  await expect(page.locator("#ldt-panel")).toBeVisible();
  await page.locator("#ldt-panel .ldt-swatches label").nth(2).click();
  await expect(page.getByRole("button", { name: "Reset Colour" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Accent" })).toBeVisible();

  const axe = await new AxeBuilder({ page }).include("#ldt-panel").analyze();
  expect(axe.violations).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(page.locator("#ldt-panel")).toBeHidden();
  await expect(launch).toBeFocused();

  // ProjectIndex Clear filters restores focus to #ld-project-search instead of dropping to body.
  await page.goto("/my-projects", { waitUntil: "networkidle" });
  const search = page.locator("#ld-project-search");
  await search.fill("zzzzz-no-matching-project");
  const clearBtn = page.getByRole("button", { name: "Clear filters" });
  await expect(clearBtn).toBeVisible();
  await clearBtn.click();
  await expect(search).toBeFocused();
});

test("dark custom accent preserves Night switch contrast and offline Party click stays clean", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  await page.addInitScript(() => {
    const w = window as unknown as { __unhandled: string[] };
    w.__unhandled = [];
    window.addEventListener("unhandledrejection", (event) => {
      w.__unhandled.push(String(event.reason));
    });
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto("/", { waitUntil: "networkidle" });

  // Apply dark custom accent #1e3a8a via Paste -> Apply and verify focus returns to Paste.
  await page.getByRole("button", { name: /Tweaks/ }).click();
  const pasteBtn = page.locator("#ldt-panel").getByRole("button", { name: "Paste" });
  await pasteBtn.click();
  await page.locator(".ldt-import textarea").fill(JSON.stringify({ accent: "#1e3a8a" }));
  await page.locator(".ldt-import").getByRole("button", { name: "Apply" }).click();
  await expect(pasteBtn).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("style", /--ldt-accent-ink-dark:/);

  // Close Tweaks, toggle Night, and confirm the moon knob icon stays dark (#15170f) on ivory.
  await page.keyboard.press("Escape");
  await page.getByRole("switch", { name: "Night" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ld-theme", "dark");
  await expect
    .poll(() =>
      page.locator(".ld-drop-knob").evaluate((el) => {
        const style = getComputedStyle(el);
        return { color: style.color, background: style.backgroundColor };
      }),
    )
    .toEqual({ color: "rgb(21, 23, 15)", background: "rgb(255, 254, 246)" });

  // Clicking Party while lazy chunks are offline must clean up without unhandled rejections.
  await page.getByRole("button", { name: /Tweaks/ }).click();
  await page.route("**/_next/static/chunks/**", (route) => route.abort("internetdisconnected"));
  await page.locator('[data-toy="party"]').click();
  await page.waitForTimeout(200);

  const unhandled = await page.evaluate(
    () => (window as unknown as { __unhandled: string[] }).__unhandled,
  );
  expect(pageErrors).toEqual([]);
  expect(unhandled).toEqual([]);
});

test("tablet case study gallery requests w<=960 images instead of overshooting to w=1440", async ({
  browser,
  baseURL,
}, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Tablet DPR sizing check");
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 768, height: 1024 },
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    const galleryWidths: number[] = [];
    page.on("response", (res) => {
      const url = res.url();
      if (url.includes("res.cloudinary.com/") && url.includes("portfolio/projects/framerelay/")) {
        if (
          url.includes("reel.webp") ||
          url.includes("showcase-poster.webp") ||
          url.includes("home-featured.webp")
        )
          return;
        const match = url.match(/w_(\d+)/);
        if (match) galleryWidths.push(Number(match[1]));
      }
    });
    await page.goto("/my-projects/13", { waitUntil: "networkidle" });
    await page.locator(".ld-shot-frame").first().scrollIntoViewIfNeeded();
    await expect.poll(() => galleryWidths.length).toBeGreaterThan(0);
    for (const w of galleryWidths) {
      expect(w).toBeLessThanOrEqual(960);
    }
  } finally {
    await context.close();
  }
});

test("homepage featured order, CruxLog card, Vani case study, and AudioVibes removal hold", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });

  // Prioritized primary nav and footer-hosted decorative Tweaks.
  await expect(page.locator(".ld-nav a")).toHaveText(["Work", "All projects", "About", "Contact"]);
  await expect(page.locator("footer .ldt-launch")).toBeVisible();

  // Exact featured order: 1 FrameRelay Studio, 2 Vani, 3 Mirror Wallpapers, 4 BidStrike.
  const sheetTitles = await page.locator(".ld-sheet h3").allTextContents();
  expect(sheetTitles).toEqual(["FrameRelay Studio", "Vani", "Mirror Wallpapers", "BidStrike"]);

  // Prominent CruxLog card with separate working YouTube (@cruxlog) and Instagram (@cruxlogs) links.
  const cruxCard = page.locator("#ld-cruxlog");
  await cruxCard.scrollIntoViewIfNeeded();
  await expect(cruxCard).toBeVisible();
  await expect(cruxCard.locator('a[href="https://www.youtube.com/@cruxlog"]')).toBeVisible();
  await expect(cruxCard.locator('a[href="https://www.instagram.com/cruxlogs/"]')).toBeVisible();
  await expect
    .poll(() =>
      cruxCard.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth),
    )
    .toBeGreaterThan(0);

  // Full project list keeps OmniMart & YouTube Content OS and removes AudioVibes.
  await page.goto("/my-projects", { waitUntil: "networkidle" });
  const omniLink = page.locator('a[href="/my-projects/10"]');
  await omniLink.scrollIntoViewIfNeeded();
  await expect(omniLink).toBeVisible();
  const contentOsLink = page.locator('a[href="/my-projects/8"]');
  await contentOsLink.scrollIntoViewIfNeeded();
  await expect(contentOsLink).toBeVisible();
  const projectListText = (await page.locator("#ld-main").textContent()) ?? "";
  expect(projectListText).not.toMatch(/Audio\s*Vibes/i);

  const removedRoute = await page.goto("/my-projects/1");
  expect(removedRoute?.status()).toBe(404);

  // Vani detailed case study loads cleanly, shows >=8 real screenshots, both official Clearleaf
  // YouTube promos (lazy click-to-load, no eager iframes), distinguishes 1.5.0 vs 1.6, and passes Axe.
  await page.goto("/my-projects/14", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Vani" })).toBeVisible();
  await expect(page.locator("#ld-main")).toContainText("1.5.0");
  await expect(page.locator("#ld-main")).toContainText("live on Google Play");
  await expect(page.locator("#ld-main")).toContainText(/Next update 1\.6 \(preview\)/);
  await expect(
    page.locator('a[href="https://play.google.com/store/apps/details?id=com.clearleaf.vani"]'),
  ).toBeVisible();
  const vaniShotCount = await page.locator(".ld-shot-frame img").count();
  expect(vaniShotCount).toBeGreaterThanOrEqual(8);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator('a[href="https://www.youtube.com/watch?v=ZLSmRtYZvCY"]')).toBeVisible();
  await expect(page.locator('a[href="https://www.youtube.com/watch?v=OLAjrRgLqIc"]')).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".ld-cover-frame img")
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth),
    )
    .toBeGreaterThan(0);
  const vaniAxe = await new AxeBuilder({ page }).analyze();
  expect(vaniAxe.violations).toEqual([]);

  // Click-to-load YouTube promo embeds youtube-nocookie.com only on interaction.
  await page.getByRole("button", { name: /Play English video/i }).click();
  await expect(page.locator('iframe[src*="youtube-nocookie.com/embed/ZLSmRtYZvCY"]')).toBeVisible();

  // FrameRelay case study defers video download until Play is clicked, then mounts playable CDN MP4.
  const eagerVideos: string[] = [];
  const onReq = (req: { url: () => string }) => {
    if (req.url().includes(".mp4")) eagerVideos.push(req.url());
  };
  page.on("request", onReq);
  await page.goto("/my-projects/13", { waitUntil: "networkidle" });
  expect(eagerVideos).toEqual([]);
  await expect(page.locator("video")).toHaveCount(0);
  page.off("request", onReq);

  const playShowcase = page
    .getByRole("button", { name: /Play Website & services showcase/i })
    .first();
  await playShowcase.scrollIntoViewIfNeeded();
  await playShowcase.click();
  const videoEl = page.locator("video").first();
  await expect(videoEl).toBeVisible();
  await expect(videoEl.locator("source")).toHaveAttribute(
    "src",
    /res\.cloudinary\.com\/dfwgprzxo\/video\/upload\/.*portfolio\/projects\/framerelay\/showcase\.mp4/,
  );
  await expect
    .poll(() => videoEl.evaluate((v: HTMLVideoElement) => v.readyState), { timeout: 15_000 })
    .toBeGreaterThanOrEqual(1);
});

test("home stays at scroll top on initial load and routes emit zero Next.js warnings", async ({
  page,
}) => {
  const issues: string[] = [];
  page.on("pageerror", (error) => issues.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (
      type === "error" ||
      (type === "warning" &&
        /hydration|scroll-behavior|loader.*width|next-image-missing-loader-width/i.test(text))
    ) {
      issues.push(`${type}: ${text}`);
    }
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("#ld-contact-name")).not.toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("data-scroll-behavior", "smooth");

  await page.locator('.ld-nav a[href="/my-projects"]').first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Selected work." })).toBeVisible();

  for (const path of ["/my-projects/13", "/my-projects/14", "/motion"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }

  expect(issues).toEqual([]);
});

test("party streams cross-origin Cloudinary audio with nonzero Web Audio analyser samples across track switches", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop Web Audio Party check");
  test.setTimeout(45_000);

  // Instrument Audio + AnalyserNode before page scripts run so we observe real PCM energy,
  // crossOrigin setting, and track switching without mutating app code.
  await page.addInitScript(() => {
    const state = {
      crossOriginBeforeSrc: [] as Array<string | null>,
      srcs: [] as string[],
      maxFreqByte: 0,
      maxFreqByTrack: {} as Record<string, number>,
      currentSrc: "",
    };
    (window as unknown as { __partyAudioProbe: typeof state }).__partyAudioProbe = state;

    const origSrc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
    if (origSrc?.set) {
      Object.defineProperty(HTMLMediaElement.prototype, "src", {
        configurable: true,
        get() {
          return origSrc.get?.call(this);
        },
        set(val: string) {
          state.crossOriginBeforeSrc.push(this.crossOrigin);
          state.srcs.push(val);
          state.currentSrc = val;
          return origSrc.set!.call(this, val);
        },
      });
    }

    const origGetFreq = AnalyserNode.prototype.getByteFrequencyData;
    AnalyserNode.prototype.getByteFrequencyData = function (array: Uint8Array<ArrayBuffer>) {
      origGetFreq.call(this, array);
      let peak = 0;
      for (let i = 0; i < array.length; i += 1) {
        if (array[i] > peak) peak = array[i];
      }
      if (peak > state.maxFreqByte) state.maxFreqByte = peak;
      if (state.currentSrc) {
        state.maxFreqByTrack[state.currentSrc] = Math.max(
          state.maxFreqByTrack[state.currentSrc] ?? 0,
          peak,
        );
      }
    };
  });

  const corsOrCspIssues: string[] = [];
  page.on("console", (msg) => {
    const text = msg.text();
    if (/cors|outputs zeroes|content security policy|refused to/i.test(text)) {
      corsOrCspIssues.push(`${msg.type()}: ${text}`);
    }
  });

  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Tweaks/ }).click();
  await page.locator('[data-toy="party"]').click();
  await expect(page.getByRole("button", { name: "Stop the party" })).toBeVisible();

  // Wait for first Cloudinary track to decode and produce nonzero Web Audio spectrum samples.
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            (window as unknown as { __partyAudioProbe: { maxFreqByte: number } }).__partyAudioProbe
              .maxFreqByte,
        ),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  // Switch to the next track and confirm the second Cloudinary track also yields nonzero samples.
  const nextBtn = page.getByRole("button", { name: /^Now playing .+\. Play the next track/ });
  await nextBtn.click();

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const probe = (
            window as unknown as {
              __partyAudioProbe: { srcs: string[]; maxFreqByTrack: Record<string, number> };
            }
          ).__partyAudioProbe;
          const unique = [...new Set(probe.srcs.filter((s) => s.includes("res.cloudinary.com")))];
          if (unique.length < 2) return 0;
          return probe.maxFreqByTrack[unique[1]] ?? 0;
        }),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  const probe = await page.evaluate(
    () =>
      (
        window as unknown as {
          __partyAudioProbe: {
            crossOriginBeforeSrc: Array<string | null>;
            srcs: string[];
            maxFreqByTrack: Record<string, number>;
          };
        }
      ).__partyAudioProbe,
  );
  expect(probe.srcs.length).toBeGreaterThanOrEqual(2);
  for (const co of probe.crossOriginBeforeSrc) {
    expect(co).toBe("anonymous");
  }
  expect(corsOrCspIssues).toEqual([]);

  await page.getByRole("button", { name: "Stop the party" }).click();
});

test("hero floating credential pins and 12-badge collection work across desktop, mobile, themes, and reduced motion", async ({
  page,
}, testInfo) => {
  const isMobile = testInfo.project.name.includes("mobile");
  await page.goto("/");

  const portrait = page.locator(".ld-hero .ld-portrait");
  await expect(portrait).toBeVisible();
  await expect(portrait).not.toHaveClass(/\bld-soft\b/);
  await expect(page.locator(".ld-portrait-notes")).toHaveCount(0);

  // Portrait uses a smooth CSS mask fade instead of a mint backdrop card.
  const maskImage = await portrait.locator("picture").evaluate((el) => {
    const style = getComputedStyle(el);
    return style.maskImage || style.webkitMaskImage;
  });
  expect(maskImage).toContain("linear-gradient");

  const pinButtons = portrait.locator(".ld-pin-btn");
  await expect(pinButtons).toHaveCount(5);
  const morePill = portrait.locator(".ld-pin-more");
  await expect(morePill).toContainText("+7");
  await expect(morePill).toHaveAttribute("href", "#credentials");

  // Badges float transparently with no bulky visible backplate or border.
  const pinStyle = await pinButtons.first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, border: s.borderTopWidth, filter: s.filter };
  });
  expect(pinStyle.bg).toBe("rgba(0, 0, 0, 0)");
  expect(pinStyle.border).toBe("0px");
  expect(pinStyle.filter).toContain("drop-shadow");

  // Scroll portrait into view so lazy badge artwork decodes cleanly on mobile too.
  await portrait.scrollIntoViewIfNeeded();
  for (let i = 0; i < 5; i++) {
    await expect
      .poll(() =>
        pinButtons
          .nth(i)
          .locator("img")
          .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
  }

  // On desktop, pins stay clear of the left hero column and central portrait face.
  if (!isMobile) {
    const heroBodyBox = (await page.locator(".ld-hero-body").boundingBox())!;
    const portraitBox = (await portrait.boundingBox())!;
    const faceBox = {
      x: portraitBox.x + portraitBox.width * 0.36,
      y: portraitBox.y + portraitBox.height * 0.16,
      width: portraitBox.width * 0.32,
      height: portraitBox.height * 0.32,
    };
    for (let i = 0; i < 5; i++) {
      const box = (await pinButtons.nth(i).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(heroBodyBox.x + heroBodyBox.width - 2);
      const overlapsFace =
        box.x < faceBox.x + faceBox.width &&
        box.x + box.width > faceBox.x &&
        box.y < faceBox.y + faceBox.height &&
        box.y + box.height > faceBox.y;
      expect(overlapsFace, `pin ${i} should not cover the face`).toBe(false);
    }
  } else {
    // Mobile viewport has zero horizontal overflow from pins or tooltips.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  }

  // Interactive tooltip: click/tap opens compact date-free tooltip with verification link; Escape closes.
  const deploymentBtn = portrait.getByRole("button", { name: "Codex Deployment Practitioner" });
  await deploymentBtn.click();
  await expect(deploymentBtn).toHaveAttribute("aria-expanded", "true");

  const visibleTip = isMobile
    ? portrait.locator(".ld-pin-tip-mobile")
    : portrait.locator("#ld-pin-tip-codex-deployment-practitioner");
  await expect(visibleTip).toBeVisible();
  const tipText = (await visibleTip.textContent()) ?? "";
  expect(tipText).toContain("Codex Deployment Practitioner");
  expect(tipText).toContain("OpenAI Partner Network");
  expect(tipText).not.toMatch(/\b202\d\b|Expires/i);
  await expect(visibleTip.getByRole("link", { name: /Verify credential/ })).toHaveAttribute(
    "href",
    "https://www.credential.net/5b0a3a75-32b0-4be5-b039-6809585dbeab",
  );

  await page.keyboard.press("Escape");
  await expect(deploymentBtn).toHaveAttribute("aria-expanded", "false");
  await expect(visibleTip).toBeHidden();

  // Keyboard focus on a right-side pin opens its tooltip and Escape dismisses cleanly.
  const nvidiaBtn = portrait.getByRole("button", { name: "AI Advisor Ignite" });
  const nvidiaTip = isMobile
    ? portrait.locator(".ld-pin-tip-mobile")
    : portrait.locator("#ld-pin-tip-nvidia-ai-advisor-ignite");
  await nvidiaBtn.focus();
  await expect(nvidiaTip).toBeVisible();
  await expect(nvidiaTip).toContainText("NVIDIA");
  await page.keyboard.press("Escape");
  await expect(nvidiaTip).toBeHidden();

  // Dark theme & reduced-motion support: scale(2) applies immediately with zero transition.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => document.documentElement.setAttribute("data-ld-theme", "dark"));

  await deploymentBtn.click();
  await expect(visibleTip).toBeVisible();
  const activeState = await deploymentBtn.evaluate((el) => {
    const s = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      transform: s.transform,
      transitionDuration: s.transitionDuration,
      left: rect.left,
      right: rect.right,
      vw: window.innerWidth,
      zIndex: getComputedStyle(el.closest(".ld-pin-wrap")!).zIndex,
    };
  });
  expect(activeState.transform).toBe("matrix(2, 0, 0, 2, 0, 0)");
  expect(activeState.transitionDuration).toBe("0s");
  expect(Number(activeState.zIndex)).toBeGreaterThanOrEqual(30);
  expect(activeState.left).toBeGreaterThanOrEqual(0);
  expect(activeState.right).toBeLessThanOrEqual(activeState.vw + 1);
  const darkResults = await new AxeBuilder({ page }).include(".ld-hero").analyze();
  expect(darkResults.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.documentElement.removeAttribute("data-ld-theme"));

  // Complete compact 12-credential verifiable collection in #credentials.
  const shelf = page.locator("#credentials");
  await shelf.scrollIntoViewIfNeeded();
  await expect(shelf).toBeVisible();
  const cards = shelf.locator(".ld-cred-card");
  await expect(cards).toHaveCount(12);
  await expect(shelf).not.toContainText(/Microsoft/i);
  await expect(shelf).not.toContainText(/Expires/i);
  await expect(shelf).toContainText("OpenAI Partner Network · Issued 14 Dec 2026");
  await expect(shelf).toContainText("Certified Partner Specialist: Gemini Agent Development");
  await expect(shelf).toContainText("Google Cloud · Issued 21 Aug 2026");
  await expect(shelf).toContainText("Certified Partner Specialist: Gemini Deployment");
  await expect(shelf).toContainText("Google Cloud · Issued 8 Oct 2026");
  await expect(shelf).toContainText("Google Cloud · Issued 19 Aug 2026");
  for (let i = 0; i < 12; i++) {
    await expect(cards.nth(i)).toContainText(/Issued \d{1,2} [A-Z][a-z]{2} 202\d/);
  }
  await expect(shelf.getByRole("link", { name: /Credly profile/ })).toHaveAttribute(
    "href",
    "https://www.credly.com/users/sandeep-kumar.05d1c5f9",
  );
  await expect(shelf.getByRole("link", { name: /Accredible wallet/ })).toHaveAttribute(
    "href",
    "https://www.credential.net/profile/sandeepkumar860467/wallet",
  );

  // Confirm #credentials passes Axe with zero violations.
  const shelfAxe = await new AxeBuilder({ page }).include("#credentials").analyze();
  expect(shelfAxe.violations.map((v) => v.id)).toEqual([]);

  // Stable human-readable /credentials route redirects directly to #credentials with all 12 links.
  await page.goto("/credentials");
  await expect(page).toHaveURL(/\/#credentials$/);
  await expect(page.locator("#credentials .ld-cred-card")).toHaveCount(12);
});

test("reply slip scissors sit unclipped without circle fill/border, animate while cutting, and contact fields omit focus outline", async ({
  page,
}) => {
  await page.goto("/");
  const slip = page.locator(".ld-slip");
  const scissors = slip.locator(".ld-scissors");
  await scissors.scrollIntoViewIfNeeded();
  await expect(scissors).toBeVisible();

  const slipBox = (await slip.boundingBox())!;
  const scissorBox = (await scissors.boundingBox())!;
  expect(scissorBox.x).toBeGreaterThanOrEqual(slipBox.x);
  expect(scissorBox.x + scissorBox.width).toBeLessThanOrEqual(slipBox.x + slipBox.width);

  const style = await scissors.evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, border: s.borderTopWidth };
  });
  expect(style.bg).toBe("rgba(0, 0, 0, 0)");
  expect(style.border).toBe("0px");

  // Dragging along the cut line moves the scissors, articulates the blade angle (--snip),
  // and keeps the thin cut slit synced pixel-for-pixel with the scissor blade pivot.
  const cutSlit = slip.locator(".ld-slip-cut");
  const slitHeight = await cutSlit.evaluate((el) => parseFloat(getComputedStyle(el).height));
  expect(slitHeight).toBeLessThanOrEqual(3);

  const startX = scissorBox.x + scissorBox.width / 2;
  const startY = scissorBox.y + scissorBox.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 120, startY, { steps: 8 });
  const dragSnip = await scissors.evaluate((el) => el.style.getPropertyValue("--snip"));
  expect(dragSnip).toMatch(/deg$/);
  const midScissorBox = (await scissors.boundingBox())!;
  const midSlitBox = (await cutSlit.boundingBox())!;
  const scissorPivotX = midScissorBox.x + midScissorBox.width / 2;
  const slitEndX = midSlitBox.x + midSlitBox.width;
  expect(Math.abs(slitEndX - scissorPivotX)).toBeLessThanOrEqual(3);
  await page.mouse.up();

  // Completing the cut reveals the tiny top-right stitch-back button, which stitches the slip back together.
  await scissors.click();
  await expect(slip).toHaveAttribute("data-cut", "true");
  const stitchBtn = slip.getByRole("button", { name: "Stitch the reply slip back together" });
  await expect(stitchBtn).toBeVisible();
  await stitchBtn.click();
  await expect(slip).not.toHaveAttribute("data-cut", "true");
  await expect(stitchBtn).toBeHidden();
  await expect(scissors).toBeEnabled();

  // Contact form inputs omit focus outline boxes so only the caret shows on focus.
  const emailInput = page.locator("#ld-contact-email");
  await emailInput.scrollIntoViewIfNeeded();
  await emailInput.focus();
  await expect(emailInput).toHaveCSS("outline-style", "none");
});

test.describe("discovery without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("sitemap pages and evidence links resolve in server HTML", async ({ page, request }) => {
    test.setTimeout(60_000);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const feed = await (await request.get("/projects.json")).json();
    const paths = [
      "/",
      "/quick",
      "/motion",
      "/my-projects",
      ...feed.projects.map((project: { url: string }) => new URL(project.url).pathname),
    ];
    expect(urls.map((url) => new URL(url).pathname).sort()).toEqual(paths.sort());
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const url of urls) {
      const path = new URL(url).pathname;
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      expect(response?.request().redirectedFrom()).toBeNull();
      expect(response?.headers()["x-robots-tag"]).toBeUndefined();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
      await expect(page.locator("main h1")).toHaveCount(1);
      const title = await page.title();
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      titles.add(title);
      descriptions.add(description!);
      for (const [attribute, prefix] of [
        ["property", "og"],
        ["name", "twitter"],
      ]) {
        await expect(page.locator(`meta[${attribute}="${prefix}:title"]`)).toHaveAttribute(
          "content",
          title,
        );
        await expect(page.locator(`meta[${attribute}="${prefix}:description"]`)).toHaveAttribute(
          "content",
          description!,
        );
        await expect(page.locator(`meta[${attribute}="${prefix}:image"]`)).toHaveAttribute(
          "content",
          /\/opengraph-image/,
        );
      }
      if (path === "/my-projects") {
        for (const project of feed.projects)
          await expect(
            page.locator(`main a[href="${new URL(project.url).pathname}"]`),
          ).toContainText(project.name);
      } else if (path.startsWith("/my-projects/")) {
        const project = feed.projects.find((entry: { url: string }) => entry.url === url);
        for (const link of [project.evidence.url, project.figures.url, project.screenshots])
          await expect(page.locator(new URL(link).hash)).toHaveCount(1);
        const graph = JSON.parse(
          (await page.locator('script[type="application/ld+json"]').textContent())!,
        )["@graph"];
        expect(graph[1].author.name).toBe(feed.name);
        expect(graph[1].citation?.codeRepository).toBe(project.source.repository);
      }
    }
    expect(titles.size).toBe(paths.length);
    expect(descriptions.size).toBe(paths.length);
    for (const id of ["09", "9.0", "unknown"]) {
      expect((await request.get(`/my-projects/${id}`)).status()).toBe(404);
    }
  });
});

test("BidStrike case study renders refreshed Gavel Floor cover, 6 fixture shots, and passes Axe", async ({
  page,
  request,
}) => {
  const feed = await (await request.get("/projects.json")).json();
  const bidstrike = feed.projects.find((entry: { name: string }) => entry.name === "BidStrike");
  expect(bidstrike).toBeTruthy();
  expect(bidstrike.figures.items).toContainEqual({
    value: "33",
    label: "automated tests (237 assertions)",
  });

  await page.goto("/my-projects/9", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "BidStrike" })).toBeVisible();
  await expect(page.locator("#ld-main")).toContainText("Gavel Floor");
  await expect(page.locator("#ld-main")).toContainText("33");
  await expect(page.locator("#ld-main")).toContainText("237 assertions");
  await expect(page.locator("#ld-main")).toContainText("test/sandbox");
  await expect(page.locator("#ld-main")).toContainText("demo fixture");

  const cover = page.locator(".ld-cover-frame img");
  await expect(cover).toHaveAttribute(
    "src",
    /res\.cloudinary\.com\/dfwgprzxo\/image\/upload\/.*portfolio\/projects\/bid-strike\/home-light-[0-9a-f]{8}\.webp/,
  );
  await expect
    .poll(() => cover.evaluate((img: HTMLImageElement) => (img.complete ? img.naturalWidth : 0)), {
      timeout: 10_000,
    })
    .toBeGreaterThan(0);

  const shots = page.locator(".ld-shot-frame img");
  await expect(shots).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await shots.nth(i).scrollIntoViewIfNeeded();
    await expect
      .poll(
        () =>
          shots.nth(i).evaluate((img: HTMLImageElement) => (img.complete ? img.naturalWidth : 0)),
        { timeout: 10_000 },
      )
      .toBeGreaterThan(0);
  }

  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});
