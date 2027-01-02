import type { Project, ProjectSummary } from "@/types/Project";

// Selected work, in display order. Facts and stacks are checked against each project's repository.
// Featured homepage sheets (those with showcaseVariant) follow the exact priority order:
// 1 FrameRelay Studio, 2 Vani, 3 Mirror Wallpapers, 4 BidStrike.
export const selectedProjects: Project[] = [
  {
    id: 13,
    title: "FrameRelay Studio",
    shortDescription:
      "Built and operate the website and Remotion film pipeline for founder Sunil Kumar: an Astro site on Cloudflare Workers with a 4-tier WebGL2 scene and code-driven product films.",
    longDescription:
      "FrameRelay Studio (founded by Sunil Kumar) produces launch films, product walkthroughs, and landing pages for software teams. As website and motion-pipeline developer/operator (not founder), I built the production site and delivery tooling end to end: an Astro site on Cloudflare Workers with a scroll-driven WebGL2 scene that adapts to device capability, a Remotion pipeline rendering each film in three aspect ratios, a free MIT-licensed motion component, and automated test coverage. Concept films on the site use fictional products and are labeled as such.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798796356/portfolio/projects/framerelay/home-featured.webp",
    imagePosition: "left top",
    technologies: ["Astro", "TypeScript", "Three.js", "WebGL2", "Remotion", "Cloudflare Workers"],
    features: [
      "Scroll-driven WebGL2 world: a painted meadow, a butterfly rig, and brush-stroke panels behind the copy",
      "Four quality tiers chosen from motion preference, data saver, memory, CPU cores, and pointer type",
      "A frame-time governor that steps the scene down after sustained slow frames",
      "A static tier, a plain simple view, and a pause button, so no content depends on the 3D scene",
      "Product films written as Remotion compositions and retimed to measured downbeats of their scores",
      "A free, MIT-licensed focus-highlight component with a standalone example",
    ],
    demoLink: "https://framerelaystudio.com/",
    sourceNote: "Private studio repository · built for founder Sunil Kumar",
    category: "Client work",
    year: 2026,
    showcaseVariant: "film",
    showcaseLoop: {
      src: "https://res.cloudinary.com/dfwgprzxo/video/upload/v1798460978/portfolio/projects/framerelay/reel-loop.mp4",
      poster:
        "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460977/portfolio/projects/framerelay/reel-loop.webp",
    },
    facts: [
      { value: "23", label: "Remotion compositions" },
      { value: "4", label: "quality tiers, chosen per device" },
      { value: "7", label: "concept films on the live site" },
      { value: "27", label: "automated tests" },
    ],
    films: [
      {
        src: "https://res.cloudinary.com/dfwgprzxo/video/upload/v1798460983/portfolio/projects/framerelay/showcase.mp4",
        poster:
          "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460980/portfolio/projects/framerelay/showcase-poster.webp",
        title: "Website & services showcase",
        caption:
          "26 seconds. Real captures of framerelaystudio.com: the painted WebGL2 hero and static meadow tier, services, selected work, Remotion concept films, interactive pricing and brief builder, Motion Kits, Simple view, and responsive mobile layout.",
      },
      {
        src: "https://res.cloudinary.com/dfwgprzxo/video/upload/v1798460980/portfolio/projects/framerelay/reel.mp4",
        poster:
          "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460978/portfolio/projects/framerelay/reel.webp",
        title: "Studio reel",
        caption:
          "25 seconds. Every cut and interface action lands on a measured beat of the score. All products shown are fictional.",
      },
    ],
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460974/portfolio/projects/framerelay/hero.webp",
        alt: "FrameRelay home: the painted butterfly-wing opening",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460975/portfolio/projects/framerelay/meadow.webp",
        alt: "FrameRelay static painted meadow tier (?static=1)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460980/portfolio/projects/framerelay/services.webp",
        alt: "FrameRelay services: What we make section",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460979/portfolio/projects/framerelay/selected-work.webp",
        alt: "FrameRelay selected work concept studies grid",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460976/portfolio/projects/framerelay/pricing.webp",
        alt: "FrameRelay transparent pricing tiers section",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460975/portfolio/projects/framerelay/motion-kits.webp",
        alt: "FrameRelay Motion Kits source-code storefront (/shop/)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460982/portfolio/projects/framerelay/simple-view.webp",
        alt: "FrameRelay high-contrast Simple view fallback (/simple/)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460973/portfolio/projects/framerelay/halden.webp",
        alt: "Halden concept film: one-tap expense approval",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460977/portfolio/projects/framerelay/pulseboard.webp",
        alt: "Pulseboard concept film: a shared insight on a dashboard",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460976/portfolio/projects/framerelay/mobile.webp",
        alt: "FrameRelay home on a phone",
      },
    ],
    caseStudy: {
      problem:
        "Software teams want short films that look like their real product. A new studio has to prove craft before anyone hires it, so the site I built and operate for founder Sunil Kumar had to serve as that proof without slowing down mobile devices.",
      solution:
        "I engineered the studio website as a live technical demo: a hand-painted WebGL2 world that runs on capable hardware and steps aside gracefully everywhere else, paired with deterministic React/Remotion compositions for repeatable multi-format film delivery.",
      architecture: [
        "Static Astro site served by a Cloudflare Worker. The 3D world is a separate chunk, imported only when motion is on, and loads mobile or desktop texture sizes.",
        "selectTier() returns static, low, medium, or high from reduced motion, data saver, device memory, CPU cores, and pointer type. A Governor averages 90 frames and steps down after two slow windows (over 22 ms a frame).",
        "Each film is a Remotion composition in 16:9, 1:1, and 9:16. A source-to-output frame map retimes the animation onto measured downbeats without reordering any interaction.",
        "node:test covers pricing arithmetic, kit packaging, the music timing map, the brief builder, and both motion kits.",
      ],
      tradeoffs: [
        "The painted world is the studio's signature but costs texture weight, so the static tier, the simple view, and the pause button keep it optional.",
        "The films use fictional products so they can be shown publicly; they demonstrate craft, not client results.",
      ],
    },
  },
  {
    id: 14,
    title: "Vani",
    shortDescription:
      "Clearleaf's offline-first Sanskrit learning Android app (Hindi and English tracks, 506 lessons, IndicF5 studio voices). First production release 1.5.0 is currently under Google Play review.",
    longDescription:
      "Vani is Clearleaf's offline-first Android app for learning Sanskrit from Hindi or English, built with a zero-framework WebView frontend and a native Java Android shell (com.clearleaf.vani). It ships a 9-chapter curriculum, four AI4Bharat IndicF5 character voices cached locally from Cloudflare R2 with phone TTS fallback, 3D Clay and Material Expressive themes, a 4-tier home-screen widget, and optional Supabase sync. First production release 1.5.0 is currently under Google Play review (not yet publicly listed); next-update visuals shown in the case study are clearly labeled as locally tested.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460970/portfolio/projects/vani/overview.webp",
    technologies: [
      "Android",
      "Java",
      "JavaScript",
      "HTML/CSS",
      "Supabase",
      "Cloudflare R2",
      "Google Play Billing",
    ],
    features: [
      "9-chapter Sanskrit curriculum: 64 units, 506 bite-sized lessons, 835 words, 947 sentences, 503 grammar items, and 58 interactive stories",
      "Seamless switching between Hindi-to-Sanskrit and English-to-Sanskrit tracks with IAST transliteration",
      "Four IndicF5 studio character voices (Shuka, Ram, Sita, Acharya) with 150 MB offline LRU cache and phone TTS fallback",
      "3D Clay and Material Expressive visual systems across Light, Dark, and AMOLED themes plus a 4-tier Android home-screen widget",
      "Sandhi-aware answer matching, weak-word practice, searchable dictionary, streaks with freeze slots, and local daily reminders",
      "Optional Supabase Auth and progress sync, Play Integrity checks, and fail-closed verification for supporter entitlements",
    ],
    sourceNote: "Private Clearleaf repository · 1.5.0 under Google Play review",
    category: "Android App",
    year: 2026,
    showcaseVariant: "vani",
    facts: [
      { value: "506", label: "structured Sanskrit lessons" },
      { value: "4", label: "offline-cached IndicF5 voices" },
      { value: "58", label: "interactive Sanskrit stories" },
      { value: "10", label: "automated verification suites" },
    ],
    youtubeVideos: [
      {
        id: "ZLSmRtYZvCY",
        title: "Vani: Learn Sanskrit — Official Promo",
        language: "English",
        duration: "0:41",
        channel: "Clearleaf Apps",
        caption:
          "Official English promo covering the English and Hindi tracks, offline lessons, themes, and IndicF5 voices.",
      },
      {
        id: "OLAjrRgLqIc",
        title: "Vani: Learn Sanskrit — Official Hindi Promo",
        language: "Hindi",
        duration: "0:44",
        channel: "Clearleaf Apps",
        caption:
          "Official Hindi promo introducing Devanagari Sanskrit lessons, character voices, and offline practice.",
      },
    ],
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460966/portfolio/projects/vani/01-learn-path-1-5.webp",
        alt: "Vani 1.5.0 Material Expressive learn path screen",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460966/portfolio/projects/vani/02-active-lesson-1-5.webp",
        alt: "Vani 1.5.0 active Sanskrit lesson quiz screen",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460966/portfolio/projects/vani/03-clay-theme-1-5.webp",
        alt: "Vani 1.5.0 3D Clay light theme learn path",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460966/portfolio/projects/vani/04-practice-dark-1-5.webp",
        alt: "Vani 1.5.0 dark practice and dictionary hub",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460968/portfolio/projects/vani/05-quests-badges-1-5.webp",
        alt: "Vani 1.5.0 daily quests and tiered badges",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460968/portfolio/projects/vani/06-leaderboard-1-5.webp",
        alt: "Vani 1.5.0 weekly and monthly leaderboard in isolated test state",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460967/portfolio/projects/vani/07-hindi-course-1-5.webp",
        alt: "Vani 1.5.0 Hindi-to-Sanskrit dark 3D Clay track",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460968/portfolio/projects/vani/08-customize-1-5.webp",
        alt: "Vani 1.5.0 theme customization and IndicF5 voice settings",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460969/portfolio/projects/vani/09-theme-selector-1-5.webp",
        alt: "Vani 1.5.0 onboarding theme and visual style picker",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460969/portfolio/projects/vani/10-next-update-preview-1-6.webp",
        alt: "Vani next update 1.6 locally tested Shuka welcome and practice preview",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460969/portfolio/projects/vani/11-character-cast-1-6.webp",
        alt: "Vani next update 1.6 locally tested character expression cast for Shuka, Ram, Sita, and Acharya",
      },
    ],
    caseStudy: {
      problem:
        "Sanskrit learning apps rarely work reliably offline, often force a single instruction language, or depend on robotic TTS that mispronounces Sanskrit words and compounds.",
      solution:
        "Vani combines a zero-framework WebView UI with native Java bridges for offline voice caching, widgets, reminders, and Google Play services — delivering a structured 9-chapter course in both Hindi and English that works offline first.",
      architecture: [
        "Native Java Android shell (MainActivity, VoiceCache, VaniWidgetProvider, ReminderScheduler, AuthBridge, BillingBridge) built directly with Gradle.",
        "Zero-framework WebView curriculum engine (app.js, engine.js, progress.js, rom.js, ch1-ch9.js) for fast cold start and full offline operation.",
        "Cloudflare R2 hosts AI4Bharat IndicF5 Opus character clips; VoiceCache manages a 150 MB LRU disk cache with seamless device TTS fallback.",
        "Supabase Auth, PostgreSQL migrations, and Edge Functions handle optional cross-device sync and fail-closed Play donation verification; 10 Node verification scripts validate content, sandhi matching, browser behavior, security, and PWA/offline paths.",
      ],
      tradeoffs: [
        "A zero-framework WebView plus native Java bridges keeps APK size and startup tight, at the cost of maintaining custom JS-to-Java bridge contracts and regression suites.",
        "First production release 1.5.0 is currently under Google Play review while next-update UI refinements (1.6) are tested locally, so portfolio media explicitly separates submitted 1.5.0 builds from locally tested previews.",
      ],
    },
  },
  {
    id: 11,
    title: "Mirror Wallpapers",
    shortDescription:
      "End-to-end paired wallpaper platform for Clearleaf: Expo Android/mobile app, Next.js curation console, and FastAPI Gemini generation pipeline with credit and cost controls.",
    longDescription:
      "Mirror Wallpapers is an end-to-end wallpaper platform for discovering coordinated lock and home screen pairs, browsing standalone designs, previewing wallpapers in context, and accessing credit-based AI creation. Its Next.js admin console manages generation, catalog approval, style presets, subscription settings, and cost and reliability analytics across the same Supabase-backed product, prepared for Google Play closed testing under Clearleaf.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828909/portfolio/projects/mirror-wallpapers/mirror-admin-pairs.png",
    technologies: [
      "React Native",
      "Expo",
      "TypeScript",
      "Next.js",
      "FastAPI",
      "Supabase",
      "Gemini API",
      "Cloudinary",
      "Razorpay",
      "Tailwind CSS",
    ],
    features: [
      "Curated lock and home wallpaper pairs alongside a standalone wallpaper catalog",
      "Full-screen lock and home previews with native Android wallpaper application",
      "Search, filters, favorites, generation history, and cross-device account sync",
      "Credit-based AI generation with style presets, quality tiers, and resolution controls",
      "Subscription tiers and one-time credit packs with server-verified Razorpay payments",
      "Admin workflows for generation, approval, catalog management, and remote configuration",
      "Operational analytics for generation success, failure rates, spend, and cost guardrails",
    ],
    sourceNote: "Private repository · prepared for Play closed testing",
    category: "Full Stack",
    year: 2026,
    facts: [
      { value: "3", label: "apps: mobile, admin, AI service" },
      { value: "38", label: "Python tests" },
      { value: "18", label: "SQL migrations" },
    ],
    showcaseVariant: "mirror",
    showcaseFrames: [
      {
        label: "Discovery",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828972/portfolio/projects/mirror-wallpapers/mirror-mobile-explore.png",
        alt: "Mirror mobile discovery screen with featured wallpaper pairs",
      },
      {
        label: "Lock screen",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828978/portfolio/projects/mirror-wallpapers/mirror-mobile-pair-lock.png",
        alt: "Red Crescent Ronin wallpaper shown as a full-screen lock screen preview",
      },
      {
        label: "Home screen",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828983/portfolio/projects/mirror-wallpapers/mirror-mobile-pair-home.png",
        alt: "Matching Red Crescent Ronin home screen wallpaper preview",
      },
    ],
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828909/portfolio/projects/mirror-wallpapers/mirror-admin-pairs.png",
        alt: "Mirror admin catalog showing approved lock and home wallpaper pairs",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828972/portfolio/projects/mirror-wallpapers/mirror-mobile-explore.png",
        alt: "Mirror mobile discovery screen with featured wallpaper pairs",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828978/portfolio/projects/mirror-wallpapers/mirror-mobile-pair-lock.png",
        alt: "Red Crescent Ronin wallpaper shown as a full-screen lock screen preview",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828983/portfolio/projects/mirror-wallpapers/mirror-mobile-pair-home.png",
        alt: "Matching Red Crescent Ronin home screen wallpaper preview",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828987/portfolio/projects/mirror-wallpapers/mirror-mobile-singles.png",
        alt: "Mirror mobile catalog of standalone wallpapers",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828989/portfolio/projects/mirror-wallpapers/mirror-mobile-upgrade.png",
        alt: "Mirror Pro subscription tiers and AI generation benefits",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828991/portfolio/projects/mirror-wallpapers/mirror-admin-generate.png",
        alt: "Mirror admin AI generation workspace for wallpaper pairs and singles",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828993/portfolio/projects/mirror-wallpapers/mirror-admin-styles.png",
        alt: "Mirror admin style preset management grid",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828997/portfolio/projects/mirror-wallpapers/mirror-admin-singles.png",
        alt: "Mirror admin catalog for approving and managing standalone wallpapers",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1782828999/portfolio/projects/mirror-wallpapers/mirror-admin-analytics.png",
        alt: "Mirror admin analytics for generation reliability, spend, and cost risk",
      },
    ],
    caseStudy: {
      problem:
        "Most wallpaper apps treat lock and home screens as unrelated downloads, while AI generation, catalog curation, subscriptions, and operational visibility live in disconnected tools.",
      solution:
        "Mirror combines coordinated wallpaper pairs and standalone designs in one mobile experience, backed by an admin console that manages generation, approval, styles, pricing, and reliability from the same product data.",
      architecture: [
        "Expo and React Native deliver the mobile catalog, previews, account flows, purchases, and Android wallpaper integration.",
        "A Next.js admin console uses authenticated server routes for catalog curation, remote settings, payment operations, and analytics.",
        "FastAPI orchestrates Gemini image generation, deduplication, storage, and generation logging.",
        "Supabase provides authentication, 18 SQL migrations with hardened RLS/atomic credit functions, and product data; Cloudinary serves approved media.",
      ],
      tradeoffs: [
        "Native wallpaper application and payment SDKs provide a better Android experience but cannot be fully represented by the Expo web build.",
        "AI generation quality and cost require explicit model tiers, credit controls, deduplication, and operational monitoring.",
        "Supporting Cloudinary, R2, and legacy Supabase Storage improves deployment flexibility but adds configuration and deletion-path complexity.",
      ],
    },
  },
  {
    id: 9,
    title: "BidStrike",
    shortDescription:
      "Timed auction platform rebuilt around the Gavel Floor interface with MongoDB replica-set ACID transactions, private proxy ceilings, anti-sniping extensions, and crash-resilient Stripe test-mode settlement.",
    longDescription:
      "BidStrike is a full-stack timed auction marketplace built with Next.js 16 App Router, TypeScript, MongoDB (Mongoose 9), Socket.io, Zod, and Stripe (test/sandbox mode). Integrity-critical writes — bidding, proxy auto-bid defense, Buy Now, auction settlement, and checkout — execute inside MongoDB multi-document ACID replica-set transactions and fail closed (HTTP 503) if transactional support is unavailable. The Gavel Floor interface pairs Regatta Navy, Signal Hammer Orange, and Verified Teal with live countdowns and an automatic 5-second live polling fallback when no external Socket.io host is configured. Case-study screenshots were captured from the merged production build running on isolated demo fixtures; live Stripe payments and a hosted WebSocket server are not enabled on the public preview.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871413/portfolio/projects/bid-strike/home-light-07cf304a.webp",
    technologies: ["Next.js", "TypeScript", "MongoDB", "Socket.io", "Stripe", "Tailwind CSS"],
    features: [
      "Gavel Floor light and dark themes (Regatta Navy, Signal Hammer Orange, Verified Teal) with live floor ticker, closing-next queue, and signed-in bidding cockpit",
      "MongoDB replica-set ACID transactions for atomic bid locking, Buy Now, auction settlement, and fail-closed HTTP 503 guards",
      "Private server-side proxy auto-bidding with minimum-increment defense and stripped ceiling/IP fields on public bid history",
      "Anti-sniping +2-minute auto-extend window when bids land inside the final 120 seconds",
      "Crash-resilient Stripe test/sandbox checkout with recoverable settlement leases and generation-keyed idempotency",
      "HMAC-signed Socket.io server broadcasts with automatic 5-second live polling fallback when no external WebSocket host is deployed",
    ],
    demoLink: "https://bid-strike.vercel.app/",
    githubLink: "https://github.com/MrUnknownji/bid-strike",
    category: "Web App",
    year: 2026,
    showcaseVariant: "bid",
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871413/portfolio/projects/bid-strike/home-light-07cf304a.webp",
        alt: "BidStrike Gavel Floor light homepage with live floor ticker, lead lot bid well, and closing-next queue (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871412/portfolio/projects/bid-strike/cockpit-light-4f374f50.webp",
        alt: "BidStrike signed-in lot detail and bidding cockpit in light mode with private proxy auto-bid ceiling and Buy Now controls (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871435/portfolio/projects/bid-strike/history-dark-6f3fa3f8.webp",
        alt: "BidStrike dark mode bidding cockpit and live bid ladder showing manual and proxy auto-bid rows with ceilings private (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871416/portfolio/projects/bid-strike/catalog-light-553f54f3.webp",
        alt: "BidStrike active auction floor catalog with status tabs, search, category filters, and live countdown cards (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871419/portfolio/projects/bid-strike/home-dark-46f32472.webp",
        alt: "BidStrike Gavel Floor dark homepage (Midnight Floor) with Strike Orange and Verified Teal indicators (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871431/portfolio/projects/bid-strike/dashboard-light-0c8a822e.webp",
        alt: "BidStrike signed-in bidder dashboard showing Leading and Outbid lot statuses, watchlist counts, and won-lot checkout entry (isolated demo fixtures)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798871432/portfolio/projects/bid-strike/mobile-light-dark-b1aef972.webp",
        alt: "BidStrike responsive mobile light live floor and dark signed-in bidding cockpit at 390px width (isolated demo fixtures)",
      },
    ],
    caseStudy: {
      problem:
        "In a timed auction, concurrent bids, proxy ceilings, last-second sniping, and interrupted checkouts quickly corrupt state if reads and writes interleave — and an auction interface loses trust if reserve status, minimum increments, or closing clocks are ambiguous.",
      solution:
        "I rebuilt BidStrike around a single MongoDB replica-set ACID write model and the Gavel Floor interface. Every bid, proxy counter-bid, Buy Now, settlement, and checkout executes inside multi-document transactions with snapshot reads and majority writes, while the UI surfaces reserve status, anti-sniping rules, and live bid history across desktop and mobile light/dark modes.",
      architecture: [
        "Next.js 16 App Router (47 routes built) serves SSR public catalog pages (/, /auctions, /auctions/[id], /faq) with canonical tags, JSON-LD, and X-Robots-Tag noindex on private/account/admin routes.",
        "lib/services/bidEngine.ts executes bids, private proxy defense, anti-sniping (+2m inside the final 120s), and Buy Now inside MongoDB multi-document ACID transactions, failing closed with HTTP 503 if replica-set transactions are unavailable.",
        "lib/services/auction-updater.ts settles closing lots transactionally (clearing winners when reserve is unmet), and lib/services/checkoutService.ts uses timed settlement leases and generation-keyed Stripe idempotency for crash recovery in test/sandbox mode.",
        "server/socket.ts accepts only HMAC-SHA256 signed server broadcasts; on serverless hosts like Vercel without a separate WebSocket process, hooks/useSocket.ts degrades cleanly to 5-second live polling.",
      ],
      tradeoffs: [
        "Requiring MongoDB replica-set ACID transactions (Atlas or MongoMemoryReplSet) eliminates partial writes, at the cost of failing closed (503) on standalone local MongoDB instances.",
        "Checkout runs in Stripe test/sandbox mode only (live Stripe keys are blocked unless ALLOW_LIVE_STRIPE=true) and no separate hosted Socket.io server is deployed on the Vercel preview, so real-money payments and hosted push WebSockets are not claimed or live-tested.",
        "Separate known navigation detail in BidStrike: the archive link currently displays the default active filter until clicking All Lots (tracked independently in BidStrike rather than hidden here).",
      ],
    },
    facts: [
      {
        value: "33",
        label: "automated tests (237 assertions)",
      },
      {
        value: "47",
        label: "App Router routes built",
      },
      {
        value: "237",
        label: "assertions across 10 test files",
      },
      {
        value: "10",
        label: "Mongoose models with ACID writes",
      },
    ],
  },
  {
    id: 10,
    title: "OmniMart",
    shortDescription:
      "Full-stack Next.js and MongoDB commerce platform connecting product discovery, account-gated cart/checkout, Gemini search/drafts, and catalog administration.",
    longDescription:
      "OmniMart is a full-stack store built with Next.js and MongoDB. It covers browsing, cart, checkout, shipping, and support, with an admin side for products, orders, and customers.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124896/OmniMart-Light-Web-Home.png",
    technologies: ["Next.js", "TypeScript", "MongoDB", "Gemini API", "Cloudinary", "Tailwind CSS"],
    features: [
      "Editorial storefront with category browsing and product detail pages",
      "Account-gated cart, checkout, shipping, and order history",
      "Gemini embeddings for product search, AI product drafts from a photo, and review summaries",
      "Admin screens for products, orders, and customers with Recharts analytics",
      "Cloudinary-hosted product media",
      "Responsive layouts with Radix UI primitives",
    ],
    demoLink: "https://omni-mart-orpin.vercel.app/",
    githubLink: "https://github.com/MrUnknownji/omni-mart",
    category: "Web App",
    year: 2026,
    showcaseFrames: [
      {
        label: "Home",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124896/OmniMart-Light-Web-Home.png",
        alt: "OmniMart Web Home (Light)",
      },
      {
        label: "Product",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124876/OmniMart-Dark-Web-Product2.png",
        alt: "OmniMart Product Detail View",
      },
      {
        label: "Cart",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124869/OmniMart-Dark-Web-Cart.png",
        alt: "OmniMart Shopping Cart (Dark)",
      },
      {
        label: "Checkout",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124871/OmniMart-Dark-Web-Checkout.png",
        alt: "OmniMart Web Checkout (Dark)",
      },
    ],
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124907/OmniMart-Dark-Mobile-Checkout.png",
        alt: "OmniMart Mobile Checkout (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124906/OmniMart-Dark-Mobile-Home.png",
        alt: "OmniMart Mobile Home (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124896/OmniMart-Light-Web-Home.png",
        alt: "OmniMart Web Home (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124884/OmniMart-Dark-Web-Admin-Customers.png",
        alt: "OmniMart Admin Customer Management",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124882/OmniMart-Dark-Web-Admin-Orders.png",
        alt: "OmniMart Admin Order Management",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124880/OmniMart-Dark-Web-Admin-Products.png",
        alt: "OmniMart Admin Product Management",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124878/OmniMart-Dark-Web-Admin-Dashboard.png",
        alt: "OmniMart Admin Dashboard",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124876/OmniMart-Dark-Web-Product2.png",
        alt: "OmniMart Product Detail View",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124875/OmniMart-Dark-Web-Product1.png",
        alt: "OmniMart Product Listing",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124871/OmniMart-Dark-Web-Checkout.png",
        alt: "OmniMart Web Checkout (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124869/OmniMart-Dark-Web-Cart.png",
        alt: "OmniMart Shopping Cart (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124867/OmniMart-Dark-Web-Support2.png",
        alt: "OmniMart Support Chat (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124866/OmniMart-Dark-Web-Support1.png",
        alt: "OmniMart Help Center (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124864/OmniMart-Dark-Web-Profile.png",
        alt: "OmniMart User Profile (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124862/OmniMart-Dark-Web-Home6.png",
        alt: "OmniMart Landing Page Section 6",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124860/OmniMart-Dark-Web-Home5.png",
        alt: "OmniMart Landing Page Section 5",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124859/OmniMart-Dark-Web-Home4.png",
        alt: "OmniMart Landing Page Section 4",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124856/OmniMart-Dark-Web-Home3.png",
        alt: "OmniMart Landing Page Section 3",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124851/OmniMart-Dark-Web-Home2.png",
        alt: "OmniMart Landing Page Section 2",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124848/OmniMart-Dark-Web-Home1.png",
        alt: "OmniMart Landing Page Section 1",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777124841/OmniMart-Dark-Web-SignUp.png",
        alt: "OmniMart Sign Up Page (Dark)",
      },
    ],
    caseStudy: {
      problem:
        "E-commerce demos often stop at a product grid and skip the parts that make a store work: accounts, checkout, support, and administration.",
      solution:
        "OmniMart carries a product from browsing into cart, checkout, and order history, and gives the store owner the admin screens to manage the catalog behind it.",
      architecture: [
        "Next.js App Router with TypeScript organizes 25 pages across storefront, account, and admin.",
        "MongoDB (Mongoose) models products, carts, orders, and customers.",
        "Cloudinary serves product media; Gemini generates embeddings, drafts product listings from a photo, and summarizes reviews.",
        "Radix UI primitives and Tailwind CSS keep dense admin screens accessible and consistent.",
      ],
      tradeoffs: [
        "Covering the whole store shows end-to-end thinking but leaves less depth for any single flow, such as real payments.",
        "Editorial visuals strengthen the brand, while admin screens stay deliberately utilitarian.",
      ],
    },
    facts: [
      {
        value: "25",
        label: "app pages",
      },
      {
        value: "3",
        label: "surfaces: store, account, admin",
      },
    ],
  },
  {
    id: 8,
    title: "YouTube Content OS",
    shortDescription:
      "AI creator workspace for scripting, storyboarding, titles, and thumbnail packaging, designed with graceful fallbacks when external services are unavailable.",
    longDescription:
      "YouTube Content OS is an AI workspace for planning, scripting, and packaging YouTube videos. Every external service has a fallback, so the workflow stays usable when an AI provider, the database, or image storage is unavailable.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123509/Content-OS-Web-Light-Home.png",
    technologies: ["React", "Vite", "TypeScript", "Express", "MongoDB", "Gemini API", "OpenAI API"],
    features: [
      "Topic suggestions from uploaded dashboard screenshots, CSV files, or manual metrics",
      "Script studio for facecam and faceless videos",
      "Scene-by-scene storyboard with image prompts",
      "Titles, SEO descriptions, and thumbnail concepts",
      "Choice of Gemini or OpenAI models from one central catalog",
      "Fallbacks for AI, database, and image storage",
    ],
    demoLink: "https://youtube-content-os-one.vercel.app/",
    githubLink: "https://github.com/MrUnknownji/youtube-content-os",
    category: "Web App",
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123605/Content-OS-Mobile-Dark-Sidebar.png",
        alt: "Youtube Content OS Mobile Sidebar (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123603/Content-OS-Mobile-ImageGen.png",
        alt: "Youtube Content OS Mobile Image Generation",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123601/Content-OS-Mobile-Dark-Settings.png",
        alt: "Youtube Content OS Mobile Settings (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123600/Content-OS-Web-Dark-Pinned.png",
        alt: "Youtube Content OS Web Pinned Projects (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123597/Content-OS-Web-Dark-ImageGen.png",
        alt: "Youtube Content OS Web Image Generation (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123595/Content-OS-Web-Dark-Profile.png",
        alt: "Youtube Content OS Web User Profile (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123592/Content-OS-Web-Light-ImageGen.png",
        alt: "Youtube Content OS Web Image Generation (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123590/Content-OS-Web-Light-Export.png",
        alt: "Youtube Content OS Web Export Section (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123588/Content-OS-Web-Light-Shorts.png",
        alt: "Youtube Content OS Web Shorts Generator (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123586/Content-OS-Web-Light-Meta-Thumbnail.png",
        alt: "Youtube Content OS Web Thumbnail Meta",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123583/Content-OS-Web-Light-Meta-Title.png",
        alt: "Youtube Content OS Web Title Meta",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123581/Content-OS-Web-Light-Visuals.png",
        alt: "Youtube Content OS Web Visuals Management",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123578/Content-OS-Web-Light-Scripts.png",
        alt: "Youtube Content OS Web Script Editor",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777123509/Content-OS-Web-Light-Home.png",
        alt: "Youtube Content OS Web Home (Light)",
      },
    ],
    caseStudy: {
      problem:
        "YouTube creators move between scripts, hooks, metadata, and thumbnails in disconnected tools, and an AI outage can stop the whole workflow.",
      solution:
        "Content OS keeps each step of a video in one workspace and degrades gracefully: AI falls back to templates, MongoDB to local storage with export, and Cloudinary to in-browser images.",
      architecture: [
        "A React and Vite single-page app holds the creator workflow, with an Express API deployed as a Vercel function.",
        "A central model catalog maps each model to its provider and migrates saved, deprecated model IDs automatically.",
        "MongoDB stores projects and Cloudinary stores generated images when they are configured.",
      ],
      tradeoffs: [
        "Fallbacks keep the tool usable offline-first, but every feature has two code paths to test.",
        "AI output speeds up drafting but is always presented for review, never published automatically.",
      ],
    },
    facts: [
      {
        value: "2",
        label: "AI providers behind one interface",
      },
      {
        value: "4",
        label: "services with graceful fallbacks",
      },
      { value: "100", label: "Lighthouse accessibility, live demo" },
    ],
  },
  {
    id: 7,
    title: "AuraEdit",
    shortDescription:
      "Client-side image utility that resizes, converts, and batch-exports images entirely in the browser via Canvas API with zero server uploads.",
    longDescription:
      "Aura Edit is a high-performance image editing tool that runs entirely in your browser. It allows users to perform complex modifications, apply filters, and process images in batches without ever uploading files to a server, ensuring maximum privacy and speed.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116565/AuraEdit-ImageUpload-Web-Light.png",
    technologies: ["Next.js", "TypeScript", "Canvas API", "JSZip", "Framer Motion"],
    features: [
      "Resize, convert, filter, rotate, and flip JPG, PNG, WebP, GIF, and BMP",
      "Batch processing with bounded concurrency and ZIP export",
      "EXIF-aware orientation",
      "No server uploads: files never leave the device",
      "Light and dark themes",
    ],
    demoLink: "https://image-modifier-jet.vercel.app/",
    githubLink: "https://github.com/MrUnknownji/image-modifier",
    category: "Web App",
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116715/AuraEdit-HomePage-Bottom-Mobile-Dark.png",
        alt: "Aura Edit Mobile Home Page (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116714/AuraEdit-ImageSettings-Mobile-Dark-2.png",
        alt: "Aura Edit Mobile Image Settings (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116711/AuraEdit-ImagePreview-Mobile-Dark.png",
        alt: "Aura Edit Mobile Image Preview (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116710/AuraEdit-ImageUpload-Mobile-Dark.png",
        alt: "Aura Edit Mobile Image Upload (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116709/AuraEdit-ImageSettings-Mobile-Light.png",
        alt: "Aura Edit Mobile Image Settings (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116687/AuraEdit-ImageUpload-Mobile-Light.png",
        alt: "Aura Edit Mobile Image Upload (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116686/AuraEdit-ImageUpload-Mobile-Light-2.png",
        alt: "Aura Edit Mobile Upload Screen",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116664/AuraEdit-ImageSettings-Web-Light-2.png",
        alt: "Aura Edit Web Settings (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116647/AuraEdit-ImageSettings-Web-Dark.png",
        alt: "Aura Edit Web Settings (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116645/AuraEdit-ImageSettings-Web-Dark-2.png",
        alt: "Aura Edit Web Editor View (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116612/AuraEdit-BatchImage-Web-Dark.png",
        alt: "Aura Edit Batch Image Processing (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116609/AuraEdit-ImageUpload-Web-Dark.png",
        alt: "Aura Edit Web Image Upload (Dark)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116571/AuraEdit-ImageSettings-Web-Light-2.png",
        alt: "Aura Edit Web Image Settings",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116568/AuraEdit-ImageSettings-Web-Light.png",
        alt: "Aura Edit Web Image Editor (Light)",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1777116565/AuraEdit-ImageUpload-Web-Light.png",
        alt: "Aura Edit Web Image Upload (Light)",
      },
    ],
    caseStudy: {
      problem:
        "Most browser image tools upload user files before editing, which adds latency and creates unnecessary privacy concerns.",
      solution:
        "AuraEdit keeps the editing pipeline inside the browser so users can resize, adjust, batch-process, and export images without server uploads.",
      architecture: [
        "Next.js and TypeScript provide the app shell, routing, and strong UI contracts.",
        "Canvas APIs run the image transformation pipeline locally in the browser.",
        "Batch operations reuse one processing path so single-image and multi-image exports stay consistent.",
      ],
      tradeoffs: [
        "Local processing protects privacy but depends on the user's device memory and CPU.",
        "Canvas-based transforms are portable, while very advanced editing features would need heavier rendering infrastructure.",
      ],
    },
    facts: [
      {
        value: "0",
        label: "server uploads",
      },
      {
        value: "5",
        label: "image formats",
      },
      {
        value: "40",
        label: "unit tests",
      },
      { value: "96", label: "Lighthouse accessibility, live demo" },
    ],
  },
  {
    id: 12,
    title: "This portfolio",
    shortDescription:
      "Statically generated Next.js portfolio engineered around repository-verified claims, instanced self-hosted fonts, WCAG accessibility, and automated CI performance budgets.",
    longDescription:
      "This site is built with the same discipline as the products it shows: every claim is checked against a repository, the first screen is measured on a throttled phone, and every pull request runs formatting, types, unit and browser tests, accessibility checks, and Lighthouse budgets.",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460975/portfolio/projects/personal-portfolio/home.webp",
    technologies: ["Next.js", "React", "TypeScript", "Playwright", "Vitest", "Lighthouse CI"],
    features: [
      "One typed source for experience, skills, and projects, shared by the site, the résumé PDF, and machine-readable exports",
      "Repository-counted facts on every case study",
      "Instanced self-hosted fonts (<60 kB initial transfer) with metric-matched fallbacks and automated CLS verification",
      "Lighthouse, Playwright, and axe checks on every pull request",
    ],
    githubLink: "https://github.com/MrUnknownji/personal-portfolio",
    category: "Engineering",
    year: 2026,
    facts: [
      { value: "97", label: "mobile Lighthouse score in CI" },
      { value: "65", label: "unit tests" },
      { value: "61", label: "browser E2E tests" },
    ],
    gallery: [
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460975/portfolio/projects/personal-portfolio/home.webp",
        alt: "Portfolio home page hero",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460972/portfolio/projects/personal-portfolio/filmstrip-before.webp",
        alt: "Filmstrip before: the loading screen covers the hero",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460971/portfolio/projects/personal-portfolio/filmstrip-after.webp",
        alt: "Filmstrip after: the hero paints first",
      },
      {
        type: "image",
        src: "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460973/portfolio/projects/personal-portfolio/lab-race.webp",
        alt: "Lab simulation of two bids and a lost reply",
      },
    ],
    caseStudy: {
      problem:
        "A portfolio is judged in seconds, usually on a phone. Mine had grown layers of unused code, stacks that did not match the real repositories, and a first screen that waited behind a loading animation.",
      solution:
        "I checked every claim against its repository, moved career facts into one typed source, instanced the self-hosted fonts, and fixed the load path after a Lighthouse filmstrip showed the real cause of the slow first paint.",
      architecture: [
        "Statically generated Next.js routes; client components receive small project summaries as props instead of importing the full data module.",
        "Styles are split into one core stylesheet plus lazy-loaded feature chunks for interactive studies and optional tweaks.",
        "The lab simulation is a pure, deterministic module with its own unit tests; the view only animates its output.",
        "CI runs Prettier, ESLint, TypeScript, Vitest, a production build, Playwright with axe on desktop and mobile, and Lighthouse budgets.",
      ],
      tradeoffs: [
        "Removing the route loading screen made first visits faster, at the cost of a branded transition between pages.",
        "Repository counts are verifiable but modest; they show how the work is built rather than inflating metrics.",
      ],
    },
  },
];

export function getProject(id: number | string) {
  return selectedProjects.find((project) => project.id === Number(id));
}

/** Small, serializable project fields for client components. */
export function toProjectSummary(project: Pick<Project, keyof ProjectSummary>): ProjectSummary {
  const {
    id,
    title,
    shortDescription,
    image,
    imagePosition,
    technologies,
    category,
    year,
    demoLink,
    githubLink,
    sourceNote,
  } = project;
  return {
    id,
    title,
    shortDescription,
    image,
    ...(imagePosition ? { imagePosition } : {}),
    technologies,
    category,
    year,
    demoLink,
    githubLink,
    sourceNote,
  };
}
