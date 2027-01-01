// Generates public/sandeep-kumar-resume.pdf directly from the single typed
// sources (data/profile.ts, data/credentials.ts, data/site.ts, data/social.ts)
// using the approved single-page A4 V5 layout, selectable Noto Sans text,
// crisp vector portfolio QR code, individual credential verification links
// with month/year issue dates (no expiry dates on the résumé), and a separate
// printable/clickable sandeep-portfolio-nu.vercel.app/credentials line.
// Usage: pnpm resume   (set CHROME_PATH to use a system Chrome)
import { chromium } from "@playwright/test";
import { CREDENTIALS } from "../data/credentials.ts";
import { PROFILE } from "../data/profile.ts";
import { SITE_CONFIG } from "../data/site.ts";
import { SOCIAL_PROFILES } from "../data/social.ts";

const OUTPUT = new URL("../public/sandeep-kumar-resume.pdf", import.meta.url);
const PORTFOLIO_HOST = "sandeep-portfolio-nu.vercel.app";
const PORTFOLIO_URL = `https://${PORTFOLIO_HOST}`;
const CREDENTIALS_URL = `${PORTFOLIO_URL}/credentials`;

// Vector QR code encoding https://sandeep-portfolio-nu.vercel.app (viewBox 0 0 90.71 90.71).
const PORTFOLIO_QR_PATH =
  "M9.81 9.81h17.16v2.45h-17.16ZM31.87 9.81h2.45v2.45h-2.45ZM49.03 9.81h12.26v2.45h-12.26ZM63.74 9.81h17.16v2.45h-17.16ZM9.81 12.26h2.45v2.45h-2.45ZM24.52 12.26h2.45v2.45h-2.45ZM29.42 12.26h4.90v2.45h-4.90ZM36.77 12.26h4.90v2.45h-4.90ZM46.58 12.26h2.45v2.45h-2.45ZM58.84 12.26h2.45v2.45h-2.45ZM63.74 12.26h2.45v2.45h-2.45ZM78.45 12.26h2.45v2.45h-2.45ZM9.81 14.71h2.45v2.45h-2.45ZM14.71 14.71h7.35v2.45h-7.35ZM24.52 14.71h2.45v2.45h-2.45ZM31.87 14.71h7.35v2.45h-7.35ZM44.13 14.71h2.45v2.45h-2.45ZM49.03 14.71h2.45v2.45h-2.45ZM53.93 14.71h7.35v2.45h-7.35ZM63.74 14.71h2.45v2.45h-2.45ZM68.64 14.71h7.35v2.45h-7.35ZM78.45 14.71h2.45v2.45h-2.45ZM9.81 17.16h2.45v2.45h-2.45ZM14.71 17.16h7.35v2.45h-7.35ZM24.52 17.16h2.45v2.45h-2.45ZM29.42 17.16h4.90v2.45h-4.90ZM36.77 17.16h2.45v2.45h-2.45ZM41.68 17.16h4.90v2.45h-4.90ZM51.48 17.16h2.45v2.45h-2.45ZM56.39 17.16h2.45v2.45h-2.45ZM63.74 17.16h2.45v2.45h-2.45ZM68.64 17.16h7.35v2.45h-7.35ZM78.45 17.16h2.45v2.45h-2.45ZM9.81 19.61h2.45v2.45h-2.45ZM14.71 19.61h7.35v2.45h-7.35ZM24.52 19.61h2.45v2.45h-2.45ZM34.32 19.61h2.45v2.45h-2.45ZM39.23 19.61h2.45v2.45h-2.45ZM44.13 19.61h2.45v2.45h-2.45ZM51.48 19.61h9.81v2.45h-9.81ZM63.74 19.61h2.45v2.45h-2.45ZM68.64 19.61h7.35v2.45h-7.35ZM78.45 19.61h2.45v2.45h-2.45ZM9.81 22.06h2.45v2.45h-2.45ZM24.52 22.06h2.45v2.45h-2.45ZM29.42 22.06h2.45v2.45h-2.45ZM34.32 22.06h2.45v2.45h-2.45ZM46.58 22.06h2.45v2.45h-2.45ZM53.93 22.06h2.45v2.45h-2.45ZM63.74 22.06h2.45v2.45h-2.45ZM78.45 22.06h2.45v2.45h-2.45ZM9.81 24.52h17.16v2.45h-17.16ZM29.42 24.52h2.45v2.45h-2.45ZM34.32 24.52h2.45v2.45h-2.45ZM39.23 24.52h2.45v2.45h-2.45ZM44.13 24.52h2.45v2.45h-2.45ZM49.03 24.52h2.45v2.45h-2.45ZM53.93 24.52h2.45v2.45h-2.45ZM58.84 24.52h2.45v2.45h-2.45ZM63.74 24.52h17.16v2.45h-17.16ZM39.23 26.97h2.45v2.45h-2.45ZM46.58 26.97h4.90v2.45h-4.90ZM56.39 26.97h4.90v2.45h-4.90ZM9.81 29.42h12.26v2.45h-12.26ZM24.52 29.42h12.26v2.45h-12.26ZM39.23 29.42h7.35v2.45h-7.35ZM51.48 29.42h2.45v2.45h-2.45ZM61.29 29.42h2.45v2.45h-2.45ZM66.19 29.42h2.45v2.45h-2.45ZM71.10 29.42h2.45v2.45h-2.45ZM76.00 29.42h2.45v2.45h-2.45ZM12.26 31.87h4.90v2.45h-4.90ZM22.06 31.87h2.45v2.45h-2.45ZM26.97 31.87h7.35v2.45h-7.35ZM44.13 31.87h2.45v2.45h-2.45ZM49.03 31.87h22.06v2.45h-22.06ZM78.45 31.87h2.45v2.45h-2.45ZM19.61 34.32h2.45v2.45h-2.45ZM24.52 34.32h2.45v2.45h-2.45ZM29.42 34.32h4.90v2.45h-4.90ZM36.77 34.32h4.90v2.45h-4.90ZM46.58 34.32h7.35v2.45h-7.35ZM68.64 34.32h2.45v2.45h-2.45ZM9.81 36.77h2.45v2.45h-2.45ZM14.71 36.77h2.45v2.45h-2.45ZM19.61 36.77h2.45v2.45h-2.45ZM31.87 36.77h7.35v2.45h-7.35ZM46.58 36.77h4.90v2.45h-4.90ZM58.84 36.77h2.45v2.45h-2.45ZM66.19 36.77h7.35v2.45h-7.35ZM76.00 36.77h2.45v2.45h-2.45ZM9.81 39.23h2.45v2.45h-2.45ZM14.71 39.23h2.45v2.45h-2.45ZM19.61 39.23h9.81v2.45h-9.81ZM31.87 39.23h2.45v2.45h-2.45ZM36.77 39.23h2.45v2.45h-2.45ZM46.58 39.23h2.45v2.45h-2.45ZM51.48 39.23h4.90v2.45h-4.90ZM58.84 39.23h2.45v2.45h-2.45ZM71.10 39.23h4.90v2.45h-4.90ZM9.81 41.68h2.45v2.45h-2.45ZM17.16 41.68h2.45v2.45h-2.45ZM26.97 41.68h2.45v2.45h-2.45ZM34.32 41.68h2.45v2.45h-2.45ZM39.23 41.68h4.90v2.45h-4.90ZM49.03 41.68h22.06v2.45h-22.06ZM78.45 41.68h2.45v2.45h-2.45ZM17.16 44.13h9.81v2.45h-9.81ZM34.32 44.13h2.45v2.45h-2.45ZM41.68 44.13h9.81v2.45h-9.81ZM71.10 44.13h4.90v2.45h-4.90ZM17.16 46.58h7.35v2.45h-7.35ZM26.97 46.58h9.81v2.45h-9.81ZM39.23 46.58h4.90v2.45h-4.90ZM56.39 46.58h2.45v2.45h-2.45ZM66.19 46.58h2.45v2.45h-2.45ZM76.00 46.58h2.45v2.45h-2.45ZM12.26 49.03h2.45v2.45h-2.45ZM19.61 49.03h17.16v2.45h-17.16ZM39.23 49.03h2.45v2.45h-2.45ZM44.13 49.03h4.90v2.45h-4.90ZM51.48 49.03h2.45v2.45h-2.45ZM58.84 49.03h2.45v2.45h-2.45ZM71.10 49.03h4.90v2.45h-4.90ZM9.81 51.48h4.90v2.45h-4.90ZM22.06 51.48h2.45v2.45h-2.45ZM31.87 51.48h4.90v2.45h-4.90ZM49.03 51.48h12.26v2.45h-12.26ZM63.74 51.48h7.35v2.45h-7.35ZM73.55 51.48h2.45v2.45h-2.45ZM78.45 51.48h2.45v2.45h-2.45ZM9.81 53.93h2.45v2.45h-2.45ZM14.71 53.93h7.35v2.45h-7.35ZM24.52 53.93h7.35v2.45h-7.35ZM36.77 53.93h4.90v2.45h-4.90ZM46.58 53.93h2.45v2.45h-2.45ZM51.48 53.93h2.45v2.45h-2.45ZM58.84 53.93h4.90v2.45h-4.90ZM66.19 53.93h4.90v2.45h-4.90ZM73.55 53.93h2.45v2.45h-2.45ZM9.81 56.39h2.45v2.45h-2.45ZM14.71 56.39h9.81v2.45h-9.81ZM26.97 56.39h12.26v2.45h-12.26ZM44.13 56.39h2.45v2.45h-2.45ZM53.93 56.39h9.81v2.45h-9.81ZM68.64 56.39h2.45v2.45h-2.45ZM76.00 56.39h2.45v2.45h-2.45ZM9.81 58.84h2.45v2.45h-2.45ZM19.61 58.84h7.35v2.45h-7.35ZM29.42 58.84h9.81v2.45h-9.81ZM46.58 58.84h7.35v2.45h-7.35ZM56.39 58.84h14.71v2.45h-14.71ZM73.55 58.84h7.35v2.45h-7.35ZM29.42 61.29h2.45v2.45h-2.45ZM34.32 61.29h2.45v2.45h-2.45ZM39.23 61.29h7.35v2.45h-7.35ZM49.03 61.29h2.45v2.45h-2.45ZM58.84 61.29h2.45v2.45h-2.45ZM68.64 61.29h12.26v2.45h-12.26ZM9.81 63.74h17.16v2.45h-17.16ZM29.42 63.74h4.90v2.45h-4.90ZM41.68 63.74h9.81v2.45h-9.81ZM56.39 63.74h4.90v2.45h-4.90ZM63.74 63.74h2.45v2.45h-2.45ZM68.64 63.74h7.35v2.45h-7.35ZM9.81 66.19h2.45v2.45h-2.45ZM24.52 66.19h2.45v2.45h-2.45ZM34.32 66.19h2.45v2.45h-2.45ZM39.23 66.19h4.90v2.45h-4.90ZM46.58 66.19h4.90v2.45h-4.90ZM56.39 66.19h4.90v2.45h-4.90ZM68.64 66.19h2.45v2.45h-2.45ZM78.45 66.19h2.45v2.45h-2.45ZM9.81 68.64h2.45v2.45h-2.45ZM14.71 68.64h7.35v2.45h-7.35ZM24.52 68.64h2.45v2.45h-2.45ZM29.42 68.64h7.35v2.45h-7.35ZM39.23 68.64h2.45v2.45h-2.45ZM44.13 68.64h4.90v2.45h-4.90ZM51.48 68.64h4.90v2.45h-4.90ZM58.84 68.64h12.26v2.45h-12.26ZM73.55 68.64h2.45v2.45h-2.45ZM9.81 71.10h2.45v2.45h-2.45ZM14.71 71.10h7.35v2.45h-7.35ZM24.52 71.10h2.45v2.45h-2.45ZM29.42 71.10h2.45v2.45h-2.45ZM34.32 71.10h2.45v2.45h-2.45ZM49.03 71.10h7.35v2.45h-7.35ZM61.29 71.10h2.45v2.45h-2.45ZM71.10 71.10h9.81v2.45h-9.81ZM9.81 73.55h2.45v2.45h-2.45ZM14.71 73.55h7.35v2.45h-7.35ZM24.52 73.55h2.45v2.45h-2.45ZM29.42 73.55h4.90v2.45h-4.90ZM36.77 73.55h4.90v2.45h-4.90ZM46.58 73.55h2.45v2.45h-2.45ZM51.48 73.55h2.45v2.45h-2.45ZM61.29 73.55h17.16v2.45h-17.16ZM9.81 76.00h2.45v2.45h-2.45ZM24.52 76.00h2.45v2.45h-2.45ZM29.42 76.00h4.90v2.45h-4.90ZM36.77 76.00h2.45v2.45h-2.45ZM44.13 76.00h2.45v2.45h-2.45ZM49.03 76.00h2.45v2.45h-2.45ZM53.93 76.00h7.35v2.45h-7.35ZM63.74 76.00h4.90v2.45h-4.90ZM71.10 76.00h2.45v2.45h-2.45ZM76.00 76.00h2.45v2.45h-2.45ZM9.81 78.45h17.16v2.45h-17.16ZM29.42 78.45h2.45v2.45h-2.45ZM34.32 78.45h4.90v2.45h-4.90ZM46.58 78.45h7.35v2.45h-7.35ZM56.39 78.45h2.45v2.45h-2.45ZM68.64 78.45h7.35v2.45h-7.35Z";

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const byId = Object.fromEntries(CREDENTIALS.map((item) => [item.id, item]));
const monthYear = (issued) => issued.replace(/^\d{1,2}\s+/, "");
const credWithDate = (id, label) => {
  const item = byId[id];
  if (!item) throw new Error(`Missing credential: ${id}`);
  return `<a href="${esc(item.verifyUrl)}">${esc(label ?? item.title)}</a> (${esc(monthYear(item.issued))})`;
};

