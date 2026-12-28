import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("performance architecture invariants", () => {
  it("keeps alternate tweak Google Fonts out of the root layout", () => {
    const layout = read("app/layout.tsx");
    expect(layout).not.toContain("next/font/google");
    const tweakFonts = read("components/lumen/TweakFonts.tsx");
    expect(tweakFonts).toContain("next/font/google");
  });

  it("keeps initial self-hosted site fonts instanced well below the original 92 kB variable pair", () => {
    const initialFonts = [
      "app/fonts/fredoka-display.woff2",
      "app/fonts/fredoka-name.woff2",
      "app/fonts/instrument-sans-text.woff2",
      "app/fonts/instrument-sans-anno.woff2",
    ];
    let total = 0;
    for (const rel of initialFonts) {
      const full = join(process.cwd(), rel);
      expect(existsSync(full)).toBe(true);
      total += statSync(full).size;
    }
    expect(existsSync(join(process.cwd(), "app/fonts/fredoka-weights.woff2"))).toBe(true);
    expect(total).toBeLessThan(60_000);
  });

  it("keeps lazy Lab study and non-default tweak CSS out of global lumen.css", () => {
    const coreCss = read("app/lumen.css");
    expect(coreCss).not.toContain(".ld-field-wrap");
    expect(coreCss).not.toContain(".ld-rl-controls");
    expect(coreCss).not.toContain('data-ldt-paper="warm"');
    expect(read("components/lumen/snap-field.css")).toContain(".ld-field-wrap");
    expect(read("components/lumen/race-lab.css")).toContain(".ld-rl-controls");
    expect(read("components/lumen/tweaks-extra.css")).toContain('data-ldt-paper="warm"');
  });

  it("ships responsive AVIF hero portrait assets alongside WebP fallbacks", () => {
    for (const width of [360, 520, 640, 960]) {
      expect(existsSync(join(process.cwd(), `public/images/sandeep-cutout-${width}.avif`))).toBe(
        true,
      );
    }
    for (const width of [520, 640, 960]) {
      expect(existsSync(join(process.cwd(), `public/images/sandeep-cutout-${width}.webp`))).toBe(
        true,
      );
    }
  });

  it("defers below-fold mobile hero portrait while preloading desktop and tablet AVIF", () => {
    const home = read("app/page.tsx");
    expect(home).toMatch(/preload\(PORTRAIT\.avifSrc,[\s\S]*media:\s*"\(min-width: 600px\)"/);
    expect(home).toMatch(/alt="Portrait of Sandeep Kumar"[\s\S]*fetchPriority="low"/);
    expect(home).toMatch(/alt="Portrait of Sandeep Kumar"[\s\S]*loading="lazy"/);
    expect(home).not.toMatch(/id="work"[^>]*ld-deferred/);
  });

  it("never marks un-fingerprinted public images as immutable in next.config.mjs", () => {
    const config = read("next.config.mjs");
    expect(config).toContain('source: "/images/:path*"');
    expect(config).not.toMatch(/\/images\/:path\*[\s\S]{0,120}immutable/);
  });

  it("ships cross-platform metric-matched font fallbacks and keeps static springs in cached CSS", () => {
    const layout = read("app/layout.tsx");
    const coreCss = read("app/lumen.css");
    expect(layout).not.toContain("springCssVariables");
    expect(layout).toContain("ld-name-fallback");
    expect(coreCss).toContain('font-family: "ld-name-fallback"');
    expect(coreCss).toContain('local("Liberation Sans")');
    expect(coreCss).toContain('local("Roboto")');
  });

  it("defers below-the-fold case study video posters and omits unused LoopVideo from homepage sheets", () => {
    const caseStudy = read("app/my-projects/[id]/page.tsx");
    const sheet = read("components/lumen/ProjectSheet.tsx");
    expect(caseStudy).toContain("LazyVideo");
    expect(caseStudy).not.toContain("<video");
    expect(sheet).not.toContain("LoopVideo");
  });

  it("caps imageSizes to 384 and includes a 960px deviceSize for tablet galleries", () => {
    const config = read("next.config.mjs");
    expect(config).toMatch(/deviceSizes:\s*\[[^\]]*\b960\b[^\]]*\]/);
    expect(config).toMatch(/imageSizes:\s*\[384\]/);
  });

  it("uses the 760px two-column gallery breakpoint in case study image sizes", () => {
    const caseStudy = read("app/my-projects/[id]/page.tsx");
    expect(caseStudy).toMatch(/ld-shot-frame[\s\S]*sizes="[^"]*max-width:\s*760px[^"]*"/);
  });

  it("keeps PaperLayers on the client to avoid duplicating torn-edge polygons in RSC HTML", () => {
    const paper = read("components/lumen/Paper.tsx");
    expect(paper.trimStart().startsWith('"use client";')).toBe(true);
  });

  it("avoids preloading the home-only displayName font on secondary routes", () => {
    const layout = read("app/layout.tsx");
    expect(layout).toMatch(
      /const displayName = localFont\(\{[\s\S]*?preload:\s*false[\s\S]*?\}\);/,
    );
  });

  it("defers below-the-fold route prefetches via PrefetchLink on homepage sheets and BuildMap", () => {
    const sheet = read("components/lumen/ProjectSheet.tsx");
    const buildMap = read("components/lumen/BuildMap.tsx");
    const home = read("app/page.tsx");
    expect(sheet).toContain("PrefetchLink");
    expect(sheet).not.toContain('from "next/link"');
    expect(buildMap).toContain("PrefetchLink");
    expect(buildMap).toMatch(/href="\/#lab"[^>]*prefetch=\{false\}/);
    expect(home).toContain("PrefetchLink");
    expect(home).not.toContain('from "next/link"');
  });

  it("delivers Cloudinary media directly via custom loader and eliminates scroll-frame CSS recalc bottlenecks", () => {
    const config = read("next.config.mjs");
    const loader = read("lib/imageLoader.ts");
    const coreCss = read("app/lumen.css");
    const rail = read("components/lumen/WorkRail.tsx");
    const lazyVideo = read("components/lumen/LazyVideo.tsx");

    expect(config).toContain('loader: "custom"');
    expect(config).toContain('loaderFile: "./lib/imageLoader.ts"');
    expect(loader).toContain("f_auto,");
    expect(loader).toContain("c_limit,w_");
    expect(rail).toContain("IntersectionObserver");
    expect(coreCss).not.toContain("@property --ld-rail-a");
    expect(coreCss).not.toContain("100vmax");
    expect(coreCss).not.toContain("width='1400' height='700'");
    expect(coreCss).not.toMatch(/\.ld-band\s*\{[^}]*corner-shape:\s*squircle/);
    expect(lazyVideo).toContain("ld-film-poster-btn");
  });
});
