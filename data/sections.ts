// Copy shared by the home page and supporting views.

export const profileRoles = [
  {
    name: "Full-stack web",
    detail: "Next.js · Astro · APIs",
    href: "#work",
    preview: "full",
  },
  {
    name: "Android & mobile",
    detail: "Vani · Mirror · Expo ↗",
    href: "/my-projects/14",
    preview: "mobile",
  },
  {
    name: "Real-time & AI systems",
    detail: "Socket.io · FastAPI · Supabase ↗",
    href: "/my-projects/9",
    preview: "systems",
  },
  {
    name: "Programmatic motion",
    detail: "FrameRelay · CruxLog ▣",
    href: "/motion",
    preview: "video",
  },
] as const;

export const buildStages = [
  // Practices rather than tools: every case study records its constraints and trade-offs.
  { title: "Scope", note: "Define constraints early.", tools: ["Constraints", "Trade-offs"] },
  {
    title: "Interface",
    note: "Ship fast, accessible UI.",
    tools: ["Next.js", "Astro", "TypeScript"],
  },
  {
    title: "Mobile & Motion",
    note: "Offline-first and frame-accurate.",
    tools: ["React Native", "Android", "Remotion"],
  },
  {
    title: "Systems",
    note: "Keep state authoritative.",
    tools: ["Socket.io", "MongoDB", "Supabase"],
  },
  {
    title: "Verification",
    note: "Guard behavior in CI.",
    tools: ["Playwright", "Vitest", "Lighthouse CI"],
  },
] as const;
