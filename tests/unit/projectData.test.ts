import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CRUXLOG_CHANNEL } from "@/data/motion";
import { selectedProjects } from "@/data/projects";
import { projectStories } from "@/data/projectStories";
import { jsonResume, llmsFull, llmsIndex } from "@/lib/agentProfile";

describe("selected project data", () => {
  it("has unique stable IDs and complete public summaries", () => {
    const ids = selectedProjects.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const project of selectedProjects) {
      expect(project.title.trim()).not.toBe("");
      expect(project.shortDescription.trim()).not.toBe("");
      expect(project.image).toMatch(/^(https:\/\/|\/images\/)/);
      expect(project.technologies.length).toBeGreaterThan(0);
    }
  });

  it("keeps exact featured order, retains OmniMart and YouTube Content OS, and excludes AudioVibes", () => {
    const featuredTitles = selectedProjects
      .filter((project) => project.showcaseVariant)
      .map((project) => project.title);
    expect(featuredTitles).toEqual(["FrameRelay Studio", "Vani", "Mirror Wallpapers", "BidStrike"]);

    const titles = selectedProjects.map((project) => project.title);
    expect(titles).toContain("OmniMart");
    expect(titles).toContain("YouTube Content OS");
    expect(titles.join(" ")).not.toMatch(/audio\s*vibes/i);
    expect(projectStories[1]).toBeUndefined();
    expect(llmsIndex()).not.toMatch(/audio\s*vibes/i);
    expect(llmsFull()).not.toMatch(/audio\s*vibes/i);
    expect(JSON.stringify(jsonResume())).not.toMatch(/audio\s*vibes/i);
  });

  it("preserves truthful FrameRelay founder attribution, Vani release status, and CruxLog links", () => {
    const framerelay = selectedProjects.find((project) => project.id === 13)!;
    expect(framerelay.longDescription).toMatch(/founded by Sunil Kumar/i);
    expect(framerelay.longDescription).toMatch(/not founder/i);

    const vani = selectedProjects.find((project) => project.id === 14)!;
    expect(vani.shortDescription).toMatch(/1\.5\.0.*under Google Play review/i);
    expect(vani.demoLink).toBeUndefined();
    expect(projectStories[14]?.gallery.some((g) => /1\.5\.0.*Play review/i.test(g.caption))).toBe(
      true,
    );
    expect(projectStories[14]?.gallery.some((g) => /locally tested/i.test(g.caption))).toBe(true);

    expect(CRUXLOG_CHANNEL.youtube.href).toBe("https://www.youtube.com/@cruxlog");
    expect(CRUXLOG_CHANNEL.instagram.href).toBe("https://www.instagram.com/cruxlogs/");
    expect(existsSync(join(process.cwd(), "public", CRUXLOG_CHANNEL.showcaseImage))).toBe(true);
  });

  it("ships every local image and film it references", () => {
    for (const project of selectedProjects) {
      const paths = [
        project.image,
        ...(project.gallery ?? []).map((item) => item.src),
        ...(project.showcaseFrames ?? []).map((frame) => frame.src),
        project.showcaseLoop?.src,
        project.showcaseLoop?.poster,
        ...(project.films ?? []).flatMap((film) => [film.src, film.poster]),
      ].filter((path): path is string => Boolean(path?.startsWith("/")));
      for (const path of paths) {
        expect(existsSync(join(process.cwd(), "public", path)), `${project.title}: ${path}`).toBe(
          true,
        );
      }
    }
  });

  it("gives every film-style showcase a loop to play", () => {
    for (const project of selectedProjects.filter((item) => item.showcaseVariant === "film")) {
      expect(project.showcaseLoop, project.title).toBeDefined();
    }
  });
});
