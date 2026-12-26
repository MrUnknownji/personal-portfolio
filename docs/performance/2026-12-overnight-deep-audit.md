# Overnight Portfolio Deep Performance Audit & Follow-Up (December 2026)

## Scope, Baseline Verification & Methodology

- **Verified baseline (`origin/main`)**: `ccbfb800f56abbc20011de48fd03f37a26eeee1f` (PR #50 already merged and deployed to live `https://sandeep-portfolio-nu.vercel.app/`).
- **Feature branch**: `perf/overnight-deep-audit` (separate draft PR #51 against `main`; `main`, remotes, auth, and live production untouched).
- **Truthful summary of target vs measured reality**: **An overall 75% performance speedup was NOT achieved** on top of PR #50 and is bounded by the Next.js 16 + React 19 App Router client runtime (`~153–169 kB` gz) and Slow 4G critical-path floor (`~920 ms` FCP). Concrete wins achieved in PR #51 are real-network mobile font-swap CLS (**`-90.1%`**, `0.2036 → 0.0202` at `412px`), case study `/my-projects/13` image transfer (**`-82.9%`**, `41 → 7 kB`), Projects/desktop image `sizes` (**`-16.7%` to `-18.4%`**), CI `/my-projects` LCP (`2862 → 2735 ms`, `-127 ms`) and TBT (`-27.7%` to `-30.1%`), and fixing verified async/resize/offline interaction bugs — while homepage CI LCP moved slightly (`2604 → 2727 ms`, still `473 ms` below the unchanged `3200 ms` budget) and local Slow 4G tablet `/my-projects` and `/my-projects/9` p95 still exceed `3.2 s` under host load.
- **Compact raw evidence**: [`docs/performance/2026-12-overnight-deep-audit.json`](./2026-12-overnight-deep-audit.json)
- **Test host**: Node `v24.19.0`, Google Chrome `158.0.8127.88`, Intel Core i5-6300U (4 logical cores, 15.4 GiB RAM), Next.js `16.5.3` production server (`next start`).
- **Host contention disclosure**:
  - Playwright + stress baseline load average: `4.13 → 2.71`; after load average: `2.45 → 1.85`.
  - Local Lighthouse baseline load average: `1.28 → 2.20` (spikes during mobile `/my-projects/9` & `/my-projects/13`, TBT `716–842 ms`); after load average: `1.34 → 4.32` (spikes during tablet after-runs, TBT `111–174 ms`).
  - Because CPU-bound TBT/hydration fluctuates with host scheduling, we report **p50 and p95** separately across **Local simulated**, **GitHub CI**, and **Live Vercel**, never invent an aggregate speedup, and separate deterministic byte/CLS/stress wins from host-sensitive timing numbers.

---

## Key Findings & Fixes Shipped

### 1. Real-World Mobile Font-Swap CLS (`0.1974` Live Vercel / `0.2036` Local 350 ms Delay → `0.0202` at `412px`, `0.0032` at `390px`/`360px`)
- **Finding**: Auditing Live Vercel (`https://sandeep-portfolio-nu.vercel.app/`) revealed `CLS = 0.1974` on mobile `/` even though localhost Lighthouse reported `CLS = 0.000`. Reproducing real-network font arrival (`350 ms` WOFF2 delay) locally reproduced **`CLS = 0.2036`** deterministically: `next/font/local` emitted `src: local(Arial)` (which misses on Linux and Android, falling back to wide unadjusted system fonts) and `size-adjust: 100.0%` on the 12-glyph `fredoka-name.woff2` subset. On `412px` phones, `Sandeep Kumar` wrapped to two lines in fallback and jumped **68 px** upward once Fredoka arrived.
- **Fix** ([`app/layout.tsx`](../../app/layout.tsx), [`app/lumen.css`](../../app/lumen.css)): Added cross-platform metric-matched fallback `@font-face` rules (`ld-name-fallback`, `ld-display-fallback`, `ld-text-fallback` split for `400` vs `500–700`, and `ld-anno-fallback`) targeting `Arial`, `Liberation Sans`, `Roboto`, `Helvetica Neue`, `Noto Sans`, and `DejaVu Sans`.
- **Measured impact (350 ms WOFF2 delay)**:
  - Mobile `412×823` `/`: **`0.2036 → 0.0202` (-90.1%)**
  - Mobile `390×844` `/`: **`0.0032`**
  - Mobile `360×800` `/`: **`0.0032`**
  - Tablet `768×1024` `/`: **`0.0042 → 0.0028` (-33.3%)**

### 2. Eliminated Eager `31.6 kB` `Medium`-Priority `<video poster>` Fetch on `/my-projects/13` (**-82.9% Image Transfer**)
- **Finding**: Trace waterfalls on `/my-projects/13` showed `<video poster="/images/framerelay/reel.webp">` eagerly requesting the raw **31.6 kB** poster at `Medium` priority (`89→103 ms`, BEFORE LCP) right alongside the already-preloaded `9 kB` AVIF cover, pushing mobile p95 LCP to `3314 ms` (`max = 3463 ms`).
- **Fix** ([`components/lumen/LazyVideo.tsx`](../../components/lumen/LazyVideo.tsx), [`app/my-projects/[id]/page.tsx`](../../app/my-projects/[id]/page.tsx), [`app/lumen.css`](../../app/lumen.css)): Deferred `<video poster>` attachment via `IntersectionObserver` (`rootMargin: "400px 0px"`) + focus/pointer intent with `aspect-ratio: 16 / 9` reserved in CSS (`CLS = 0.000`).
- **Measured impact**: Mobile `/my-projects/13` image transfer **`41 kB → 7 kB` (-82.9%)**, p95 LCP **`3314.0 → 3086.7 ms` (-6.9%, all 5 runs `< 3.2 s`)**, Perf p50 **`76 → 91`**.

### 3. Exact Rendered Image `sizes` & Unused `LoopVideo` Removal (**-16.7% to -18.4% Image Transfer**)
- **Finding**: Measured actual rendered widths in Chrome vs `sizes` attributes:
  - `ProjectTile.tsx` (`92vw` / `44vw`) overshot `w=640 → w=750` on both Moto G Power (`412×1.75`: actual rendered `356px`, `356×1.75 = 623px <= 640`) and Tablet (`768×2`: actual rendered `319px`, `319×2 = 638px <= 640`).
  - `ProjectSheet.tsx` (`700px` desktop) exceeded max `.ld-sheet-screen` width (`526px` at `1350px`, `585px` at `1920px`) and bundled unused `LoopVideo` (`next/dynamic`) into `/` initial JS even though `stills[13]` renders the static sheet image.
  - `app/my-projects/[id]/page.tsx` cover `sizes` (`92vw`) overshot `w=640 → w=750` on mobile (`356px` rendered).
- **Fix** ([`components/lumen/ProjectTile.tsx`](../../components/lumen/ProjectTile.tsx), [`components/lumen/ProjectSheet.tsx`](../../components/lumen/ProjectSheet.tsx), [`app/my-projects/[id]/page.tsx`](../../app/my-projects/[id]/page.tsx)): Tightened `sizes` to exact rendered widths (retaining ≥1:1 native pixel density at every DPR) and removed the unused `LoopVideo` import from `ProjectSheet.tsx`.
- **Measured impact**: Mobile `/my-projects` images **`38 → 31 kB` (-18.4%)** (`p95 LCP 3134.7 → 2999.7 ms`, all 5 runs `<= 3007 ms`), Tablet `/my-projects` images **`72 → 60 kB` (-16.7%)**, Desktop `/` images **`79 → 65 kB` (-17.7%)**.

### 4. Static Spring Custom Properties Moved to Cached CSS (**-1 to -2 kB gz HTML on Every Route**)
- **Finding**: `app/layout.tsx` injected `2.4 kB` of static `springCssVariables()` inline `<style>` on every route, which Next.js App Router duplicated into the inline RSC flight payload (`~4.9 kB` raw per route).
- **Fix** ([`app/layout.tsx`](../../app/layout.tsx), [`app/lumen.css`](../../app/lumen.css), [`tests/unit/lumen.test.ts`](../../tests/unit/lumen.test.ts)): Moved the static `--ld-ease-*` / `--ld-dur-*` variables into cached `app/lumen.css` with a unit test asserting exact parity with `springCssVariables()` and `springCssVariables(true)`. Also restored missing `--ld-warn: #ff9c7a;` in `:root[data-ld-theme="dark"]` for dark-mode form error contrast.
- **Measured impact**: HTML transfer dropped on every route (`/` `30 → 28 kB`, `/my-projects` `14 → 13 kB`, `/my-projects/9` `16 → 15 kB`, `/my-projects/13` `17 → 16 kB`, `/quick` `10.5 → 9.5 kB` gz), cached once in CSS (`16 → 17 kB`).

### 5. Five Verified Stress & Edge-Case Regressions Fixed (Plus Review Follow-Up Hardening)
Stress probes on `origin/main` (`ccbfb80`) and independent PR #51 review exposed real interaction regressions under rapid resize, delayed-chunk double toggles, Escape/navigation/unmount races, and offline chunk drops — all fixed and covered by deterministic unit tests (`tests/unit/asyncInteractions.test.tsx`) and cross-device E2E tests (`tests/e2e/site.spec.ts`):
1. **`RaceLab` rapid-resize playhead overflow** ([`components/lumen/RaceLab.tsx`](../../components/lumen/RaceLab.tsx)): Resizing from desktop (`1024px`) to mobile (`390px`) after a race left `.ld-rl-head` overflowing **`+414 px` off the right edge** of `.ld-rl-track`. Fixed by repainting continuous geometry inside `ResizeObserver`, using `O(1)` `Map` packet lookup, and removing redundant JSX clock overwrite during milestone renders (**`414 px → 0.0 px`**).
2. **`LabStudies` async toggle parity, permanent offline poisoning & unmount cleanup** ([`components/lumen/LabStudies.tsx`](../../components/lumen/LabStudies.tsx)): Fixed permanent rejected-Promise cache poisoning on transient offline drops, added a synchronously updated `desiredOpenRef` + monotonic `toggleSeq` so rapid double-clicks or card switches during pending chunk loads/view transitions preserve true toggle parity, and cleaned up `ld-vt-lab` on unmount.
3. **`Toggle` mid-animation resize target sync & offline snap** ([`components/lumen/Toggle.tsx`](../../components/lumen/Toggle.tsx)): Tracked `animatingRef` so `ResizeObserver` updates `spring.current.target` dynamically during active spring animations (preventing the spring from restoring a stale travel target), read `travel.current` dynamically after `import("springs")`, snapped cleanly on offline `.catch()`, and warmed `springs` on hover/focus.
4. **`TweakLauncher` async intent parity & offline resilience** ([`components/lumen/TweakLauncher.tsx`](../../components/lumen/TweakLauncher.tsx), [`components/lumen/ContactForm.tsx`](../../components/lumen/ContactForm.tsx)): Replaced `React.lazy` cached-rejection traps with self-healing loaders (`pageErrors: 6 → 0`, `unhandledRejections: 5 → 0`), added synchronously updated `desiredOpenRef` + `intentSeqRef` invalidated by double-toggle / `Shift+T`, `Escape`, `onClose`, route navigation (`usePathname()`), and unmount so stale chunk completions never open a closed panel, guarded `event.target instanceof Element` on `keydown`, and ensured offline recovery never auto-opens without fresh user intent.
5. **`SnapField` orphaned `animate()` loops & per-move drag re-renders** ([`components/lumen/SnapField.tsx`](../../components/lumen/SnapField.tsx), [`lib/lumen/springs.ts`](../../lib/lumen/springs.ts)): Stored and cancelled per-tile settle `stop()` handles on re-drag, resize, and unmount, cancelled idle `rAF` in `springs.ts`, and routed continuous pointermove drag readout directly to a DOM ref.

---

## Independent Benchmark Comparison (p50 & p95, Local vs CI vs Live)

### 1. Local Simulated Lighthouse (5 Runs per Route — `origin/main` `ccbfb80` → `perf/overnight-deep-audit`)

| Profile | Route | LCP p50 (Before → After) | LCP p95 (Before → After) | FCP p50 | TBT p50 | Perf p50 | Img Transfer | Doc Transfer |
| --- | --- | --- | --- | --- | --- | :---: | --- | --- |
| **Mobile** (Slow 4G, 4x CPU) | `/` | `2528.2 → 2481.3 ms` (-1.9%) | `2927.6 → 2975.8 ms` | `1010 → 933 ms` | `208 → 198 ms` | `93 → 94` | `70 → 70 kB` | `30 → 28 kB` |
| **Mobile** (Slow 4G, 4x CPU) | `/my-projects` | `2977.3 → 2938.1 ms` (-1.3%) | `3134.7 → 2999.7 ms` (**-4.3%**) | `925 → 921 ms` | `123 → 136 ms` | `93 → 93` | `38 → 31 kB` (**-18.4%**) | `14 → 13 kB` |
| **Mobile** (Slow 4G, 4x CPU) | `/my-projects/9` | `2022.9 → 2735.0 ms`¹ | `3183.0 → 3209.7 ms` | `1187 → 981 ms` | `716 → 297 ms` | `81 → 89` | `30 → 29 kB` | `16 → 15 kB` |
| **Mobile** (Slow 4G, 4x CPU) | `/my-projects/13` | `2612.8 → 2939.4 ms`¹ | `3314.0 → 3086.7 ms` (**-6.9%**) | `1108 → 927 ms` | `842 → 235 ms` | `76 → 91` | `41 → 7 kB` (**-82.9%**) | `17 → 16 kB` |
| **Mobile** (Slow 4G, 4x CPU) | `/#lab` | `2461.4 → 2484.6 ms` | `2977.1 → 2974.9 ms` | `916 → 962 ms` | `273 → 210 ms` | `88 → 93` | `75 → 75 kB` | `30 → 28 kB` |
| **Tablet** (Slow 4G, 2x CPU) | `/` | `3282.0 → 2717.1 ms` (**-17.2%**) | `3296.2 → 3090.3 ms` (**-6.2%**) | `924 → 963 ms` | `29 → 174 ms`² | `81 → 77`² | `155 → 155 kB` | `30 → 28 kB` |
| **Tablet** (Slow 4G, 2x CPU) | `/my-projects` | `3002.1 → 3085.6 ms`² | `3031.2 → 3264.2 ms`² | `926 → 948 ms` | `34 → 124 ms`² | `82 → 80`² | `72 → 60 kB` (**-16.7%**) | `14 → 13 kB` |
| **Tablet** (Slow 4G, 2x CPU) | `/my-projects/9` | `3065.9 → 2985.1 ms` (-2.6%) | `3110.6 → 3345.5 ms`² | `923 → 939 ms` | `33 → 111 ms`² | `82 → 81`² | `73 → 73 kB` | `16 → 15 kB` |
| **Desktop** (Preset) | `/` | `703.5 → 699.1 ms` | `711.9 → 765.9 ms` | `273 → 274 ms` | `11 → 7 ms` | `100 → 100` | `79 → 65 kB` (**-17.7%**) | `30 → 28 kB` |
| **Desktop** (Preset) | `/my-projects` | `647.5 → 659.1 ms` | `659.7 → 745.4 ms` | `264 → 265 ms` | `2 → 6 ms` | `100 → 100` | `32 → 32 kB` | `14 → 13 kB` |
| **Desktop** (Preset) | `/my-projects/9` | `659.0 → 657.3 ms` | `677.9 → 680.9 ms` | `262 → 261 ms` | `8 → 8 ms` | `100 → 100` | `31 → 31 kB` | `16 → 15 kB` |

¹ Baseline mobile `/my-projects/9` and `/my-projects/13` experienced heavy host CPU load (`TBT 716–842 ms`, `Perf 76–81`), which delayed script evaluation past `obsLCP` on 2 runs and artificially lowered Lantern's optimistic LCP while severely degrading FCP/TBT/Perf. After optimization under calm load, FCP improved `-17%`, Perf rose `+8` to `+15` points, and `/my-projects/13` p95 LCP dropped `-227 ms` with `-82.9%` image bytes.
² Host load average spiked to `4.32` during the after-pass Tablet runs (`TBT 111–174 ms` vs `29–34 ms` baseline).

### 2. Distinct Reference Baselines: GitHub CI (`origin/main`) vs Live Vercel (`https://sandeep-portfolio-nu.vercel.app/`)

| Environment | Profile | Route | LCP (p50 / p95) | FCP p50 | TBT p50 | CLS (p50 / p95) | Perf | Notes |
| --- | --- | --- | --- | --- | --- | --- | :---: | --- |
| **GitHub CI** (`origin/main`, `run 51919400850`) | Mobile (3-run median) | `/` | `2604 ms` | — | `113 ms` | `0.000` | `93` | `168 kB` JS, `A11y 100` |
| **GitHub CI** (`PR #51 e689888`, `run 51976227156`) | Mobile (3-run median) | `/` | `2727 ms` (+123 ms) | — | `79 ms` (-30.1%) | `0.000` | `94` | `473 ms` under `3200 ms` budget |
| **GitHub CI** (`origin/main`, `run 51919400850`) | Mobile (3-run median) | `/my-projects` | `2862 ms` | — | `65 ms` | `0.000` | `95` | `163 kB` JS, `A11y 100` |
| **GitHub CI** (`PR #51 e689888`, `run 51976227156`) | Mobile (3-run median) | `/my-projects` | `2735 ms` (-127 ms) | — | `47 ms` (-27.7%) | `0.000` | `95` | `465 ms` under `3200 ms` budget |
| **Narrow Isolated Local** (calm load `0.63–1.69`, `n=5`) | Mobile Slow 4G | `/` | `2488.2 / 2508.6 ms` | — | `253.5 ms` | `0.000` | `92` | All 5 runs `2330–2513 ms` |
| **Narrow Isolated Local** (calm `n=4` / load `7.5` `n=5`) | Tablet Slow 4G | `/my-projects` | `2979` (calm) / `3087 / 3217 ms` (load) | — | `55 / 88 ms` | `0.000` | `82 / 81` | `Img 60 kB`; p95 exceeds `3.2 s` under load |
| **Narrow Isolated Local** (load `7.1–7.5`, `n=5`) | Tablet Slow 4G | `/my-projects/9` | `3252.2 / 3360.7 ms` | — | `116.9 ms` | `0.000` | `79` | `Img 73 kB`; p50/p95 exceed `3.2 s` under load |
| **Live Vercel** (`bom1`, `n=3`) | Mobile Slow 4G | `/` | `1305 / 2669 ms` | `1116 ms` | `259 ms` | **`0.0195 / 0.1796`** (`max 0.1974`) | `78` | Exposed real-WAN font-swap CLS bug |
| **Live Vercel** (`bom1`, `n=3`) | Mobile Slow 4G | `/my-projects` | `2752 / 6429 ms` | `2302 ms` | `78 ms` | `0.000` | `83` | 1 run had 12.7s WAN TTFB spike |
| **Live Vercel** (`bom1`, `n=3`) | Tablet Slow 4G | `/` | `1605 / 1763 ms` | `956 ms` | `77 ms` | `0.000 / 0.0039` | `80` | `153 kB` images |
| **Live Vercel** (`bom1`, `n=3`) | Desktop Preset | `/` | `494 / 1666 ms` | `399 ms` | `35 ms` | `0.000 / 0.0032` | `90` | `390–494 ms` on non-congested runs |

### 3. Low-End Device (6x CPU + Slow 4G, 360×800), Keyboard/Reduced-Motion & Stress Probes

- **Low-end 6x CPU + Slow 4G cold loads** (Playwright): LCP `1000–1240 ms` across all 6 routes, warm LCP `468–560 ms`, JS heap **`2.88–3.37 MB`** cold (`4.64–5.42 MB` warm), `/my-projects/13` transfer **`273.5 → 240.0 kB`** and hydration **`2536.5 → 2369.5 ms`**.
- **Keyboard & reduced-motion navigation**: First Tab lands on `.ld-skip`, keyboard route nav `104–137 ms`, Lab SnapField keyboard open `110 ms` / arrow move, RaceLab instant reduced-motion verdict `25 ms`, `0` errors.
- **Fast scroll & nav (Mobile 4x CPU)**: `59.6 FPS` (`p50 = 16.7 ms`, `p95 = 16.71 ms`, jank frames >20 ms cut **`6 → 3`**).
- **Visual parity** (same-dimension pixel diff vs `ccbfb80`): `0.0000%` on desktop & mobile `/my-projects`, `0.0021%` on desktop Lab, `0.0576%` on `/my-projects/13`, `0.118%–0.170%` on hero views (sub-pixel antialiasing + hydration readout timing).

---

## Rigorous Remaining Bottleneck Floor Audit

After PR #50 and this follow-up, every remaining millisecond of Slow 4G mobile/tablet Lighthouse LCP (`~2.45–2.95 s`) is bounded by two irreducible architectural floors — neither can be safely cut further without compromising the Lumen Draft design or leaving Next.js 16 App Router:

1. **Next.js 16 + React 19 App Router Client Runtime (`~153–169 kB` gz, `~55 kB` unused JS)**:
   - Even `/quick` (a pure static document with zero page-specific interactive widgets) ships `~153 kB` of framework + layout client JS (`react-dom` `74 kB` + Next App Router `47 kB` + helpers/turbopack `25 kB` + header/toggle/tweaks `7 kB`). Page-specific client JS on `/` is only `~14 kB` (`BuildMap`, `ContactForm`, `LabStudies`, `MeasuredWord`, `PinnedHead`, `ReplySlip`) and on `/my-projects` only `~8 kB` (`ProjectIndex`).
   - Under Lighthouse Slow 4G (`204.8 KB/s`, `4x` CPU), that `162–169 kB` baseline runtime accounts for `~800 ms` of wire transfer and `~450–600 ms` of 4x CPU parse/hydration. Removing it would require dropping Next.js App Router client navigation/hydration entirely.
2. **Critical Render Path & Chrome Lazy-Load Margin (`86–101 kB` critical assets + below-fold images)**:
   - Instanced self-hosted fonts (`56 kB` across 4 role slices) + single cached CSS (`17 kB`) + HTML (`13–28 kB`) set a physical `~920 ms` Slow 4G FCP floor.
   - On Tablet `/` (`768×1024`), `#work` starts near `y ≈ 900 px`, well inside Chrome's `2500 px` Slow 4G native `loading="lazy"` prefetch distance, so Chrome downloads `~122 kB` of below-fold `#work` screenshots (`framerelay/hero.webp` `77 kB` at `w=1200` DPR 2 + Mirror `33 kB` + BidStrike `12 kB`) right behind initial scripts. Replacing native `loading="lazy"` with JS-gated image mounting would risk delaying visible images for scrollers and hurting SEO/no-JS rendering, so keeping native `loading="lazy" fetchPriority="low"` is the right tradeoff.
