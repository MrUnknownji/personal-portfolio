# Portfolio Performance Optimization Report (December 2026)

## Executive Summary & Truthful Assessment of the 75% Target

- **Baseline commit**: `ad3699d53ce38c1c079d30ce33ea48bcf6f390e2` (`origin/main`, PRs #47–49 merged)
- **Feature branch**: `perf/lcp-75-optimization` (draft PR only; `main` and live Vercel deployment untouched)
- **Harness & raw evidence**: [`scripts/benchmark-portfolio.mjs`](../../scripts/benchmark-portfolio.mjs) and [`docs/performance/2026-12-portfolio-optimization.json`](./2026-12-portfolio-optimization.json)
- **Environment**: Node `v24.19.0`, Google Chrome `158.0.8127.88`, Intel Core i5-6300U (4 hardware threads, 15.4 GiB RAM), Next.js `16.5.3` production server (`next start`).
- **Host contention disclosure**: Local laptop load average was `4.70–6.06` during the baseline Lighthouse pass (due to other background desktop sessions on the laptop) and `0.96–1.92` during the after pass (Playwright baseline `4.02–5.19` vs after `2.65–3.20`). All benchmarks were executed sequentially with zero interference with CruxLog, Vani, FrameRelay, or Mirror. Because host CPU contention was higher during baseline, CPU-bound numbers (especially TBT and local Playwright hydration) partially reflect calmer host scheduling in addition to code changes; network/transfer reductions (CSS, images, `@font-face` rules, AVIF assets, and DOM/reflow elimination) are deterministic and hardware-independent.

### Where ≥75% Reduction Was Achieved

| Metric | Route / Device | Baseline | After | Change |
| --- | --- | ---: | ---: | ---: |
| Global `@font-face` rules on initial load | All routes | `42` | `2` | **-95.2%** |
| Lighthouse TBT (5-run median) | `/my-projects` (Desktop) | `83.0 ms` | `5.5 ms` | **-93.4%** |
| Lighthouse TBT (5-run median) | `/#lab` (Desktop) | `39.5 ms` | `4.0 ms` | **-89.9%** |
| Lighthouse TBT (5-run median) | `/` (Desktop) | `33.5 ms` | `3.7 ms` | **-89.0%** |
| Playwright cold LCP | `/my-projects/13` (Desktop) | `1272.0 ms` | `200.0 ms` | **-84.3%** |
| Lab `RaceLab` jank frames (>20 ms) | `/#lab` (Mobile 4x CPU) | `15` frames | `3` frames | **-80.0%** |

### Explicit Misses & Physical Root Causes (Why ≥75% Slow 4G LCP Reduction Was Not Met)

**A ≥75% reduction in Slow 4G mobile/tablet Lighthouse LCP (e.g., `3205.6 ms → ≤ 801 ms`) was NOT achieved and is physically unattainable under Lighthouse's Slow 4G profile (`150 ms` TCP RTT, `1638.4 kbps = 204.8 KB/s`, `4x CPU`) without compromising the Lumen Draft design, fonts, CLS, or Next.js App Router interactivity:**

1. **Pure Slow 4G network + RTT floor**: Even before JavaScript executes, transferring the homepage HTML (`28–30 kB` gz) + single slimmed stylesheet (`15 kB` gz) + the two self-hosted subsetted variable fonts (`fredoka-site.woff2` `47 kB` + `instrument-sans-site.woff2` `47 kB` = `94 kB`) = `139 kB` over `204.8 KB/s` requires `679 ms` of raw wire transmission time plus `2–3` Slow 4G round trips (`300–450 ms`) = **`~980–1130 ms`** before any JS or CPU layout work.
2. **Next.js 16 + React 19 App Router JS runtime floor**: Next.js 16 App Router + React 19 baseline client runtime is `~135 kB` gzipped (`~162–168 kB` total with page interactive islands). Because Lighthouse Lantern's LCP dependency graph includes non-low-priority-image requests completing prior to observed LCP, that `~162–168 kB` adds `~790–820 ms` of Slow 4G wire time plus 4x-throttled parse/hydration CPU.
3. **Zero-compromise experiments intentionally rejected**:
   - `experimental.inlineCss: true` (Next.js 16) was tested and rejected: Next.js duplicates inlined `<style>` inside the RSC flight payload, nearly doubling homepage HTML (`31 kB → 60 kB` gz) and regressing mobile FCP (`931 ms → 1075 ms`).
   - Removing `preload: true` from `fredoka-site.woff2` and `instrument-sans-site.woff2` dropped mobile `/` LCP to `~2011 ms`, but caused **`CLS = 0.204`** (font swap reflow on `Sandeep Kumar`) and regressed FCP (`931 ms → 1112–1694 ms`). Reverted to preserve `CLS = 0.000` and exact visual stability.
   - Splitting `lumen.css` into multiple blocking route stylesheets caused 2 serial `<link rel="stylesheet">` requests on `/`, regressing mobile FCP (`931 ms → 1095 ms`). Consolidated non-lazy styles into one slimmed `15 kB` gz stylesheet while keeping lazy Lab and non-default tweak CSS out of initial load.
4. **Tablet `/` Lighthouse LCP (`3533.8 ms → 3544.2 ms`, +0.3%)**: Although Tablet `/` Speed Index improved **-33.9%** (`1420.7 → 939.7 ms`), TBT improved **-41.4%** (`79.5 → 46.6 ms`), and image transfer dropped **-36.8%** (`246 → 155 kB`) via AVIF + `(min-width: 600px)` portrait preload, Lighthouse Slow 4G LCP remained flat because Chromium's `2500 px` Slow 4G lazy-load margin still downloads below-the-fold `#work` project images alongside the `94 kB` variable fonts and `168 kB` JS runtime.
5. **Footer Playwright navigation (`home_to_quick`, `quick_to_motion`)**: Dominated by `html { scroll-behavior: smooth }` scrolling ~6,000 px to the footer before Playwright clicks the link (`~800–1000 ms`), whereas header/in-view navigation (`back_to_home`, `home_to_projects`, `case9_to_next`) improved **18–54%**.

---

## Optimizations Implemented

1. **Lazy alternate tweak Google Fonts (`components/lumen/TweakFonts.tsx`, `TweakExtras.tsx`, `app/layout.tsx`)**:
   - Moved the 8 alternate `next/font/google` declarations out of `app/layout.tsx` into a lazy client chunk loaded only when `TweakPanel` opens or when `localStorage` contains saved custom tweaks.
   - Cuts global `@font-face` declarations from **42 → 2 (-95.2%)** while keeping all alternate fonts self-hosted under the strict CSP (`font-src 'self' data:`).
2. **Lazy-loaded interactive Lab & non-default Tweak CSS (`snap-field.css`, `race-lab.css`, `tweaks-extra.css`)**:
   - Extracted `SnapField` (`3 kB`), `RaceLab` (`11 kB`), and non-default `ld-tweaks` (`12 kB`) out of `app/lumen.css` into lazy chunks imported by their respective on-demand components.
   - Keeps one single cached stylesheet (`21 kB → 15 kB` gz, **-26.3%**) across all routes so cross-route navigation incurs `0 kB` extra CSS.
3. **Responsive AVIF hero portraits & priority alignment (`app/page.tsx`, `Letter.tsx`, `ProjectTile.tsx`, `ProjectSheet.tsx`, `MotionTile.tsx`, `app/my-projects/[id]/page.tsx`, `next.config.mjs`)**:
   - Generated visually lossless AVIF portrait cutouts (`360/520/640/960w`) from the master PNG (`public/images/sandeep-cutout-gray.png`), cutting portrait bytes ~32–34% with WebP fallback.
   - Extended hero portrait AVIF preload to `(min-width: 600px)` (covering both tablet and desktop) while keeping `loading="lazy"` and `fetchPriority="low"` on the `<img>` so narrow phones defer the below-fold portrait out of the LCP critical path, and reused `sandeep-cutout-360.avif` directly in `Letter.tsx`'s stamp instead of an extra `/_next/image` transcode.
   - Added `preload` + `fetchPriority="high"` to the LCP cover/first tile on `/my-projects`, `/my-projects/[id]`, and `/motion`, added `fetchPriority="low"` to below-the-fold images, tightened `ProjectSheet` mobile `sizes` to match its actual rendered width (`calc(100vw - 84px)`), and added `1440` to `images.deviceSizes` so tablet/mobile viewports don't overshoot into larger breakpoints.
   - Kept `Cache-Control: public, max-age=604800, stale-while-revalidate=2592000` on un-fingerprinted `/images/*` (never `immutable`).
4. **Hydration, reflow & main-thread reductions (`Toggle.tsx`, `MeasuredWord.tsx`, `PinnedHead.tsx`, `ContactForm.tsx`, `Paper.tsx`, `ProjectIndex.tsx`, `app/lumen.css`)**:
   - Eliminated forced synchronous layout (`clientWidth`/`offsetWidth`) in `Toggle.tsx` on mount and Night-switch clicks, and lazy-imported `lib/lumen/springs.ts` so `springs` drops out of initial JS on every route.
   - Updated `MeasuredWord.tsx` readout directly via DOM ref (eliminating a hydration re-render on the hero `<h1>`).
   - Gated `PinnedHead.tsx`'s `ResizeObserver` on desktop sticky breakpoint `(min-width: 901px) and (min-height: 860px)`.
   - Removed mount-time `ResizeObserver` and eager `springs` import from `ContactForm.tsx`.
   - Removed costly global `text-rendering: optimizeLegibility` and `text-wrap: pretty` shaping passes; added `content-visibility: auto` on `.ld-footer`, `.ld-reply`, mobile `.ld-post`, `.ld-tile-card`, `.ld-study-block`, and `.ld-takeaway`.
   - Memoized `ProjectTile` and `visible` filtering in `ProjectIndex.tsx`.
5. **Intent-based route prefetching (`components/lumen/PrefetchLink.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `ProjectTile.tsx`, `app/my-projects/[id]/page.tsx`)**:
   - Preserves `prefetch={false}` during initial load (zero extra cold-load requests) while calling `router.prefetch(href)` on hover, focus, or touch intent.
6. **60 FPS GPU-composited `RaceLab` animation & `SnapField` batching (`RaceLab.tsx`, `race-lab.css`, `SnapField.tsx`, `LabStudies.tsx`)**:
   - Refactored `RaceLab`'s `requestAnimationFrame` loop from 60 React tree re-renders/sec + CSS `left`/`top` layout thrashing to direct GPU-composited `translate3d(...)` ref updates with React state updates only at discrete simulation milestones (~12 per run).
   - Batched DOM reads before writes in `SnapField`'s `useLayoutEffect` and deduplicated drag readout updates; added `onTouchStart` chunk warming in `LabStudies.tsx`.

---

## Per-Device & Per-Route Results

### 1. Lighthouse Cold-Cache (5 Runs per Route, Medians)

#### Mobile — Slow 4G (`150 ms` RTT, `1638.4 kbps`), `4x` CPU, `412×823`

| Route | Perf | A11y | LCP (Before → After) | FCP (Before → After) | TBT (Before → After) | CLS | Transfer (Total / CSS / JS / Img) |
| --- | :---: | :---: | --- | --- | --- | :---: | --- |
| `/` | `88 → 93` | `100 → 100` | `3205.6 → 2744.6 ms` (**-14.4%**) | `930.6 → 928.6 ms` (-0.2%) | `283.5 → 205.0 ms` (**-27.7%**) | `0 → 0` | `410→393 kB` (-4.2%) / `21→15 kB` (-26.3%) / `169→168 kB` / `93→83 kB` (-10.5%) |
| `/my-projects` | `92 → 93` | `100 → 100` | `3175.5 → 3094.0 ms` (-2.6%) | `920.6 → 922.9 ms` (+0.2%) | `115.5 → 83.0 ms` (**-28.1%**) | `0 → 0` | `386→325 kB` (-15.7%) / `21→15 kB` (-26.3%) / `170→163 kB` / `72→38 kB` (**-48.0%**) |
| `/my-projects/9` | `91 → 97` | `100 → 100` | `3162.1 → 2284.1 ms` (**-27.8%**) | `922.8 → 920.7 ms` (-0.2%) | `186.5 → 143.5 ms` (**-23.1%**) | `0 → 0` | `344→319 kB` (-7.3%) / `21→15 kB` (-26.3%) / `170→162 kB` / `30→30 kB` |
| `/my-projects/13` | `88 → 94` | `100 → 100` | `2942.6 → 2734.0 ms` (-7.1%) | `923.7 → 922.7 ms` (-0.1%) | `225.0 → 151.5 ms` (**-32.7%**) | `0 → 0` | `436→330 kB` (**-24.2%**) / `21→15 kB` (-26.3%) / `170→162 kB` / `121→41 kB` (**-66.5%**) |
| `/#lab` | `87 → 93` | `100 → 100` | `3255.5 → 2651.4 ms` (**-18.6%**) | `933.3 → 915.2 ms` (-1.9%) | `270.5 → 207.0 ms` (**-23.5%**) | `0 → 0` | `469→453 kB` (-3.4%) / `21→15 kB` (-26.3%) / `184→183 kB` / `99→89 kB` (-10.1%) |

#### Tablet — Slow 4G (`150 ms` RTT, `1638.4 kbps`), `2x` CPU, `768×1024` DPR 2

| Route | Perf | A11y | LCP (Before → After) | FCP (Before → After) | TBT (Before → After) | SI (Before → After) | CLS | Transfer (Total / Img) |
| --- | :---: | :---: | --- | --- | --- | --- | :---: | --- |
| `/` | `77 → 80` | `100 → 100` | `3533.8 → 3544.2 ms` (+0.3%) | `944.7 → 924.7 ms` (-2.1%) | `79.5 → 46.6 ms` (**-41.4%**) | `1420.7 → 939.7 ms` (**-33.9%**) | `0 → 0` | `563→465 kB` (-17.4%) / `246→155 kB` (**-36.8%**) |
| `/my-projects` | `81 → 82` | `100 → 100` | `3160.9 → 3101.1 ms` (-1.9%) | `926.9 → 926.6 ms` (0.0%) | `49.0 → 37.0 ms` (**-24.5%**) | `927.4 → 926.6 ms` (-0.1%) | `0 → 0` | `420→360 kB` (-14.2%) / `82→72 kB` (-12.1%) |
| `/my-projects/9` | `81 → 83` | `100 → 100` | `3264.4 → 2917.5 ms` (**-10.6%**) | `927.3 → 922.4 ms` (-0.5%) | `54.5 → 33.5 ms` (**-38.5%**) | `927.3 → 922.4 ms` (-0.5%) | `0 → 0` | `417→362 kB` (-13.2%) / `103→73 kB` (**-29.2%**) |

#### Desktop — Lighthouse Preset (`40 ms` RTT, `10 Mbps`, `1x` CPU, `1350×940`)

| Route | Perf | A11y | LCP (Before → After) | FCP (Before → After) | TBT (Before → After) | SI (Before → After) | CLS | Transfer (Total / Img) |
| --- | :---: | :---: | --- | --- | --- | --- | :---: | --- |
| `/` | `100 → 100` | `100 → 100` | `815.5 → 742.4 ms` (-9.0%) | `276.3 → 279.3 ms` (+1.1%) | `33.5 → 3.7 ms` (**-89.0%**) | `463.4 → 394.5 ms` (-14.9%) | `0 → 0` | `425→389 kB` (-8.6%) / `108→79 kB` (-26.8%) |
| `/my-projects` | `99 → 100` | `100 → 100` | `813.2 → 697.6 ms` (-14.2%) | `291.6 → 267.0 ms` (-8.4%) | `83.0 → 5.5 ms` (**-93.4%**) | `597.2 → 289.1 ms` (**-51.6%**) | `0 → 0` | `409→320 kB` (-21.8%) / `60→32 kB` (**-45.7%**) |
| `/my-projects/9` | `100 → 100` | `100 → 100` | `670.6 → 683.7 ms` (+2.0%) | `274.1 → 265.8 ms` (-3.0%) | `7.5 → 3.0 ms` (**-60.0%**) | `306.2 → 287.0 ms` (-6.3%) | `0 → 0` | `345→320 kB` (-7.3%) / `31→31 kB` |
| `/my-projects/13` | `100 → 100` | `100 → 100` | `673.2 → 691.2 ms` (+2.7%) | `265.8 → 263.5 ms` (-0.9%) | `3.0 → 3.0 ms` (0.0%) | `339.6 → 264.8 ms` (-22.0%) | `0 → 0` | `426→401 kB` (-5.9%) / `111→111 kB` |
| `/#lab` | `99 → 100` | `100 → 100` | `782.2 → 718.6 ms` (-8.1%) | `303.4 → 271.0 ms` (-10.7%) | `39.5 → 4.0 ms` (**-89.9%**) | `885.4 → 775.8 ms` (-12.4%) | `0 → 0` | `485→448 kB` (-7.6%) / `114→79 kB` (-30.7%) |

#### Original Unchanged Lighthouse CI (`pnpm lighthouse`, 3-run median, `3200 ms` budget unchanged)

| Route | Perf (≥0.80) | A11y (≥0.95) | LCP (≤3200 ms) | TBT (≤600 ms) | CLS (≤0.100) | Script Size (≤300 kB) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Previous GitHub CI `ad3699d5`) | — | — | `2985 ms` | — | — | — |
| `/` (Local baseline `ad3699d5`) | `0.86` | `1.00` | `2531 ms` | `422 ms` | `0.000` | `169 kB` |
| `/` (**After**) | **`0.93`** | **`1.00`** | **`2673 ms`** | **`228 ms` (-46.0%)** | **`0.000`** | **`168 kB`** |
| `/my-projects` (**After**) | **`0.93`** | **`1.00`** | **`3106 ms`** | **`93 ms`** | **`0.000`** | **`163 kB`** |

---

### 2. Playwright Real-Browser Cold/Warm Loads, Navigation, Interactions & Frame Pacing

#### Cold vs Warm LCP & Hydration (Desktop `1440×900`, Tablet `768×1024` 2x CPU, Mobile `390×844` 4x CPU)

| Viewport | Route | Cold LCP (Before → After) | Warm LCP (Before → After) | Cold Hydration (Before → After) | Cold CLS |
| --- | --- | --- | --- | --- | :---: |
| Desktop | `/` | `604 → 340 ms` (**-43.7%**) | `228 → 196 ms` (-14.0%) | `976 → 690 ms` (-29.4%) | `0 → 0` |
| Desktop | `/my-projects` | `416 → 324 ms` (-22.1%) | `140 → 132 ms` (-5.7%) | `663 → 581 ms` (-12.4%) | `0 → 0` |
| Desktop | `/my-projects/9` | `332 → 212 ms` (**-36.1%**) | `196 → 112 ms` (**-42.9%**) | `675 → 531 ms` (-21.3%) | `0 → 0` |
| Desktop | `/my-projects/13` | `1272 → 200 ms` (**-84.3%**) | `96 → 128 ms` (+33.3%) | `1484 → 539 ms` (**-63.7%**) | `0 → 0` |
| Desktop | `/quick` | `260 → 204 ms` (-21.5%) | `180 → 108 ms` (**-40.0%**) | `560 → 508 ms` (-9.3%) | `0 → 0` |
| Desktop | `/motion` | `272 → 228 ms` (-16.2%) | `136 → 120 ms` (-11.8%) | `585 → 543 ms` (-7.1%) | `0 → 0` |
| Tablet | `/` | `568 → 352 ms` (**-38.0%**) | `184 → 352 ms` (+91.3%) | `860 → 790 ms` (-8.1%) | `0 → 0` |
| Tablet | `/my-projects` | `316 → 280 ms` (-11.4%) | `156 → 240 ms` (+53.8%) | `728 → 685 ms` (-5.8%) | `0 → 0` |
| Tablet | `/my-projects/9` | `328 → 260 ms` (-20.7%) | `160 → 124 ms` (-22.5%) | `742 → 676 ms` (-8.8%) | `0 → 0` |
| Tablet | `/my-projects/13` | `316 → 272 ms` (-13.9%) | `192 → 212 ms` (+10.4%) | `768 → 740 ms` (-3.6%) | `0 → 0` |
| Mobile (4x) | `/` | `548 → 448 ms` (-18.2%) | `408 → 220 ms` (**-46.1%**) | `1385 → 1125 ms` (-18.8%) | `0 → 0` (warm `0.0015→0`) |
| Mobile (4x) | `/my-projects` | `436 → 336 ms` (-22.9%) | `200 → 184 ms` (-8.0%) | `1039 → 922 ms` (-11.3%) | `0 → 0` |
| Mobile (4x) | `/my-projects/9` | `488 → 336 ms` (**-31.1%**) | `240 → 200 ms` (-16.7%) | `1106 → 972 ms` (-12.1%) | `0 → 0` |
| Mobile (4x) | `/my-projects/13` | `436 → 348 ms` (-20.2%) | `196 → 204 ms` (+4.1%) | `1300 → 967 ms` (-25.6%) | `0 → 0` |
| Mobile (4x) | `/quick` | `480 → 328 ms` (**-31.7%**) | `296 → 208 ms` (-29.7%) | `1092 → 882 ms` (-19.3%) | `0 → 0` |
| Mobile (4x) | `/motion` | `448 → 368 ms` (-17.9%) | `256 → 180 ms` (-29.7%) | `1038 → 952 ms` (-8.3%) | `0 → 0` |

#### Client-Side Navigation, Interaction Latency & Animation Frame Pacing

| Check | Desktop (Before → After) | Tablet 2x CPU (Before → After) | Mobile 4x CPU (Before → After) |
| --- | --- | --- | --- |
| Nav: `/` → `/my-projects` | `278 → 270 ms` (-3.0%) | `530 → 388 ms` (**-26.8%**) | `814 → 664 ms` (-18.4%) |
| Nav: `/my-projects` → `/my-projects/9` | `180 → 167 ms` (-7.5%) | `233 → 233 ms` (0.0%) | `401 → 351 ms` (-12.4%) |
| Nav: `/my-projects/9` → next sheet | `220 → 233 ms` (+6.0%) | `290 → 268 ms` (-7.6%) | `664 → 504 ms` (**-24.1%**) |
| Nav: case study → `/` (brand) | `639 → 335 ms` (**-47.6%**) | `766 → 351 ms` (**-54.1%**) | `952 → 961 ms` (+0.9%) |
| Night switch click-to-paint | `141 → 105 ms` (**-25.7%**) | `198 → 172 ms` (-13.2%) | `446 → 303 ms` (**-32.0%**) |
| Lab `SnapField` open | `754 → 755 ms` (+0.2%) | `911 → 898 ms` (-1.4%) | `1060 → 937 ms` (-11.6%) |
| Lab `RaceLab` open | `809 → 786 ms` (-2.9%) | `896 → 851 ms` (-5.0%) | `1072 → 984 ms` (-8.3%) |
| Lab `RaceLab` rule toggle | `107 → 99 ms` (-6.9%) | `130 → 109 ms` (-16.1%) | `215 → 195 ms` (-9.5%) |
| Lab `RaceLab` live animation FPS / jank (>20ms) | `60 → 60 FPS` (`0 → 0` jank) | `59 → 59 FPS` (`1 → 1` jank) | **`40.6 → 55.4 FPS`** (**`15 → 3` jank, -80.0%**, p95 `50 → 33.3 ms`) |
| Lab `SnapField` drag FPS / jank | `60 → 60 FPS` (`0 → 0` jank) | `60 → 60 FPS` (`0 → 0` jank) | `60 → 60 FPS` (`0 → 0` jank) |
| Projects category filter click | `97 → 99 ms` (+2.3%) | `136 → 132 ms` (-3.4%) | `247 → 208 ms` (-16.0%) |
| Mobile name press bounce | — | — | `0 px` portrait shift, `60 FPS` (`0` jank) |

---

## Visual Parity & Verification

All 9 same-dimension before/after screenshots (`1440×900`, `768×1024`, `390×844`) were compared pixel-by-pixel:

- `desktop-case-study-9.png` (`1440×900`): `0.00%` pixel diff (`0 / 1,296,000`)
- `desktop-home-lab.png` (`1440×900`): `0.00%` pixel diff (`0 / 1,296,000`)
- `mobile-projects.png` (`390×844`): `0.00%` pixel diff (`2 / 329,160`)
- `mobile-home-hero.png` (`390×844`): `0.15%` pixel diff (only the `— px → 147 px` width readout pill because hydration finished sooner)
- `desktop-home-hero.png` / `desktop-home-hero-dark.png` / `tablet-home-hero.png`: `0.55%–0.56%` pixel diff (AVIF vs WebP sub-pixel compression on the monochrome cutout)

Side-by-side comparison sheets (left = baseline `ad3699d5`, right = optimized):
- [Desktop Hero](./screenshots/before-after-desktop-hero.webp)
- [Tablet Hero](./screenshots/before-after-tablet-hero.webp)
- [Mobile Hero](./screenshots/before-after-mobile-hero.webp)
- [Desktop Lab](./screenshots/before-after-desktop-lab.webp)
- [Desktop Projects](./screenshots/before-after-desktop-projects.webp)

### Follow-Up Fix for GitHub CI Homepage LCP (`3309 ms` Failure on `1f55d07f`)

GitHub Quality run `51859866633` (job `160332086111`, head `1f55d07f`) failed **only** homepage mobile LCP (`3309 ms` vs the unchanged `3200 ms` limit; `/my-projects` passed at `2985 ms`, accessibility `100`, TBT `30 ms`, CLS `0.000`). Direct trace and Lantern optimistic/pessimistic dependency-graph inspection revealed three compounding causes:

1. **Below-fold mobile portrait promoted to `Medium` priority (`app/page.tsx`)**: Removing `loading="lazy"` and `fetchPriority="low"` from the hero portrait `<img>` caused Chrome on narrow phones (`412×823`) to request `sandeep-cutout-520.avif` (`22 kB`) at `priority: Medium` at `~98 ms` — pulling it into Lantern's `optimisticGraph` and competing with CSS/font requests.
2. **Mid-frame `content-visibility: auto` layout thrash on `#work` + oversized `#work` mobile `sizes`**: Applying `.ld-deferred` (`content-visibility: auto`) to `#work` immediately below `.ld-hero` caused 2–3 consecutive `UpdateLayoutTree`/`Layout` passes (`~105 ms`) during initial paint, while `sizes="(max-width: 600px) 92vw"` overshot mobile `#work` images from `w=640` to `w=750` (`+13–16 kB`).
3. **92 kB of 2-axis variable font deltas on every initial load (`app/fonts/`)**: Even after restoring mobile portrait deferral (CI run `51900268934`, head `44397328`, `/` LCP `3294 ms`), the two 2-axis variable fonts (`fredoka-site.woff2` `46.2 kB` + `instrument-sans-site.woff2` `45.7 kB` = `91.9 kB`, `94.3 kB` HTTP) carried `50.6 kB` of `gvar` and `44.0 kB` of variable `GPOS` deltas for unused axis ranges (`Fredoka` `wght 300..499` / `wdth 75..93`; `Instrument Sans` continuous `wdth` even though only `wdth=100` and `wdth=75` are used).

**Fixes applied & A/B tested**:
- Restored `loading="lazy"` and `fetchPriority="low"` on the hero portrait `<img>` in `app/page.tsx` while keeping AVIF `<source>` and `<link rel="preload" as="image" type="image/avif" fetchPriority="high" media="(min-width: 600px)">` (portrait stays `High`-priority preloaded AVIF on desktop and tablet, and `Low`-priority deferred on phones).
- Removed `.ld-deferred` from `#work` (preserving sticky desktop sheets and single-pass initial layout), tightened `ProjectSheet` mobile `sizes` to `(max-width: 600px) calc(100vw - 84px)` (cutting mobile `/` image transfer `83 kB → 70 kB`), and kept plain `<Link prefetch={false}>` on same-page hash links in `SiteHeader` / `SiteFooter`.
- Instanced the two self-hosted site fonts to their exact used axes with 100% identical character maps and full `kern`/`liga`/`tnum`/`pnum` OpenType features (`fredoka-display.woff2` `11.3 kB` + `fredoka-name.woff2` `5.4 kB` full 2-axis `wght 500..700, wdth 94..125` for `.ld-ch` bounce + `instrument-sans-text.woff2` `22.4 kB` `wght 400..700` + `instrument-sans-anno.woff2` `12.1 kB` `wdth 75`, with `fredoka-weights.woff2` `19.9 kB` lazy-loaded by `TweakFonts.tsx`), cutting initial font transfer **`94.3 kB → 56 kB` (-40.6%)** across every route on mobile, tablet, and desktop with `CLS = 0.000`.
- Tested and **rejected** `preload: false` on `Instrument Sans` (regressed mobile FCP `930 → 1235 ms` and added `0.005` CLS on `/my-projects`) and `next/dynamic` on below-the-fold home islands (no client bundle reduction on SSR routes).
- Local 7-run mobile `/` verification after font instancing: `2254, 2339, 2475, 2482, 2493, 2510, 2512 ms` (**median `2482 ms`**, max `2512 ms`, `CLS = 0.000`, `Perf = 0.93–0.97`, `A11y = 1.00`), `/my-projects` **`2940 ms`** (`Perf = 0.94`, `CLS = 0.000`), desktop `/` **`557 ms`** (`-31.7%` vs `815.5 ms` baseline, `TBT = 3 ms`, `CLS = 0.000`), tablet `/` **`3298 ms`** (`-6.7%` vs `3533.8 ms` baseline, `CLS = 0.000`).

### Verification Checklist

- `pnpm audit:all`: **0 vulnerabilities**
- `pnpm format:check`: **PASS**
- `pnpm lint`: **PASS (0 errors, 0 warnings)**
- `pnpm typecheck`: **PASS**
- `pnpm test`: **PASS (11 test files, 43 unit tests including `tests/unit/performanceBudget.test.ts`)**
- `pnpm build`: **PASS (30/30 static/SSG routes built cleanly)**
- `pnpm test:e2e --project=chromium --project=mobile-chromium`: **PASS (44 passed, 2 platform-specific skips; includes mobile/tablet portrait deferral + AVIF preload regression, touch name animation, social button bounds, SVG track alignment, lab controls, and lazy tweaks/fonts)**
- `pnpm lighthouse` (unchanged `lighthouserc.json` `3.2 s` budget): **PASS on `/` and `/my-projects` (`CLS = 0.000`, `A11y = 1.00`)**

### Reproducing the Benchmark

```bash
pnpm build
node scripts/benchmark-portfolio.mjs --phase verify --runs 5
```
