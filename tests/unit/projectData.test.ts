import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CRUXLOG_CHANNEL } from "@/data/motion";
import { selectedProjects } from "@/data/projects";
import { projectStories } from "@/data/projectStories";
import { jsonResume, llmsFull, llmsIndex, projectEvidence } from "@/lib/agentProfile";

const CLOUDINARY_PREFIX = "https://res.cloudinary.com/dfwgprzxo/";

function dirSizeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    total += entry.isDirectory() ? dirSizeBytes(full) : statSync(full).size;
  }
  return total;
}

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
    const vaniPlayUrl = "https://play.google.com/store/apps/details?id=com.clearleaf.vani";
    expect(vani.shortDescription).toMatch(/1\.5\.0.*live on Google Play/i);
    expect(vani.demoLink).toBe(vaniPlayUrl);
    expect(vani.demoLabel).toBe("Google Play");
    expect(vani.sourceNote).toMatch(/private/i);
    expect(vani.sourceNote).toMatch(/1\.5\.0.*live on Google Play/i);
    expect(
      projectStories[14]?.gallery.some((g) => /1\.5\.0 \(Google Play\)/i.test(g.caption)),
    ).toBe(true);
    expect(projectStories[14]?.gallery.some((g) => /1\.6 \(preview\)/i.test(g.caption))).toBe(true);
    expect(llmsIndex()).toContain(vaniPlayUrl);
    expect(llmsFull()).toContain(vaniPlayUrl);
    expect(llmsFull()).not.toMatch(/under (?:Google )?Play review/i);
    expect(projectEvidence().projects.find((p) => p.name === "Vani")?.demo).toBe(vaniPlayUrl);

    expect(CRUXLOG_CHANNEL.youtube.href).toBe("https://www.youtube.com/@cruxlog");
    expect(CRUXLOG_CHANNEL.instagram.href).toBe("https://www.instagram.com/cruxlogs/");
    expect(CRUXLOG_CHANNEL.showcaseImage.startsWith(CLOUDINARY_PREFIX)).toBe(true);
    expect(CRUXLOG_CHANNEL.bannerImage.startsWith(CLOUDINARY_PREFIX)).toBe(true);

    // Vani has >=8 distinct real screenshots plus both official Clearleaf YouTube promo videos.
    expect(vani.gallery?.length ?? 0).toBeGreaterThanOrEqual(8);
    expect(projectStories[14]?.gallery.length ?? 0).toBeGreaterThanOrEqual(8);
    expect(vani.youtubeVideos?.map((v) => v.id)).toEqual(["ZLSmRtYZvCY", "OLAjrRgLqIc"]);
    expect(vani.youtubeVideos?.map((v) => v.language)).toEqual(["English", "Hindi"]);

    // FrameRelay uses the live homepage featured screenshot as its primary card/cover image
    // while retaining the 26s website showcase video and studio reel on Cloudinary.
    expect(framerelay.image).toContain("/portfolio/projects/framerelay/home-featured.webp");
    expect(framerelay.imagePosition).toBe("left top");
    expect(framerelay.films?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(framerelay.films?.[0]?.src).toContain("/portfolio/projects/framerelay/showcase.mp4");

    // BidStrike uses the refreshed Gavel Floor content-hashed CDN assets and honest scope facts.
    const bidstrike = selectedProjects.find((project) => project.id === 9)!;
    expect(bidstrike.image).toMatch(
      /\/portfolio\/projects\/bid-strike\/home-light-[0-9a-f]{8}\.webp$/,
    );
    expect(bidstrike.gallery?.length ?? 0).toBeGreaterThanOrEqual(6);
    expect(projectStories[9]?.gallery.length ?? 0).toBeGreaterThanOrEqual(6);
    expect(bidstrike.longDescription).toMatch(/test\/sandbox mode/i);
    expect(bidstrike.longDescription).toMatch(/isolated demo fixtures/i);
    expect(bidstrike.facts?.some((f) => f.value === "33" && /237 assertions/i.test(f.label))).toBe(
      true,
    );
    expect(bidstrike.facts?.some((f) => f.value === "47" && /routes/i.test(f.label))).toBe(true);
  });

  it("hosts all portfolio project media on Cloudinary CDN and keeps public/ lean", () => {
    for (const project of selectedProjects) {
      const urls = [
        project.image,
        ...(project.gallery ?? []).map((item) => item.src),
        ...(project.showcaseFrames ?? []).map((frame) => frame.src),
        project.showcaseLoop?.src,
        project.showcaseLoop?.poster,
        ...(project.films ?? []).flatMap((film) => [film.src, film.poster]),
      ].filter((url): url is string => Boolean(url));
      for (const url of urls) {
        expect(url.startsWith(CLOUDINARY_PREFIX), `${project.title}: ${url}`).toBe(true);
      }
    }

    // Heavy screenshots/video/audio folders must not be shipped inside public/.
    for (const removed of [
      "public/audio",
      "public/images/vani",
      "public/images/framerelay",
      "public/images/cruxlog",
      "public/images/portfolio",
      "public/images/sandeep-cutout-gray.png",
    ]) {
      expect(existsSync(join(process.cwd(), removed)), removed).toBe(false);
    }
    expect(dirSizeBytes(join(process.cwd(), "public"))).toBeLessThan(600_000);
  });

  it("gives every film-style showcase a loop to play", () => {
    for (const project of selectedProjects.filter((item) => item.showcaseVariant === "film")) {
      expect(project.showcaseLoop, project.title).toBeDefined();
    }
  });
});
