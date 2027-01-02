// Career facts shown across the home page, /quick, the résumé PDF,
// /resume.json, /llms-full.txt, and structured data. Single source of truth
// synchronized with the approved V5 résumé.

export type ExperienceEntry = {
  period: string;
  role: string;
  /** Optional tenure/progression note (avoids overlapping historical role dates). */
  roleNote?: string;
  organization: string;
  summary: string;
  highlights: { text: string; href?: string }[];
  /** The main employer, shown as "Currently" in the home hero. Exactly one entry. */
  current?: { label: string };
};

export const PROFILE = {
  headline:
    "Full-stack software engineer shipping production web applications, Android products, and code-driven motion pipelines.",
  resumeSubtitle: "Software Development | Full-Stack Web, Android & AI Integration",
  aboutSummary:
    "Assistant System Engineer with over two years at TCS and a prior software development internship. Independently builds web and Android products spanning architecture, API integration, testing and deployment, with a focus on full-stack, frontend and AI-enabled product engineering.",
  location: "Punjab, India",
  openTo: "Full-stack & frontend roles · select client builds",
  resumePath: "/sandeep-kumar-resume.pdf",
  experience: [
    {
      period: "Nov 2024 — Now",
      role: "Assistant System Engineer",
      roleNote:
        "Assistant System Engineer (Nov 2026–Present); previously Analyst and Graduate Trainee.",
      organization: "Tata Consultancy Services (TCS)",
      summary:
        "Work in a team on real-world geospatial road-mapping data for autonomous-vehicle projects, maintaining precision, project specifications and quality standards while meeting delivery deadlines.",
      highlights: [],
      current: { label: "Assistant System Engineer at TCS" },
    },
    {
      period: "May 2024 — Aug 2024",
      role: "Software Developer Intern",
      organization: "PiZone Infotech Solution Pvt Ltd",
      summary: "Sri Ganganagar, Rajasthan — Software development internship; TypeScript.",
      highlights: [],
    },
    {
      period: "Oct 2026 — Now",
      role: "Website & Motion Pipeline Developer",
      organization: "FrameRelay Studio",
      summary:
        "Built and operate the production Astro/TypeScript site with four adaptive WebGL2 quality tiers and accessible fallbacks; developed a 23-composition, multi-format motion pipeline with automated tests (founded by Sunil Kumar).",
      highlights: [
        {
          text: "framerelaystudio.com · Astro, WebGL2, 23 Remotion compositions",
          href: "/my-projects/13",
        },
      ],
    },
    {
      period: "2024 — Now",
      role: "Independent Web & Android Developer",
      organization: "Clearleaf & independent",
      summary:
        "Independently builds web and Android products spanning architecture, API integration, testing, deployment, and 3D visual explainers.",
      highlights: [
        {
          text: "Vani (Clearleaf): Sanskrit Android app (1.5.0 live on Google Play)",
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
  education: [
    {
      period: "2023",
      title: "B.Sc. (CAS)",
      institution: "DAV College Abohar, Panjab University",
    },
  ],
  skills: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java", "SQL"] },
    {
      group: "Web & Mobile",
      items: [
        "React",
        "Next.js",
        "Angular",
        "Astro",
        "Vite",
        "HTML/CSS",
        "Tailwind CSS",
        "React Native/Expo",
        "native Android",
        "responsive UI",
        "accessibility",
      ],
    },
    {
      group: "Backend & Data",
      items: [
        "REST APIs",
        "WebSockets",
        "API integration",
        "Node.js",
        "Express",
        "FastAPI",
        "PostgreSQL",
        "MongoDB",
        "Supabase",
        "authentication",
        "payments",
        "offline caching and sync",
      ],
    },
    {
      group: "AI & Interactive Media",
      items: [
        "LLM/multimodal API integration (e.g., Gemini, OpenAI)",
        "agent development and evaluation",
        "browser graphics",
        "Three.js/WebGL2",
        "code-driven motion (Remotion, HyperFrames, GSAP)",
      ],
    },
    {
      group: "Engineering & Delivery",
      items: [
        "Git",
        "automated unit/E2E testing",
        "Vitest",
        "Playwright",
        "GitHub Actions",
        "CI/CD",
        "deployment (Vercel, Cloudflare)",
        "input validation and security controls",
      ],
    },
  ],
} as const;

export const currentJob = PROFILE.experience.find((entry) => entry.current !== undefined)!;