const tcs = PROFILE.experience.find((entry) => entry.organization.includes("TCS"));
const pizone = PROFILE.experience.find((entry) => entry.organization.includes("PiZone"));
const edu = PROFILE.education[0];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(SITE_CONFIG.name)} | Software Development Resume</title>
<style>
  @page { size: A4; margin: 10mm 14mm 9mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Noto Sans", "Liberation Sans", Arial, sans-serif;
    color: #1b2430;
    font-size: 9.3pt;
    line-height: 1.28;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  a { color: #146a6b; text-decoration: none; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12pt; }
  h1 { font-size: 24pt; line-height: 1.05; color: #143b40; font-weight: 700; margin-bottom: 2.5pt; }
  .sub { font-size: 11pt; font-weight: 700; color: #1b2430; margin-bottom: 3.5pt; }
  .meta { font-size: 8.6pt; color: #45535b; line-height: 1.4; }
  .qr { display: block; width: 56pt; height: 56pt; flex: 0 0 auto; }
  h2 {
    font-size: 10.2pt; font-weight: 700; color: #143b40; letter-spacing: 0.01em;
    text-transform: uppercase; border-bottom: 0.5pt solid #a1b7b7;
    padding-bottom: 2pt; margin: 7.5pt 0 4pt;
  }
  .role { font-size: 10pt; font-weight: 700; margin-top: 3.5pt; }
  .role-sub { font-size: 9.4pt; margin-top: 1pt; }
  .role-sub strong { font-weight: 700; }
  .intern-meta { font-size: 9.3pt; color: #1b2430; margin-top: 1pt; }
  ul { list-style: none; margin: 1.5pt 0 3pt; }
  li { position: relative; padding-left: 9pt; font-size: 9.35pt; margin-bottom: 1.5pt; }
  li::before { content: "•"; position: absolute; left: 0; color: #1b2430; }
  p { font-size: 9.35pt; margin-bottom: 2.5pt; }
  .compact p { font-size: 9.2pt; line-height: 1.29; margin-bottom: 1.8pt; }
  .edu { font-size: 9.7pt; }
</style>
</head>
<body>
  <header class="head">
    <div>
      <h1>${esc(SITE_CONFIG.name)}</h1>
      <div class="sub">${esc(PROFILE.resumeSubtitle)}</div>
      <div class="meta">
        ${esc(PROFILE.location)} | <a href="mailto:${esc(SITE_CONFIG.email)}">${esc(SITE_CONFIG.email)}</a> | <a href="${esc(SOCIAL_PROFILES.github.href)}">github.com/${esc(SOCIAL_PROFILES.github.username)}</a><br />
        Portfolio: <a href="${PORTFOLIO_URL}">${PORTFOLIO_HOST}</a> | <a href="${esc(SOCIAL_PROFILES.linkedin.href)}">linkedin.com/in/${esc(SOCIAL_PROFILES.linkedin.username)}</a>
      </div>
    </div>
    <a href="${PORTFOLIO_URL}" aria-label="Portfolio QR">
      <svg class="qr" viewBox="0 0 90.71 90.71" xmlns="http://www.w3.org/2000/svg">
        <path fill="#000" d="${PORTFOLIO_QR_PATH}" />
      </svg>
    </a>
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p>${esc(PROFILE.aboutSummary)}</p>
  </section>

  <section>
    <h2>Professional Experience</h2>
    <div class="role">${esc(tcs.organization)} | Nov 2024–Present</div>
    <div class="role-sub"><strong>Assistant System Engineer (Nov 2026–Present);</strong> previously Analyst and Graduate Trainee.</div>
    <ul><li>${esc(tcs.summary)}</li></ul>
    <div class="role">${esc(pizone.role)} | ${esc(pizone.organization)} | May–Aug 2024</div>
    <div class="intern-meta">Sri Ganganagar, Rajasthan | Software development internship; TypeScript.</div>
  </section>

  <section>
    <h2>Selected Software Projects (Independent)</h2>
    <div class="role"><a href="https://framerelaystudio.com/">FrameRelay Studio</a> | Website &amp; Motion Pipeline Developer | Oct 2026–Present</div>
    <ul><li>Built and operate the production Astro/TypeScript site with four adaptive WebGL2 quality tiers and accessible fallbacks; developed a 23-composition, multi-format motion pipeline with automated tests.</li></ul>
    <div class="role"><a href="${PORTFOLIO_URL}/my-projects/14">Vani (Clearleaf)</a> | Android Developer | 2026</div>
    <ul><li>Built an offline-first Java/JavaScript Android app with 506 lessons and 58 stories, voice caching, Supabase sync and Play Billing verification; 10 verification suites. First production release submitted for review.</li></ul>
    <div class="role"><a href="${PORTFOLIO_URL}/my-projects/11">Mirror Wallpapers</a> | Full-Stack Developer | 2026</div>
    <ul><li>Developed an Expo app, Next.js admin console and FastAPI AI service with cost controls, secure credits, 18 SQL migrations and 38 Python tests; prepared for closed testing.</li></ul>
    <div class="role"><a href="https://github.com/MrUnknownji/bid-strike">BidStrike</a> | Full-Stack Developer | 2026</div>
    <ul><li>Built real-time auction workflow with 26 API route handlers, server-authoritative bid validation, proxy bidding, Socket.io rooms, MongoDB and payment integration.</li></ul>
    <p><strong>Additional GitHub work:</strong> <a href="https://github.com/MrUnknownji/image-modifier">AuraEdit</a> (browser image processing); <a href="https://github.com/MrUnknownji/youtube-content-os">YouTube Content OS</a> (AI creator workflows with service fallbacks).</p>
  </section>

  <section class="compact">
    <h2>Technical Skills</h2>
    ${PROFILE.skills
      .map(
        (skill) => `<p><strong>${esc(skill.group)}:</strong> ${esc(skill.items.join(", "))}.</p>`,
      )
      .join("\n    ")}
  </section>

  <section class="compact">
    <h2>Certifications &amp; Professional Credentials</h2>
    <p><strong>Google Cloud:</strong> ${credWithDate("gemini-agent-development", "Certified Partner Specialist – Gemini Agent Development")}; ${credWithDate("gemini-deployment", "Certified Partner Specialist – Gemini Deployment")}.</p>
    <p><strong>OpenAI Partner Network:</strong> ${credWithDate("codex-solutions-practitioner")}; ${credWithDate("codex-deployment-practitioner")}.</p>
    <p><strong>NVIDIA:</strong> ${credWithDate("nvidia-ai-advisor-ignite")}.</p>
    <p>Verify all credentials: <a href="${CREDENTIALS_URL}">${PORTFOLIO_HOST}/credentials</a></p>
  </section>

  <section>
    <h2>Education</h2>
    <p class="edu"><strong>${esc(edu.title)}</strong> | ${esc(edu.institution)} | ${esc(edu.period)}</p>
  </section>
</body>
</html>`;

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: OUTPUT.pathname,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });
  console.log(`Wrote ${OUTPUT.pathname}`);
} finally {
  await browser.close();
}
