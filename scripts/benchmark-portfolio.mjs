import { execFileSync, spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 && args[index + 1] ? args[index + 1] : fallback;
};
const has = (name) => args.includes(`--${name}`);

const PHASE = flag("phase", "baseline");
const RUNS = Number(flag("runs", "5"));
const PORT = Number(flag("port", "3102"));
const ROOT = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.resolve(flag("out", `.shots-tmp/bench/${PHASE}`));
const SHOTS_DIR = path.resolve(flag("shots", path.join(OUT_DIR, "screenshots")));
const CHROME_PATH =
  process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROME_PATH || "/usr/bin/google-chrome";

const LH_PROFILES = [
  {
    id: "mobile",
    label: "Mobile (Slow 4G, 4x CPU, 412x823)",
    flags: [],
    routes: ["/", "/my-projects", "/my-projects/9", "/my-projects/13", "/#lab"],
  },
  {
    id: "tablet",
    label: "Tablet (Slow 4G, 2x CPU, 768x1024)",
    flags: [
      "--form-factor=desktop",
      "--screenEmulation.mobile=false",
      "--screenEmulation.width=768",
      "--screenEmulation.height=1024",
      "--screenEmulation.deviceScaleFactor=2",
      "--throttling.rttMs=150",
      "--throttling.throughputKbps=1638.4",
      "--throttling.cpuSlowdownMultiplier=2",
    ],
    routes: ["/", "/my-projects", "/my-projects/9"],
  },
  {
    id: "desktop",
    label: "Desktop (Preset: 40ms RTT, 10Mbps, 1x CPU, 1350x940)",
    flags: ["--preset=desktop"],
    routes: ["/", "/my-projects", "/my-projects/9", "/my-projects/13", "/#lab"],
  },
];

const PW_ROUTES = ["/", "/my-projects", "/my-projects/9", "/my-projects/13", "/quick", "/motion"];

function runProc(command, cmdArgs, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, cmdArgs, { stdio: ["ignore", "pipe", "pipe"], env });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr || stdout || `${command} exited with code ${code}`));
    });
  });
}

