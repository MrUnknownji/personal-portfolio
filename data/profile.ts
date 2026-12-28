// Career facts shown on the home page, the quick profile, the résumé PDF, and
// the machine-readable exports. Keep this file as the single source of truth.

export type ExperienceEntry = {
  period: string;
  role: string;
  organization: string;
  summary: string;
  highlights: { text: string; href?: string }[];
  /** The main employer, shown as "Currently" in the home hero. Exactly one entry. */
  current?: { label: string };
};

export const PROFILE = {
  headline:
    "Full-stack software engineer shipping production web applications, Android products, and code-driven motion pipelines.",
  aboutSummary:
    "Software engineer delivering web apps, Android products, and code-driven motion pipelines — at TCS alongside FrameRelay Studio, Clearleaf, and CruxLog.",
  location: "Punjab, India",
  openTo: "Full-stack & frontend roles · select client builds",
  resumePath: "/sandeep-kumar-resume.pdf",
  experience: [
    {
      period: "2024 — Now",
      role: "Programmer / Developer",
      organization: "Tata Consultancy Services (TCS)",
      summary: "Software development, quality management, and review.",
      highlights: [],
      current: { label: "Programmer / Developer at TCS" },
    },
    {
      period: "Oct 2026 — Now",
      role: "Website & motion-pipeline developer",
      organization: "FrameRelay Studio",
      summary: "Built and operate the website and Remotion film pipeline for founder Sunil Kumar.",
      highlights: [
        {
          text: "framerelaystudio.com · Astro, WebGL2, 23 Remotion compositions",
          href: "/my-projects/13",
        },
      ],
    },
    {
      period: "2024 — Now",
      role: "Product & mobile developer",
      organization: "Clearleaf & independent",
      summary: "End-to-end Android, web, and 3D visual explainer engineering.",
      highlights: [
        {
          text: "Vani (Clearleaf): Sanskrit Android app (1.5.0 under Play review)",
          href: "/my-projects/14",
        },
        {
          text: "Mirror Wallpapers & BidStrike: case studies",
          href: "/my-projects/11",
        },
        {
          text: "CruxLog: 3D medical & engineering explainers (@cruxlog / @cruxlogs)",
          href: "https://www.youtube.com/@cruxlog",
        },
      ],
    },
  ] satisfies ExperienceEntry[],
  education: [{ period: "2023", title: "BSc (CAS)", institution: "Panjab University" }],
  skills: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java", "SQL"] },
    {
      group: "Web & Mobile",
      items: [
        "React",
        "Next.js",
        "Astro",
        "React Native / Expo",
        "Android",
        "Tailwind CSS",
        "Accessibility",
      ],
    },
    {
      group: "Backend & Data",
      items: ["Node.js", "Express", "FastAPI", "Socket.io", "MongoDB", "Supabase / PostgreSQL"],
    },
    {
      group: "Testing & Delivery",
      items: [
        "Quality review",
        "Vitest",
        "Playwright",
        "GitHub Actions",
        "Cloudflare Workers",
        "Vercel",
      ],
    },
    {
      group: "Motion & AI",
      items: ["Three.js / WebGL2", "Remotion", "HyperFrames", "Gemini API", "OpenAI API"],
    },
  ],
} as const;
