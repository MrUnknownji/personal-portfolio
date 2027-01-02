// Editorial case-study content is kept separate from the project index so the
// overview can stay short while the project pages show the actual decisions.
export type ProjectStory = {
  caseStudyTitle: string;
  contribution: string;
  scope: string;
  constraint: string;
  decision: string;
  evidence: string[];
  takeaway: string;
  gallery: { match: string; caption: string }[];
  /** A path through the system, step by step (used where the code is private). */
  pipeline?: { title: string; detail: string }[];
  /** Two-line heading for the pipeline; defaults to "One request, / start to finish". */
  pipelineHeading?: [string, string];
  /** Where to look in the public repository, with what each file is responsible for. */
  sourceMap?: { path: string; role: string }[];
};

export const projectStories: Partial<Record<number, ProjectStory>> = {
  13: {
    caseStudyTitle: "FrameRelay Studio · Astro, WebGL & motion",
    contribution:
      "Website and motion-pipeline developer/operator for founder Sunil Kumar (front end, back end, Remotion pipeline, tests)",
    scope: "Studio website, film pipeline, free component, pricing, and intake",
    constraint:
      "The site has to show off motion on a fast laptop without punishing a budget phone, a slow connection, or a visitor who prefers less motion.",
    decision:
      "Quality is decided twice: once at start from device signals, and again while the page runs, from measured frame times. Every tier shows the same content; only the scene behind it changes.",
    evidence: [
      "The live site (framerelaystudio.com): open it on a laptop and on a phone, or add ?static=1 or visit /simple/, to inspect the quality tiers.",
      "The 26-second website showcase and 25-second Remotion studio reel on this page load on click straight from CDN without blocking initial arrival.",
      "27 automated tests cover pricing, packaging, music timing, and the two motion kits.",
    ],
    takeaway: "Motion earns its place only when it can step aside.",
    pipelineHeading: ["One film,", "brief to delivery"],
    gallery: [
      { match: "butterfly-wing", caption: "Opening / painted WebGL2 butterfly-wing hero" },
      {
        match: "static painted meadow",
        caption: "Static tier / painted meadow fallback (?static=1)",
      },
      { match: "What we make", caption: "Services / films, walkthroughs, explainers & pages" },
      {
        match: "concept studies grid",
        caption: "Selected work / fictional product concept studies",
      },
      { match: "transparent pricing", caption: "Pricing / Films, Websites, and bundle toggles" },
      { match: "Motion Kits", caption: "Motion Kits / typed React + Remotion storefront (/shop/)" },
      {
        match: "Simple view fallback",
        caption: "Simple view / high-contrast editorial fallback (/simple/)",
      },
      { match: "Halden", caption: "Concept film / Halden one-tap approval" },
    ],
    pipeline: [
      { title: "Brief", detail: "A fixed scope and price, agreed before any work starts." },
      { title: "Storyboard", detail: "Frames approved by the client before animation." },
      {
        title: "Compositions",
        detail: "Each scene is a React component in Remotion, with shared timing and tokens.",
      },
      {
        title: "Score",
        detail: "A frame map moves key actions onto measured downbeats of the music.",
      },
      { title: "Render", detail: "16:9, 1:1, and 9:16 from the same source." },
      {
        title: "QA",
        detail: "Scripted checks for decoding, loudness, clipping, and fades before delivery.",
      },
    ],
  },
  14: {
    caseStudyTitle: "Vani · Offline Sanskrit learning on Android",
    contribution:
      "End-to-end Android and curriculum engineering for Clearleaf (Java shell, offline engine, voice cache, sync, and test suites)",
    scope:
      "9-chapter Hindi/English Sanskrit course, IndicF5 offline audio, themes, widgets, and Play release 1.5.0 (under review)",
    constraint:
      "Learners need authentic Sanskrit pronunciation and responsive lessons offline on budget Android phones, without shipping a bloated runtime or leaking personal data.",
    decision:
      "Pair a zero-framework WebView curriculum engine with focused native Java bridges for a 150 MB LRU Opus voice cache, local reminders, 4-tier Material You widgets, and fail-closed Play/Supabase verification.",
    evidence: [
      "Nine distinct 1.5.0 release screenshots (submitted and currently under Google Play review) show English and Hindi paths, active quizzes, 3D Clay and Dark themes, quests, leaderboard, and IndicF5 voice controls.",
      "Two separate next-update 1.6 previews (clearly labeled as locally tested, not yet in 1.5.0) show updated Shuka welcome/practice screens and the 4-character expression cast.",
      "Both official Clearleaf Apps YouTube promos (English 0:41 and Hindi 0:44) load on click via privacy-friendly youtube-nocookie.com embeds.",
      "10 automated verification scripts check curriculum integrity, sandhi matching, browser behavior, security, and offline reliability.",
    ],
    takeaway:
      "Offline reliability and truthful release discipline matter as much as curriculum depth on mobile.",
    pipelineHeading: ["One lesson,", "offline to cloud"],
    gallery: [
      {
        match: "Material Expressive learn path",
        caption: "1.5.0 (under Play review) / Material Expressive learn path",
      },
      {
        match: "active Sanskrit lesson quiz",
        caption: "1.5.0 (under Play review) / active Sanskrit lesson quiz",
      },
      {
        match: "3D Clay light theme",
        caption: "1.5.0 (under Play review) / 3D Clay light theme",
      },
      {
        match: "dark practice and dictionary",
        caption: "1.5.0 (under Play review) / dark practice hub & dictionary",
      },
      {
        match: "daily quests and tiered badges",
        caption: "1.5.0 (under Play review) / daily quests & tiered badges",
      },
      {
        match: "leaderboard in isolated test state",
        caption: "1.5.0 (under Play review) / weekly leaderboard (isolated test state)",
      },
      {
        match: "Hindi-to-Sanskrit dark 3D Clay",
        caption: "1.5.0 (under Play review) / Hindi-to-Sanskrit dark 3D Clay track",
      },
      {
        match: "theme customization and IndicF5",
        caption: "1.5.0 (under Play review) / theme & IndicF5 character voice settings",
      },
      {
        match: "onboarding theme and visual style",
        caption: "1.5.0 (under Play review) / onboarding theme & style picker",
      },
      {
        match: "locally tested Shuka welcome",
        caption: "Next update 1.6 (locally tested) / updated Shuka welcome & practice",
      },
      {
        match: "character expression cast",
        caption: "Next update 1.6 (locally tested) / Shuka, Ram, Sita & Acharya cast",
      },
    ],
    pipeline: [
      {
        title: "Course bundle",
        detail:
          "9 chapters and 506 lessons load locally from packaged assets with zero network wait.",
      },
      {
        title: "Sandhi matcher",
        detail:
          "engine.js validates answers across Hindi/English prompts and IAST/Devanagari forms.",
      },
      {
        title: "Voice cache",
        detail:
          "VoiceCache.java serves cached IndicF5 Opus clips from R2 or falls back to phone TTS.",
      },
      {
        title: "Local state",
        detail:
          "Progress, weak words, and streak freezes persist locally first so offline sessions never block.",
      },
      {
        title: "Optional sync",
        detail:
          "Signed-in learners sync XP and progress through Supabase with conflict-safe convergence.",
      },
      {
        title: "Release checks",
        detail:
          "10 automated verification suites gate content, security, and browser behavior before AAB builds.",
      },
    ],
  },
  11: {
    caseStudyTitle: "Mirror Wallpapers · Android & Gemini AI",
    contribution: "Mobile product, generation flow, and admin console",
    scope: "Wallpaper pairs, AI creation, catalog approval, and cost controls",
    constraint:
      "Lock and home screens need to work as a pair, while generated images need review and cost limits before entering a shared catalog.",
    decision:
      "Mirror treats paired screens as one catalog item. The mobile app previews both contexts; the admin side separates generation from approval and exposes reliability and spending signals.",
    evidence: [
      "The lock and home previews show one coordinated wallpaper pair.",
      "The admin catalog shows the approval surface behind the mobile discovery experience.",
      "Generation and analytics screens show where curation and operating costs are managed.",
    ],
    takeaway:
      "The visible mobile experience depends on an equally considered publishing workflow behind it.",
    pipeline: [
      {
        title: "Prompt check",
        detail: "The FastAPI service rejects unsafe prompts before any cost is incurred.",
      },
      {
        title: "Duplicate check",
        detail:
          "An exact normalised-prompt match, then a vector-similarity search against existing wallpapers.",
      },
      {
        title: "Reserve credits",
        detail:
          "A Supabase SQL function reserves the user's credits atomically, so two requests cannot spend the same balance.",
      },
      {
        title: "Generate",
        detail:
          "Gemini renders the lock screen, and the matching home screen for a pair, while a cost tracker records spend.",
      },
      {
        title: "Store",
        detail:
          "Lock, home, and thumbnail images upload in parallel; any failure refunds the reservation.",
      },
      {
        title: "Review",
        detail:
          "The result is saved as pending, the credits are finalised, and an admin approves it into the mobile catalog.",
      },
    ],
    gallery: [
      { match: "lock screen preview", caption: "Pair / lock screen" },
      { match: "home screen wallpaper preview", caption: "Pair / matching home screen" },
      { match: "mobile discovery", caption: "Discovery / finding a paired design" },
      { match: "AI generation workspace", caption: "Creation / admin generation workflow" },
      { match: "generation reliability", caption: "Operations / reliability and cost" },
    ],
  },
  9: {
    caseStudyTitle: "BidStrike · ACID timed auctions & Gavel Floor UI",
    contribution:
      "Full-stack auction architecture, ACID bidding and settlement engine, Gavel Floor UI redesign, and automated unit and replica-set integration tests",
    scope:
      "Timed auction floor, server-authoritative proxy bidding, anti-sniping, crash-resilient Stripe test-mode checkout, and 33 automated tests",
    constraint:
      "Concurrent bids, hidden proxy ceilings, last-second snipes, and mid-checkout crashes cannot leave split winners or duplicate settlements — and live floor updates still need to degrade cleanly when no external WebSocket host is attached.",
    decision:
      "Enforce one MongoDB replica-set ACID transaction path across integrity-critical bidding, settlement, and checkout writes (failing closed with HTTP 503 otherwise), pair it with a high-contrast Gavel Floor UI (Regatta Navy, Signal Hammer Orange, Verified Teal), and fall back automatically to 5-second live polling when no Socket.io server is configured.",
    evidence: [
      "33 passing tests (237 assertions across 10 test files), including in-memory MongoDB replica-set integration tests, verify integrity-critical transaction paths for concurrent bidding, proxy ceiling defense, anti-sniping, auction closure, and checkout crash recovery.",
      "All 7 Gavel Floor screenshots (desktop and mobile, light and dark) were captured in Chrome from the merged build (f8501d8) running on isolated demo fixtures — zero synthetic production inventory or private accounts.",
      "The public demo (bid-strike.vercel.app) showcases the merged Gavel Floor build; production Stripe charges and hosted WebSockets were not verified, and no real payments, revenue, or live usage figures are claimed.",
    ],
    takeaway:
      "Auction trust is enforced in database transactions first, then made legible on the bidding floor.",
    sourceMap: [
      {
        path: "lib/services/bidEngine.ts",
        role: "ACID replica-set bidding engine: conditional price locks, private proxy auto-bid defense, anti-sniping (+2m), and Buy Now.",
      },
      {
        path: "lib/services/checkoutService.ts",
        role: "Crash-resilient Stripe test/sandbox checkout with timed settlement leases, generation idempotency keys, and server-side verification.",
      },
      {
        path: "lib/services/auction-updater.ts",
        role: "Transactional auction activation and closure that re-verifies reserve, endTime, and winner at commit time.",
      },
      {
        path: "server/socket.ts",
        role: "Authenticated Socket.io broadcaster accepting only HMAC-SHA256 signed server bid events.",
      },
      {
        path: "tests/integration/atomicity.test.ts",
        role: "Replica-set integration suite verifying concurrent bids, proxy ceilings, settlement races, and checkout crash recovery.",
      },
    ],
    gallery: [
      {
        match: "signed-in lot detail and bidding cockpit in light mode",
        caption: "Bidding cockpit (demo fixture) / signed-in proxy auto-bid ceiling & Buy Now",
      },
      {
        match: "live bid ladder showing manual and proxy auto-bid rows",
        caption:
          "Bid ladder & dark cockpit (demo fixture) / manual & proxy rows with ceilings private",
      },
      {
        match: "active auction floor catalog with status tabs",
        caption: "Auction catalog (demo fixture) / live countdowns, status tabs & category filters",
      },
      {
        match: "Midnight Floor",
        caption: "Midnight Floor (demo fixture) / dark Gavel Floor homepage & closing queue",
      },
      {
        match: "signed-in bidder dashboard",
        caption: "Bidder dashboard (demo fixture) / Leading, Outbid & won-lot checkout entry",
      },
      {
        match: "responsive mobile light live floor",
        caption: "Mobile 390px (demo fixture) / light live floor & dark signed-in bidding cockpit",
      },
    ],
  },
  10: {
    caseStudyTitle: "OmniMart · Full-stack e-commerce with Next.js",
    contribution: "Storefront and commerce interface",
    scope: "Discovery, cart, checkout, support, and administration",
    constraint:
      "A convincing store must connect discovery with the purchase flow; attractive product cards alone do not explain the complete experience.",
    decision:
      "The storefront carries a product from browsing into the cart and checkout while keeping support and administration in the same product system.",
    evidence: [
      "The product, cart, and checkout screens show the buying sequence.",
      "The admin screens demonstrate the management side of the catalog.",
      "The source and demo can be inspected to distinguish the interface from production payment behavior.",
    ],
    takeaway:
      "End-to-end product thinking is clearer when the critical path is shown as a connected sequence.",
    sourceMap: [
      {
        path: "src/proxy.ts",
        role: "Route guard: public, sign-in, and account-only pages such as cart, checkout, and orders.",
      },
      {
        path: "src/lib/ai.ts",
        role: "Gemini embeddings, product drafts from a photo, and review summaries.",
      },
      {
        path: "src/lib/models/Product.ts",
        role: "Mongoose product model behind the catalog and admin screens.",
      },
      { path: "src/app/checkout/page.tsx", role: "Checkout step of the purchase flow." },
    ],
    gallery: [
      { match: "Product Detail View", caption: "Product / deciding what to buy" },
      { match: "Shopping Cart", caption: "Cart / reviewing the selection" },
      { match: "Web Checkout", caption: "Checkout / completing the flow" },
    ],
  },
  8: {
    caseStudyTitle: "YouTube Content OS · AI creator tools",
    contribution: "Creator workspace and AI-assisted content flows",
    scope: "Scripts, titles, thumbnails, saved projects, and exports",
    constraint:
      "Creators move between several related outputs, but each output still needs its own editing and review step.",
    decision:
      "The workspace groups work by content task and saves the project context across scripts, metadata, visual assets, and export screens.",
    evidence: [
      "The script editor and metadata screens show distinct writing and packaging steps.",
      "The visual management and export screens show where a creator reviews outputs before leaving the workspace.",
      "The demo and source code show the implemented task boundaries.",
    ],
    takeaway:
      "AI output becomes more useful when a creator can revise, organize, and export it in a coherent workflow.",
    sourceMap: [
      {
        path: "src/lib/ai-models.ts",
        role: "Central model catalog: maps each model to Gemini or OpenAI and migrates retired model IDs.",
      },
      {
        path: "api/routes/ai.js",
        role: "Express routes that call the AI providers for scripts, metadata, and images.",
      },
      { path: "api/index.js", role: "API entry point, deployed as a single Vercel function." },
      {
        path: "FALLBACKS.md",
        role: "What happens when AI, MongoDB, or Cloudinary is unavailable.",
      },
    ],
    gallery: [
      { match: "Web Script Editor", caption: "Script / drafting the spoken story" },
      { match: "Web Thumbnail Meta", caption: "Packaging / visual and metadata work" },
      { match: "Web Export Section", caption: "Delivery / taking work out of the workspace" },
    ],
  },
  7: {
    caseStudyTitle: "AuraEdit · In-browser image processing",
    contribution: "Browser editing interface and local processing flow",
    scope: "Image upload, adjustments, batch processing, and export",
    constraint:
      "Sending images to a server adds a privacy decision and upload delay to a task that can run on the visitor's device.",
    decision:
      "AuraEdit keeps transformations in the browser with Canvas APIs and uses the same editing concepts for individual and batch work.",
    evidence: [
      "The upload and editor screens show the start of the local workflow.",
      "The settings and batch screens show how the same controls scale to multiple images.",
      "The source code exposes the browser processing path.",
    ],
    takeaway:
      "Keeping work local simplifies privacy, while making device limits an explicit design constraint.",
    sourceMap: [
      {
        path: "src/lib/image-processing.ts",
        role: "Canvas pipeline: validation, resizing, format conversion, and EXIF-aware output.",
      },
      {
        path: "src/lib/concurrency.ts",
        role: "A small promise limiter that keeps batch exports from exhausting device memory.",
      },
      { path: "src/lib/image-processing.test.ts", role: "Unit tests for the processing pipeline." },
    ],
    gallery: [
      { match: "Web Image Upload (Light)", caption: "Input / bringing an image into the browser" },
      { match: "Web Image Editor (Light)", caption: "Edit / adjusting the image locally" },
      { match: "Batch Image Processing", caption: "Batch / applying work to more than one image" },
    ],
  },
  12: {
    caseStudyTitle: "Next.js portfolio · Performance & accessibility",
    contribution: "Design, engineering, writing, and testing",
    scope: "Content accuracy, performance, accessibility, and the quality pipeline",
    constraint:
      "Every claim has to survive a reviewer opening the repository, and the first screen has to load quickly on a mid-range phone.",
    decision:
      "Facts are counted from each project's repository and stored once in typed data. Removing the blocking route loader, instancing self-hosted fonts below 60 kB, and aligning responsive image sizes brought mobile CI LCP from 3.8 s down to 2.5 s with automated regression budgets.",
    evidence: [
      "The before and after filmstrips show what the visitor saw while the page loaded.",
      "docs/performance records each measurement and the changes that were tried and reverted.",
      "The lab simulation and its unit tests show the same rigour applied to an interactive piece.",
    ],
    takeaway: "Measure first: the slow part was not the code anyone would have guessed.",
    gallery: [
      { match: "Filmstrip before", caption: "Before / the loading screen covers the hero" },
      { match: "Filmstrip after", caption: "After / the hero paints first" },
      { match: "Lab simulation", caption: "Lab / a lost reply, then idempotent retries" },
    ],
    sourceMap: [
      {
        path: "data/profile.ts",
        role: "Single source for experience, skills, availability, and the résumé path.",
      },
      {
        path: "components/lab/bidRace.ts",
        role: "Deterministic simulation of latency, timeouts, retries, and idempotency.",
      },
      {
        path: "scripts/build-resume.mjs",
        role: "Prints the 1-page profile to the résumé PDF so the two never drift.",
      },
      {
        path: "docs/performance/2026-11-portfolio-refresh.md",
        role: "Measurements, causes, and the experiments that were reverted.",
      },
    ],
  },
};