async function waitForServer(url, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server still booting.
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server at ${url} did not become ready within ${timeoutMs} ms`);
}

function median(values) {
  const clean = values
    .filter((v) => typeof v === "number" && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (clean.length === 0) return null;
  const mid = Math.floor(clean.length / 2);
  return clean.length % 2 === 1 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2;
}

function round(v, digits = 1) {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

function summarizeRun(report) {
  const audits = report.audits;
  const resources = audits["resource-summary"]?.details?.items ?? [];
  const byType = (type) => resources.find((item) => item.resourceType === type)?.transferSize ?? 0;
  const totalItem = resources.find((item) => item.resourceType === "total");
  const lcpElItem = audits["largest-contentful-paint-element"]?.details?.items?.[0];
  const lcpNode = lcpElItem?.items?.[0]?.node ?? lcpElItem?.node ?? null;
  const lcpBreakdownItems = audits["lcp-breakdown-insight"]?.details?.items ?? [];
  const subparts = lcpBreakdownItems.find((i) => i.type === "table")?.items ?? [];
  const blockingItems =
    audits["render-blocking-insight"]?.details?.items ??
    audits["render-blocking-resources"]?.details?.items ??
    [];
  const lcpUrl =
    (audits["network-requests"]?.details?.items ?? []).find(
      (r) =>
        lcpNode?.snippet &&
        r.url &&
        lcpNode.snippet.includes(r.url.split("/").pop()?.split("?")[0] ?? "__none__"),
    )?.url ?? null;

  return {
    perfScore: round((report.categories.performance?.score ?? 0) * 100, 0),
    a11yScore: round((report.categories.accessibility?.score ?? 0) * 100, 0),
    fcpMs: round(audits["first-contentful-paint"]?.numericValue, 1),
    lcpMs: round(audits["largest-contentful-paint"]?.numericValue, 1),
    tbtMs: round(audits["total-blocking-time"]?.numericValue, 1),
    cls: round(audits["cumulative-layout-shift"]?.numericValue, 4),
    siMs: round(audits["speed-index"]?.numericValue, 1),
    ttiMs: round(audits["interactive"]?.numericValue, 1),
    ttfbMs: round(audits["server-response-time"]?.numericValue, 1),
    maxPotentialFidMs: round(audits["max-potential-fid"]?.numericValue, 1),
    bootupMs: round(audits["bootup-time"]?.numericValue, 1),
    mainThreadMs: round(audits["mainthread-work-breakdown"]?.numericValue, 1),
    renderBlockingMs: round(
      audits["render-blocking-insight"]?.numericValue ??
        audits["render-blocking-resources"]?.numericValue ??
        0,
      1,
    ),
    blockingResources: blockingItems.slice(0, 6).map((item) => ({
      url: item.url,
      wastedMs: round(item.wastedMs ?? item.duration ?? 0, 1),
      bytes: item.totalBytes ?? item.transferSize ?? 0,
    })),
    totalBytes: totalItem?.transferSize ?? 0,
    requestCount: totalItem?.requestCount ?? 0,
    documentBytes: byType("document"),
    scriptBytes: byType("script"),
    stylesheetBytes: byType("stylesheet"),
    fontBytes: byType("font"),
    imageBytes: byType("image"),
    unusedCssBytes: audits["unused-css-rules"]?.details?.overallSavingsBytes ?? 0,
    unusedJsBytes: audits["unused-javascript"]?.details?.overallSavingsBytes ?? 0,
    lcpElement: lcpNode
      ? {
          selector: lcpNode.selector,
          nodeLabel: lcpNode.nodeLabel?.slice(0, 80),
          snippet: lcpNode.snippet?.slice(0, 160),
          url: lcpUrl,
        }
      : null,
    lcpSubparts: subparts.map((s) => ({
      subpart: s.subpart ?? s.label,
      duration: round(s.duration, 1),
    })),
  };
}

function aggregateRuns(runs) {
  const keys = [
    "perfScore",
    "a11yScore",
    "fcpMs",
    "lcpMs",
    "tbtMs",
    "cls",
    "siMs",
    "ttiMs",
    "ttfbMs",
    "maxPotentialFidMs",
    "bootupMs",
    "mainThreadMs",
    "renderBlockingMs",
    "totalBytes",
    "requestCount",
    "documentBytes",
    "scriptBytes",
    "stylesheetBytes",
    "fontBytes",
    "imageBytes",
    "unusedCssBytes",
    "unusedJsBytes",
  ];
  const med = {};
  for (const key of keys) {
    med[key] = round(
      median(runs.map((r) => r[key])),
      key === "cls"
        ? 4
        : key.endsWith("Bytes") || key === "requestCount" || key.endsWith("Score")
          ? 0
          : 1,
    );
  }
  const lcpValues = runs.map((r) => r.lcpMs).filter((v) => typeof v === "number");
  return {
    median: med,
    lcpMin: lcpValues.length ? Math.min(...lcpValues) : null,
    lcpMax: lcpValues.length ? Math.max(...lcpValues) : null,
    lcpElement: runs[Math.floor(runs.length / 2)]?.lcpElement ?? null,
    lcpSubparts: runs[Math.floor(runs.length / 2)]?.lcpSubparts ?? [],
    blockingResources: runs[Math.floor(runs.length / 2)]?.blockingResources ?? [],
    runs,
  };
}

async function runSingleLighthouse(url, flags) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const output = await runProc(
        process.execPath,
        [
          "node_modules/lighthouse/cli/index.js",
          url,
          "--quiet",
          "--output=json",
          "--output-path=stdout",
          "--only-categories=performance,accessibility",
          "--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage",
          ...flags,
        ],
        { ...process.env, CHROME_PATH },
      );
      const report = JSON.parse(output);
      if (report.runtimeError?.code) {
        throw new Error(
          `Lighthouse runtimeError: ${report.runtimeError.code} ${report.runtimeError.message}`,
        );
      }
      return summarizeRun(report);
    } catch (err) {
      if (attempt === 3) throw err;
      process.stdout.write(`(retry ${attempt}) `);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

async function runLighthouseSuite() {
  const results = {};
  for (const profile of LH_PROFILES) {
    results[profile.id] = { label: profile.label, routes: {} };
    for (const route of profile.routes) {
      const url = `${ROOT}${route}`;
      const runs = [];
      for (let i = 1; i <= RUNS; i++) {
        process.stdout.write(`[LH ${profile.id}] ${route} (${i}/${RUNS})... `);
        const summary = await runSingleLighthouse(url, profile.flags);
        runs.push(summary);
        console.log(
          `LCP=${summary.lcpMs}ms FCP=${summary.fcpMs}ms TBT=${summary.tbtMs}ms CLS=${summary.cls} JS=${Math.round(summary.scriptBytes / 1000)}kB`,
        );
      }
      results[profile.id].routes[route] = aggregateRuns(runs);
    }
  }
  return results;
}

async function collectPageMetrics(page, url) {
  await page.addInitScript(() => {
    window.__bench = { lcp: null, lcpEl: null, fcp: null, cls: 0 };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === "first-contentful-paint") window.__bench.fcp = entry.startTime;
        }
      }).observe({ type: "paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__bench.lcp = entry.startTime;
          window.__bench.lcpEl = entry.element?.tagName
            ? `${entry.element.tagName.toLowerCase()}${entry.element.className ? "." + String(entry.element.className).trim().split(/\s+/).slice(0, 2).join(".") : ""}`
            : null;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__bench.cls += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch {
      // Observer unavailable.
    }
  });
  const start = performance.now();
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const hydratedMs = performance.now() - start;
  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    const transfer = resources.reduce(
      (sum, r) => sum + (r.transferSize || 0),
      nav?.transferSize || 0,
    );
    const byInit = (types) =>
      resources
        .filter((r) => types.includes(r.initiatorType))
        .reduce((sum, r) => sum + (r.transferSize || 0), 0);
    return {
      ttfbMs: nav ? nav.responseStart - nav.requestStart : null,
      dclMs: nav ? nav.domContentLoadedEventEnd : null,
      loadMs: nav ? nav.loadEventEnd : null,
      fcpMs: window.__bench.fcp,
      lcpMs: window.__bench.lcp,
      lcpEl: window.__bench.lcpEl,
      cls: window.__bench.cls,
      transferBytes: transfer,
      scriptTransferBytes: byInit(["script"]),
      styleTransferBytes: byInit(["link", "css"]),
      imgTransferBytes: byInit(["img"]),
      cachedCount: resources.filter((r) => r.transferSize === 0 && r.decodedBodySize > 0).length,
      resourceCount: resources.length,
    };
  });
  return {
    ...metrics,
    ttfbMs: round(metrics.ttfbMs, 1),
    dclMs: round(metrics.dclMs, 1),
    loadMs: round(metrics.loadMs, 1),
    fcpMs: round(metrics.fcpMs, 1),
    lcpMs: round(metrics.lcpMs, 1),
    cls: round(metrics.cls, 4),
    hydratedMs: round(hydratedMs, 1),
  };
}

async function measureFramePacing(page, action) {
  await page.evaluate(() => {
    window.__frames = [];
    window.__frameStop = false;
    let last = performance.now();
    const step = (now) => {
      window.__frames.push(now - last);
      last = now;
      if (!window.__frameStop) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await action();
  const frames = await page.evaluate(() => {
    window.__frameStop = true;
    return window.__frames.slice(1);
  });
  if (!frames.length) return { count: 0, avgMs: null, p95Ms: null, maxMs: null, jankOver20ms: 0 };
  const sorted = [...frames].sort((a, b) => a - b);
  const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
  return {
    count: frames.length,
    avgMs: round(avg, 2),
    fps: round(1000 / avg, 1),
    p95Ms: round(sorted[Math.floor(sorted.length * 0.95)], 2),
    maxMs: round(sorted[sorted.length - 1], 2),
    jankOver20ms: frames.filter((f) => f > 20).length,
  };
}

async function measureClickToPaint(page, clickFn) {
  const start = await page.evaluate(() => performance.now());
  await clickFn();
  const elapsed = await page.evaluate(
    (t0) =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - t0))),
      ),
    start,
  );
  return round(elapsed, 1);
}

async function runPlaywrightSuite() {
  await mkdir(SHOTS_DIR, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const viewports = [
    { id: "desktop", width: 1440, height: 900, hasTouch: false, cpuRate: 1 },
    { id: "tablet", width: 768, height: 1024, hasTouch: true, cpuRate: 2 },
    { id: "mobile", width: 390, height: 844, hasTouch: true, cpuRate: 4 },
  ];

  const out = { coldWarm: {}, navigation: {}, interactions: {}, screenshots: [] };

  try {
    for (const vp of viewports) {
      out.coldWarm[vp.id] = {};
      for (const route of PW_ROUTES) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: vp.hasTouch,
        });
        const page = await context.newPage();
        if (vp.cpuRate > 1) {
          const client = await context.newCDPSession(page);
          await client.send("Emulation.setCPUThrottlingRate", { rate: vp.cpuRate });
        }
        const cold = await collectPageMetrics(page, `${ROOT}${route}`);
        const warm = await collectPageMetrics(page, `${ROOT}${route}`);
        out.coldWarm[vp.id][route] = { cold, warm };
        await context.close();
      }

      // Client-side navigation timings (warm session).
      const navCtx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
      });
      const navPage = await navCtx.newPage();
      if (vp.cpuRate > 1) {
        const client = await navCtx.newCDPSession(navPage);
        await client.send("Emulation.setCPUThrottlingRate", { rate: vp.cpuRate });
      }
      await navPage.goto(`${ROOT}/`, { waitUntil: "networkidle" });
      const navSteps = {};
      const timeNav = async (key, action, waitSelector) => {
        const t0 = performance.now();
        await action();
        await navPage.waitForSelector(waitSelector, { state: "visible" });
        await navPage.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        );
        navSteps[key] = round(performance.now() - t0, 1);
      };
      await timeNav(
        "home_to_projects",
        () => navPage.locator('.ld-nav a[href="/my-projects"]').click(),
        'h1:has-text("Selected work")',
      );
      await timeNav(
        "projects_to_case9",
        () => navPage.locator('a[href="/my-projects/9"]').first().click(),
        'h1:has-text("BidStrike")',
      );
      await timeNav(
        "case9_to_next",
        () => navPage.locator(".ld-next-link").click(),
        ".ld-study-head h1",
      );
      await timeNav(
        "back_to_home",
        () => navPage.locator('.ld-brand[href="/"]').click(),
        "#ld-home-title",
      );
      await timeNav(
        "home_to_quick",
        () => navPage.locator('.ld-footer a[href="/quick"]').click(),
        ".ld-quick h1",
      );
      await timeNav(
        "quick_to_motion",
        () => navPage.locator('.ld-footer a[href="/motion"]').click(),
        'h1:has-text("Stories in motion")',
      );
      out.navigation[vp.id] = navSteps;
      await navCtx.close();

      // Interactions + Frame Pacing + Screenshots
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
      });
      const page = await ctx.newPage();
      if (vp.cpuRate > 1) {
        const client = await ctx.newCDPSession(page);
        await client.send("Emulation.setCPUThrottlingRate", { rate: vp.cpuRate });
      }

      await page.goto(`${ROOT}/`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);

      const shot = async (name) => {
        const file = path.join(SHOTS_DIR, `${name}.png`);
        await page.screenshot({ path: file, fullPage: false });
        out.screenshots.push(path.relative(process.cwd(), file));
      };

      await shot(`${vp.id}-home-hero`);

      const nightToggleMs = await measureClickToPaint(page, () =>
        page.getByRole("switch", { name: "Night" }).click(),
      );
      if (vp.id === "desktop") {
        await page.waitForTimeout(200);
        await shot("desktop-home-hero-dark");
      }
      await page.getByRole("switch", { name: "Night" }).click();
      await page.waitForTimeout(150);

      let mobileBounce = null;
      if (vp.id === "mobile") {
        const letter = page.locator(".ld-hero .ld-display .ld-ch").first();
        const portrait = page.locator(".ld-hero .ld-portrait");
        const beforeY = (await portrait.boundingBox())?.y ?? 0;
        const box = await letter.boundingBox();
        let afterY = beforeY;
        const bounceFrames = box
          ? await measureFramePacing(page, async () => {
              await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
              await page.mouse.down();
              await page.waitForTimeout(180);
              afterY = (await portrait.boundingBox())?.y ?? 0;
              await page.mouse.up();
              await page.waitForTimeout(220);
            })
          : null;
        mobileBounce = {
          portraitShiftPx: round(Math.abs(afterY - beforeY), 2),
          frames: bounceFrames,
        };
      }

      // Lab section screenshot & interaction timings
      const labHeading = page.locator("#ld-lab-title");
      await labHeading.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      if (vp.id !== "tablet") await shot(`${vp.id}-home-lab`);

      const snapOpenStart = performance.now();
      await page.getByRole("button", { name: "A storyboard grid" }).click();
      await page.locator(".ld-tile").first().waitFor({ state: "visible" });
      await page.waitForFunction(() => !document.documentElement.classList.contains("ld-vt-lab"));
      const snapOpenMs = round(performance.now() - snapOpenStart, 1);

      const beat = page.locator(".ld-tile").nth(5);
      await beat.scrollIntoViewIfNeeded();
      const beatBox = await beat.boundingBox();
      const snapDragFrames = beatBox
        ? await measureFramePacing(page, async () => {
            await page.mouse.move(beatBox.x + 24, beatBox.y + 24);
            await page.mouse.down();
            for (let step = 1; step <= 14; step++) {
              await page.mouse.move(beatBox.x + 24 - step * 10, beatBox.y + 24);
              await page.waitForTimeout(16);
            }
            await page.mouse.up();
            await page.waitForTimeout(350);
          })
        : null;

      const raceOpenStart = performance.now();
      await page.getByRole("button", { name: "Two bids, one price" }).click();
      await page.getByRole("button", { name: /Both bid/ }).waitFor({ state: "visible" });
      await page.waitForFunction(() => !document.documentElement.classList.contains("ld-vt-lab"));
      const raceOpenMs = round(performance.now() - raceOpenStart, 1);

      const ruleClickMs = await measureClickToPaint(page, () =>
        page.getByRole("radio", { name: "Authority + IDs" }).click(),
      );
      const raceFrames = await measureFramePacing(page, async () => {
        await page.getByRole("button", { name: /Both bid/ }).click();
        await page.waitForTimeout(900);
      });

      // Projects filter latency + screenshot
      await page.goto(`${ROOT}/my-projects`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
      if (vp.id !== "tablet") await shot(`${vp.id}-projects`);
      const filterClickMs = await measureClickToPaint(page, () =>
        page.locator(".ld-index-tools .ld-chip").nth(1).click(),
      );
      const searchMs = await measureClickToPaint(page, () =>
        page.locator("#ld-project-search").fill("Next"),
      );

      if (vp.id === "desktop") {
        await page.goto(`${ROOT}/my-projects/9`, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(200);
        await shot("desktop-case-study-9");
      }

      out.interactions[vp.id] = {
        nightToggleMs,
        mobileBounce,
        labSnapOpenMs: snapOpenMs,
        labSnapDragFrames: snapDragFrames,
        labRaceOpenMs: raceOpenMs,
        labRaceRuleClickMs: ruleClickMs,
        labRaceAnimFrames: raceFrames,
        projectsFilterClickMs: filterClickMs,
        projectsSearchMs: searchMs,
      };
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  return out;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const chromeVersion = execFileSync(CHROME_PATH, ["--version"], { encoding: "utf8" }).trim();
  const loadBefore = os.loadavg().map((n) => round(n, 2));
  const freeMemBeforeMb = Math.round(os.freemem() / (1024 * 1024));

  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)],
    {
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  try {
    await waitForServer(ROOT);
    const lighthouse = has("skip-lh") ? null : await runLighthouseSuite();
    const playwright = has("skip-pw") ? null : await runPlaywrightSuite();

    const loadAfter = os.loadavg().map((n) => round(n, 2));
    const freeMemAfterMb = Math.round(os.freemem() / (1024 * 1024));

    const payload = {
      phase: PHASE,
      timestamp: new Date().toISOString(),
      commit,
      nodeVersion: process.version,
      chromeVersion,
      runsPerRoute: RUNS,
      host: {
        cpus: os.cpus().length,
        cpuModel: os.cpus()[0]?.model,
        totalMemMb: Math.round(os.totalmem() / (1024 * 1024)),
        loadBefore,
        loadAfter,
        freeMemBeforeMb,
        freeMemAfterMb,
      },
      lighthouse,
      playwright,
    };

    const jsonPath = path.join(OUT_DIR, "results.json");
    await writeFile(jsonPath, JSON.stringify(payload, null, 2));
    console.log(`\nSaved benchmark results to ${jsonPath}`);
  } finally {
    server.kill("SIGTERM");
  }
}

await main();
