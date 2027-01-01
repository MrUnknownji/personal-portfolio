export type CredentialPinSlot = "top-left" | "mid-left" | "bottom-left" | "top-right" | "mid-right";

export type CredentialIssuer = "Google Cloud" | "OpenAI Partner Network" | "NVIDIA";

export type CredentialPlatform = "Credly" | "Accredible";

export interface Credential {
  id: string;
  title: string;
  issuer: CredentialIssuer;
  platform: CredentialPlatform;
  /** Concise personal description shown in tooltips (intentionally omits dates). */
  summary: string;
  /** Optional expiry shown only in the full credentials collection, never in hero tooltips. */
  expires?: string;
  verifyUrl: string;
  image: string;
  width: number;
  height: number;
  /** Featured placement around the hero portrait. */
  pinSlot?: CredentialPinSlot;
}

export const CREDENTIAL_PROFILES = {
  credly: {
    label: "Credly profile",
    detail: "8 Google Cloud badges",
    href: "https://www.credly.com/users/sandeep-kumar.05d1c5f9",
  },
  accredible: {
    label: "Accredible wallet",
    detail: "4 OpenAI & NVIDIA badges",
    href: "https://www.credential.net/profile/sandeepkumar860467/wallet",
  },
} as const;

/**
 * All 12 active, individually verifiable personal credentials (8 Google Cloud on Credly,
 * 3 OpenAI Partner Network and 1 NVIDIA on Accredible). Expired badges are excluded,
 * and these represent individual personal assessments rather than company-level partnerships.
 */
