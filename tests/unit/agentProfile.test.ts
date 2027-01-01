import { describe, expect, it, vi } from "vitest";
import { PROFILE } from "@/data/profile";
import { selectedProjects } from "@/data/projects";
import { SITE_CONFIG } from "@/data/site";
import { jsonResume, llmsFull, llmsIndex, projectEvidence } from "@/lib/agentProfile";

describe("the portfolio for AI agents", () => {
  it("llms.txt follows the convention: a title, a summary quote, and link sections", () => {
    const text = llmsIndex();
    expect(text.startsWith(`# ${SITE_CONFIG.name}\n\n> `)).toBe(true);
    expect(text).toContain("/llms-full.txt");
    for (const project of selectedProjects) expect(text).toContain(`[${project.title}](`);
  });

  it("the full profile carries every job, project, and fact the site shows", () => {
    const text = llmsFull();
    for (const entry of PROFILE.experience) expect(text).toContain(entry.organization);
    for (const project of selectedProjects) {
      expect(text).toContain(`### ${project.title}`);
      for (const fact of project.facts ?? []) expect(text).toContain(`${fact.value} ${fact.label}`);
    }
    expect(text).toContain(SITE_CONFIG.email);
  });

  it("links every project to the same evidence and separates public code from private work", () => {
    const resume = jsonResume();
    expect(resume.basics.label).toBe("Assistant System Engineer at TCS");
    expect(llmsIndex()).toContain("/projects.json");
    expect(llmsIndex()).not.toContain("8 shipped projects");
    const evidence = projectEvidence();
    expect(evidence.projects).toHaveLength(selectedProjects.length);
    for (const [index, project] of evidence.projects.entries()) {
      const original = selectedProjects[index];
      expect(project.url).toBe(`${evidence.portfolio}/my-projects/${original.id}`);
      expect(resume.projects[index].url).toBe(project.url);
      expect(project.figures?.items).toEqual(original.facts);
      expect(project.contribution).toBeTruthy();
      expect(llmsFull()).toContain(project.evidence?.url);
      if (original.githubLink) {
        expect(project.source.repository).toBe(original.githubLink);
        for (const file of project.source.files ?? []) expect(llmsFull()).toContain(file.url);
      } else {
        expect(project.source).toEqual({ note: original.sourceNote });
        expect(project.source.note).toMatch(/private/i);
      }
    }
  });

  it("keeps production citations and suppresses indexing across preview responses", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.com");
    vi.resetModules();
    try {
      const { SITE_URL } = await import("@/lib/siteUrl");
      const { pageMetadata } = await import("@/lib/discovery");
      const { default: config } = await import("../../next.config.mjs");
      expect(SITE_URL).toBe("https://sandeep-portfolio-nu.vercel.app");
      expect(pageMetadata("/", "Profile", "About").robots).toMatchObject({ index: false });
      const headers = await config.headers();
      expect(headers.find(({ source }) => source === "/:path*")?.headers).toContainEqual({
        key: "X-Robots-Tag",
        value: "noindex",
      });
      expect(JSON.stringify(headers)).not.toContain("index, follow");
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("resume.json uses ISO dates and leaves ongoing jobs open-ended", () => {
    const resume = jsonResume();
    for (const job of resume.work) {
      expect(job.startDate).toMatch(/^\d{4}(-\d{2})?$/);
      if ("endDate" in job) expect(job.endDate).toMatch(/^\d{4}(-\d{2})?$/);
    }
    const ongoing = PROFILE.experience.filter((entry) => /Now$/.test(entry.period)).length;
    expect(resume.work.filter((job) => !("endDate" in job)).length).toBe(ongoing);
    expect(resume.projects).toHaveLength(selectedProjects.length);
  });
});
