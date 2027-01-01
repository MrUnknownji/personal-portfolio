import type { MetadataRoute } from "next";
import { selectedProjects } from "@/data/projects";
import { SITE_URL, absolute } from "@/lib/siteUrl";

// Only canonical HTML pages. Build time isn't a reliable content modification date.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: absolute("/my-projects") },
    { url: absolute("/quick") },
    { url: absolute("/motion") },
    ...selectedProjects.map(({ id }) => ({ url: absolute(`/my-projects/${id}`) })),
  ];
}
