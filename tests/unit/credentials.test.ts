import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CREDENTIAL_PROFILES,
  CREDENTIALS,
  HERO_CREDENTIAL_PINS,
  REMAINING_CREDENTIAL_COUNT,
} from "@/data/credentials";
import { PROFILE } from "@/data/profile";
import { jsonResume, llmsFull, llmsIndex } from "@/lib/agentProfile";

const CLOUDINARY_CRED_PREFIX = "https://res.cloudinary.com/dfwgprzxo/image/upload/";

describe("verifiable credentials, hero pins, and synchronized V4 résumé", () => {
  it("contains exactly 12 active verifiable credentials (8 Google Cloud, 4 OpenAI/NVIDIA) and excludes Microsoft", () => {
    expect(CREDENTIALS).toHaveLength(12);

    const ids = CREDENTIALS.map((item) => item.id);
    const urls = CREDENTIALS.map((item) => item.verifyUrl);
    expect(new Set(ids).size).toBe(12);
    expect(new Set(urls).size).toBe(12);

    const googleCloud = CREDENTIALS.filter((item) => item.issuer === "Google Cloud");
    const openAi = CREDENTIALS.filter((item) => item.issuer === "OpenAI Partner Network");
    const nvidia = CREDENTIALS.filter((item) => item.issuer === "NVIDIA");

    expect(googleCloud).toHaveLength(8);
    expect(openAi).toHaveLength(3);
    expect(nvidia).toHaveLength(1);

    for (const item of googleCloud) {
      expect(item.platform).toBe("Credly");
      expect(item.verifyUrl).toMatch(
        /^https:\/\/www\.credly\.com\/badges\/[a-f0-9-]+\/public_url$/,
      );
    }

    for (const item of [...openAi, ...nvidia]) {
      expect(item.platform).toBe("Accredible");
      expect(item.verifyUrl).toMatch(/^https:\/\/www\.credential\.net\/[a-f0-9-]+$/);
    }

    const serialized = JSON.stringify(CREDENTIALS);
    expect(serialized).not.toMatch(/microsoft/i);
  });

  it("records verified issue dates for all 12 credentials, retains expiry internally, and displays Issued dates on cards", () => {
    const byId = Object.fromEntries(CREDENTIALS.map((item) => [item.id, item]));
    for (const item of CREDENTIALS) {
      expect(item.issued, `${item.id} issued`).toMatch(/^\d{1,2} [A-Z][a-z]{2} 202\d$/);
    }

    expect(byId["codex-solutions-practitioner"]?.issued).toBe("14 Dec 2026");
    expect(byId["codex-deployment-practitioner"]?.issued).toBe("17 Dec 2026");
    expect(byId["nvidia-ai-advisor-ignite"]?.issued).toBe("28 Dec 2026");
    expect(byId["gemini-agent-development"]?.issued).toBe("21 Aug 2026");
    expect(byId["gemini-deployment"]?.issued).toBe("8 Oct 2026");
    expect(byId["openai-codex-hackathon"]?.issued).toBe("14 Dec 2026");
    expect(byId["add-agents-to-gemini"]?.issued).toBe("8 Oct 2026");
    expect(byId["deploy-gemini-workspace-model-armor"]?.issued).toBe("7 Oct 2026");
    expect(byId["govern-agent-access-gemini"]?.issued).toBe("7 Oct 2026");
    expect(byId["evaluate-improve-adk-agents"]?.issued).toBe("21 Aug 2026");
    expect(byId["accelerate-development-antigravity"]?.issued).toBe("19 Aug 2026");
    expect(byId["deploy-agent-adk"]?.issued).toBe("19 Aug 2026");

    // Expiry dates remain retained internally for maintenance and truthful verification.
    expect(byId["gemini-agent-development"]?.expires).toBe("21 Feb 2027");
    expect(byId["gemini-deployment"]?.expires).toBe("8 Apr 2027");
    expect(byId["codex-solutions-practitioner"]?.verifyUrl).toBe(
      "https://www.credential.net/fdb68928-bff3-4be7-96f2-5370d5db6144",
    );
    expect(byId["codex-deployment-practitioner"]?.verifyUrl).toBe(
      "https://www.credential.net/5b0a3a75-32b0-4be5-b039-6809585dbeab",
    );
    expect(byId["nvidia-ai-advisor-ignite"]?.verifyUrl).toBe(
      "https://www.credential.net/4d20c6ca-0c71-407b-89f1-71ccf8565063",
    );
    expect(byId["openai-codex-hackathon"]?.verifyUrl).toBe(
      "https://www.credential.net/c706f052-8150-4ab7-a551-9a58c3d9e225",
    );
    expect(byId["openai-codex-hackathon"]?.issuer).toBe("OpenAI Partner Network");

    expect(CREDENTIAL_PROFILES.credly.href).toBe(
      "https://www.credly.com/users/sandeep-kumar.05d1c5f9",
    );
    expect(CREDENTIAL_PROFILES.accredible.href).toBe(
      "https://www.credential.net/profile/sandeepkumar860467/wallet",
    );

    // Visible credential cards display Issued dates and never render expiry text; hero tooltips remain date-free.
    const shelf = readFileSync(join(process.cwd(), "components/lumen/CredentialShelf.tsx"), "utf8");
    expect(shelf).toContain("Issued {credential.issued}");
    expect(shelf).not.toContain("Expires");
    expect(shelf).not.toContain("credential.expires");

    const pins = readFileSync(join(process.cwd(), "components/lumen/PortraitPins.tsx"), "utf8");
    expect(pins).not.toContain(".issued");
    expect(pins).not.toContain(".expires");
    expect(pins).toContain("w_256");

    // Transparent floating badges with subtle drop-shadow, exact scale(2) enlargement,
    // and immediate scale without transition under prefers-reduced-motion.
    const css = readFileSync(join(process.cwd(), "app/lumen.css"), "utf8");
    expect(css).not.toContain("--ld-pin-plate");
    expect(css).toMatch(/\.ld-pin-btn\s*\{[\s\S]*?background:\s*transparent;/);
    expect(css).toContain("transform: rotate(0deg) scale(2);");
    expect(css).toContain("@keyframes ld-pin-float");
    expect(css).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.ld-pin-btn[\s\S]*?transition:\s*none;/,
    );
  });

  it("pins 5 unique hero badges with Cloudinary artwork and date-free tooltip descriptions", () => {
    expect(HERO_CREDENTIAL_PINS).toHaveLength(5);
    expect(REMAINING_CREDENTIAL_COUNT).toBe(7);

    const slots = HERO_CREDENTIAL_PINS.map((item) => item.pinSlot);
    expect(new Set(slots).size).toBe(5);

    for (const item of CREDENTIALS) {
      expect(item.image.startsWith(CLOUDINARY_CRED_PREFIX)).toBe(true);
      expect(item.image).toContain("/portfolio/credentials/");
      expect(item.summary.trim().length).toBeGreaterThan(20);
      expect(item.summary).not.toMatch(
        /\b(202\d|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|expires?)\b/i,
      );
    }
  });

  it("synchronizes V4 career facts across PROFILE, resume.json, llms-full.txt, schema, and /credentials redirect", () => {
    const tcs = PROFILE.experience.find((entry) => "current" in entry && entry.current);
    expect(tcs?.role).toBe("Assistant System Engineer");
    expect(tcs?.period).toBe("Nov 2024 — Now");
    expect(tcs?.roleNote).toContain("Nov 2026–Present");
    expect(tcs?.roleNote).toContain("Analyst and Graduate Trainee");
    expect(tcs?.summary).toMatch(/geospatial road-mapping data for autonomous-vehicle projects/i);

    const pizone = PROFILE.experience.find((entry) => entry.organization.includes("PiZone"));
    expect(pizone?.organization).toBe("PiZone Infotech Solution Pvt Ltd");
    expect(pizone?.role).toBe("Software Developer Intern");
    expect(pizone?.period).toBe("May 2024 — Aug 2024");
    expect(pizone?.summary).toContain("Sri Ganganagar, Rajasthan");
    expect(pizone?.summary).toContain("TypeScript");

    expect(PROFILE.education[0]).toEqual({
      period: "2023",
      title: "B.Sc. (CAS)",
      institution: "DAV College Abohar, Panjab University",
    });

    const resume = jsonResume();
    expect(resume.work[0]?.position).toBe("Assistant System Engineer");
    expect(resume.work[0]?.startDate).toBe("2024-11");
    expect(resume.work[1]?.name).toBe("PiZone Infotech Solution Pvt Ltd");
    expect(resume.work[1]?.startDate).toBe("2024-05");
    expect(resume.work[1]?.endDate).toBe("2024-08");
    expect(resume.education[0]?.institution).toBe("DAV College Abohar, Panjab University");
    expect(resume.certificates).toHaveLength(12);
    expect(resume.certificates[0]?.date).toBe("2026-12-14");
    expect(resume.certificates.every((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date ?? ""))).toBe(true);

    const fullMd = llmsFull();
    expect(fullMd).toContain("Assistant System Engineer");
    expect(fullMd).toContain("PiZone Infotech Solution Pvt Ltd");
    expect(fullMd).toContain("DAV College Abohar, Panjab University");
    expect(fullMd).toContain("/credentials");
    expect(llmsIndex()).toContain("/credentials");
    for (const credential of CREDENTIALS) {
      expect(fullMd).toContain(credential.verifyUrl);
    }

    const layout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layout).toContain("hasCredential");

    const nextConfig = readFileSync(join(process.cwd(), "next.config.mjs"), "utf8");
    expect(nextConfig).toMatch(/source:\s*"\/credentials"[\s\S]*destination:\s*"\/#credentials"/);

    const home = readFileSync(join(process.cwd(), "app/page.tsx"), "utf8");
    expect(home).not.toContain("ld-portrait-notes");
    expect(home).not.toMatch(/className="ld-portrait[^"]*ld-soft/);
    expect(home).toContain("PortraitPins");
    expect(home).toContain("CredentialShelf");
  });

  it("ships the approved single-page V5 résumé PDF with month/year issue dates, individual badge links, and clickable /credentials line", () => {
    const pdfBytes = readFileSync(join(process.cwd(), "public/sandeep-kumar-resume.pdf"));
    const pdfLatin = pdfBytes.toString("latin1");
    expect(pdfLatin.startsWith("%PDF-1.4")).toBe(true);
    expect(pdfBytes.length).toBeLessThan(60_000);
    expect(pdfLatin).toContain("/Count 1");

    // All 5 featured credentials carry individual verification URIs, plus the printable /credentials line.
    for (const url of [
      "https://sandeep-portfolio-nu.vercel.app/credentials",
      "https://www.credly.com/badges/a4abedc1-e6e0-428b-b77b-d0d69834523f/public_url",
      "https://www.credly.com/badges/244846e6-8f8e-4529-9a4c-ddc2e77e3252/public_url",
      "https://www.credential.net/fdb68928-bff3-4be7-96f2-5370d5db6144",
      "https://www.credential.net/5b0a3a75-32b0-4be5-b039-6809585dbeab",
      "https://www.credential.net/4d20c6ca-0c71-407b-89f1-71ccf8565063",
    ]) {
      expect(pdfLatin, `missing PDF URI ${url}`).toContain(`/URI (${url})`);
    }
    expect(pdfLatin).not.toContain("https://www.credly.com/users/sandeep-kumar.05d1c5f9");
    expect(pdfLatin).not.toContain("https://www.credential.net/profile/sandeepkumar860467/wallet");

    const generator = readFileSync(join(process.cwd(), "scripts/build-resume.mjs"), "utf8");
    expect(generator).toContain("monthYear");
    expect(generator).toContain(
      '<p>Verify all credentials: <a href="${CREDENTIALS_URL}">${PORTFOLIO_HOST}/credentials</a></p>',
    );
  });
});