export const CREDENTIALS: readonly Credential[] = [
  {
    id: "codex-solutions-practitioner",
    title: "Codex Solutions Practitioner",
    issuer: "OpenAI Partner Network",
    platform: "Accredible",
    summary: "Qualifying and scoping Codex evaluations for software-delivery workflows.",
    expires: "14 Dec 2027",
    verifyUrl: "https://www.credential.net/fdb68928-bff3-4be7-96f2-5370d5db6144",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794581/portfolio/credentials/codex-solutions-practitioner.webp",
    width: 200,
    height: 200,
    pinSlot: "top-left",
  },
  {
    id: "codex-deployment-practitioner",
    title: "Codex Deployment Practitioner",
    issuer: "OpenAI Partner Network",
    platform: "Accredible",
    summary: "Deploying, governing, and integrating Codex across development workflows.",
    expires: "17 Dec 2027",
    verifyUrl: "https://www.credential.net/5b0a3a75-32b0-4be5-b039-6809585dbeab",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794583/portfolio/credentials/codex-deployment-practitioner.webp",
    width: 200,
    height: 200,
    pinSlot: "mid-left",
  },
  {
    id: "nvidia-ai-advisor-ignite",
    title: "AI Advisor Ignite",
    issuer: "NVIDIA",
    platform: "Accredible",
    summary: "Translating technical needs into qualified AI workloads and solution guidance.",
    expires: "28 Dec 2028",
    verifyUrl: "https://www.credential.net/4d20c6ca-0c71-407b-89f1-71ccf8565063",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794584/portfolio/credentials/nvidia-ai-advisor-ignite.webp",
    width: 184,
    height: 190,
    pinSlot: "top-right",
  },
  {
    id: "gemini-agent-development",
    title: "Certified Partner Specialist: Gemini Agent Development",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Designing, building, and evaluating Gemini agents with Agent Development Kit.",
    expires: "21 Feb 2027",
    verifyUrl: "https://www.credly.com/badges/a4abedc1-e6e0-428b-b77b-d0d69834523f/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794588/portfolio/credentials/gemini-agent-development.webp",
    width: 256,
    height: 256,
    pinSlot: "bottom-left",
  },
  {
    id: "gemini-deployment",
    title: "Certified Partner Specialist: Gemini Deployment",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Deploying and governing Gemini with Workspace data sources and Model Armor.",
    expires: "8 Apr 2027",
    verifyUrl: "https://www.credly.com/badges/244846e6-8f8e-4529-9a4c-ddc2e77e3252/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794589/portfolio/credentials/gemini-deployment.webp",
    width: 256,
    height: 256,
    pinSlot: "mid-right",
  },
  {
    id: "openai-codex-hackathon",
    title: "OpenAI Codex Hackathon",
    issuer: "OpenAI Partner Network",
    platform: "Accredible",
    summary: "Hands-on completion of the OpenAI Codex Hackathon build challenge.",
    expires: "14 Dec 2027",
    verifyUrl: "https://www.credential.net/c706f052-8150-4ab7-a551-9a58c3d9e225",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794586/portfolio/credentials/openai-codex-hackathon.webp",
    width: 194,
    height: 194,
  },
  {
    id: "add-agents-to-gemini",
    title: "Add Agents to Gemini",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Extending Gemini with custom task-specific agents and tool connections.",
    verifyUrl: "https://www.credly.com/badges/4af5abbf-d386-4355-88a9-c0f5f2109af3/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794590/portfolio/credentials/add-agents-to-gemini.webp",
    width: 256,
    height: 256,
  },
  {
    id: "deploy-gemini-workspace-model-armor",
    title: "Deploy Gemini with Workspace Data Sources and Model Armor",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Integrating Workspace data sources into Gemini with Model Armor guardrails.",
    verifyUrl: "https://www.credly.com/badges/7c6a2150-7369-4fd2-94c0-e1e3bc2b88ae/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794591/portfolio/credentials/deploy-gemini-workspace-model-armor.webp",
    width: 256,
    height: 256,
  },
  {
    id: "govern-agent-access-gemini",
    title: "Govern Agent Access with Gemini platform",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Configuring access controls, permissions, and governance for Gemini agents.",
    verifyUrl: "https://www.credly.com/badges/2fa02ca1-c5e7-4410-8cc4-b1707be0340c/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794593/portfolio/credentials/govern-agent-access-gemini.webp",
    width: 256,
    height: 256,
  },
  {
    id: "evaluate-improve-adk-agents",
    title: "Evaluate and Improve Agent Development Kit Agents",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Running systematic evaluations to measure and improve ADK agent quality.",
    verifyUrl: "https://www.credly.com/badges/d8004954-a1eb-4879-a21b-f5063c6ac276/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794594/portfolio/credentials/evaluate-improve-adk-agents.webp",
    width: 256,
    height: 256,
  },
  {
    id: "accelerate-development-antigravity",
    title: "Accelerate Development with Antigravity",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Using agentic workflows in Antigravity to plan, build, and verify software.",
    verifyUrl: "https://www.credly.com/badges/244e5319-b497-4f4f-a7a9-54ab350097a9/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794596/portfolio/credentials/accelerate-development-antigravity.webp",
    width: 256,
    height: 256,
  },
  {
    id: "deploy-agent-adk",
    title: "Deploy an Agent with Agent Development Kit (ADK)",
    issuer: "Google Cloud",
    platform: "Credly",
    summary: "Packaging and deploying agents built with Google's Agent Development Kit.",
    verifyUrl: "https://www.credly.com/badges/61aebe9c-12ba-4a4e-a944-c7b99c554c60/public_url",
    image:
      "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798794598/portfolio/credentials/deploy-agent-adk.webp",
    width: 256,
    height: 256,
  },
];

export const HERO_CREDENTIAL_PINS = CREDENTIALS.filter(
  (credential): credential is Credential & { pinSlot: CredentialPinSlot } =>
    Boolean(credential.pinSlot),
);

export const REMAINING_CREDENTIAL_COUNT = CREDENTIALS.length - HERO_CREDENTIAL_PINS.length;

/**
 * Portfolio-display copy for Sandeep's TCS role. Kept separate from data/profile.ts so
 * public/sandeep-kumar-resume.pdf and /resume.json remain unchanged while the updated résumé
 * is under separate review.
 */
export const PORTFOLIO_TCS_COPY = {
  role: "Assistant System Engineer",
  organization: "Tata Consultancy Services (TCS)",
  currentLabel: "Assistant System Engineer at TCS",
  summary:
    "Working on geospatial road-mapping data for autonomous vehicles, meeting team accuracy targets, quality standards, and delivery deadlines.",
  aboutIntro:
    "Assistant System Engineer at TCS working on geospatial road-mapping data for autonomous vehicles, while independently building web applications, Android products, and code-driven motion pipelines.",
} as const;
