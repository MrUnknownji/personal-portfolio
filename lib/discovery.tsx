import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/site";
import { SOCIAL_PROFILES } from "@/data/social";
import { absolute, SITE_URL } from "@/lib/siteUrl";

export const person = {
  "@type": "Person",
  "@id": absolute("/#person"),
  name: SITE_CONFIG.name,
  url: SITE_URL,
};

export const website = {
  "@type": "WebSite",
  "@id": absolute("/#website"),
  name: `${SITE_CONFIG.name} portfolio`,
  url: SITE_URL,
  inLanguage: "en",
  publisher: { "@id": person["@id"] },
};

// Next replaces nested metadata per segment. Build both share cards from the page
// itself and leave image selection to the colocated opengraph-image routes.
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const profile = path === "/" || path === "/quick";
  const fullTitle = path === "/" ? title : `${title} · ${SITE_CONFIG.name}`;
  return {
    title: fullTitle,
    description,
    robots:
      process.env.VERCEL_ENV === "preview"
        ? { index: false, follow: true }
        : {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-image-preview": "large",
              "max-snippet": -1,
            },
          },
    alternates: {
      canonical: path,
      types: profile
        ? { "text/markdown": "/llms-full.txt", "application/json": "/resume.json" }
        : path === "/my-projects"
          ? { "application/json": "/projects.json" }
          : undefined,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: website.name,
      // Replacing openGraph also drops the parent image on pages without their own.
      ...(["/quick", "/my-projects", "/motion"].includes(path) && {
        images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_CONFIG.name }],
      }),
      locale: "en_IN",
      ...(profile
        ? {
            type: "profile",
            firstName: SITE_CONFIG.firstName,
            lastName: SITE_CONFIG.name.split(" ").slice(1).join(" "),
          }
        : { type: path.startsWith("/my-projects/") ? "article" : "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: `@${SOCIAL_PROFILES.twitter.username}`,
    },
  };
}

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
