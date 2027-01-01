import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CREDENTIAL_PROFILES,
  CREDENTIALS,
  HERO_CREDENTIAL_PINS,
  PORTFOLIO_TCS_COPY,
  REMAINING_CREDENTIAL_COUNT,
} from "@/data/credentials";
import { PROFILE } from "@/data/profile";
import { jsonResume } from "@/lib/agentProfile";

const CLOUDINARY_CRED_PREFIX = "https://res.cloudinary.com/dfwgprzxo/image/upload/";

describe("verifiable credentials and hero floating pins", () => {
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

  it("features the exact verified expiry dates on key specialist and practitioner credentials", () => {
    const byId = Object.fromEntries(CREDENTIALS.map((item) => [item.id, item]));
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

  it("uses accurate Assistant System Engineer portfolio copy without altering résumé JSON exports", () => {
    expect(PORTFOLIO_TCS_COPY.role).toBe("Assistant System Engineer");
    expect(PORTFOLIO_TCS_COPY.currentLabel).toBe("Assistant System Engineer at TCS");
    expect(PORTFOLIO_TCS_COPY.summary).toMatch(/geospatial road-mapping data/i);
    expect(PORTFOLIO_TCS_COPY.summary).toMatch(/autonomous vehicles/i);

    // Ensure data/profile.ts and /resume.json remain unchanged while the updated résumé is reviewed.
    const current = PROFILE.experience.find((entry) => "current" in entry && entry.current);
    expect(current?.role).toBe("Programmer / Developer");
    expect(jsonResume().work[0]?.position).toBe("Programmer / Developer");

    // Ensure hero removes mint SoftLayers backdrop and decorative callouts.
    const home = readFileSync(join(process.cwd(), "app/page.tsx"), "utf8");
    expect(home).not.toContain("ld-portrait-notes");
    expect(home).not.toMatch(/className="ld-portrait[^"]*ld-soft/);
    expect(home).toContain("PortraitPins");
    expect(home).toContain("CredentialShelf");
  });
});
