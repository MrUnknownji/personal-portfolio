import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/lumen/SiteFooter";
import SiteHeader from "@/components/lumen/SiteHeader";
import { DEFAULTS, EARLY_SCRIPT, compile } from "@/components/lumen/tweaks";
import { CREDENTIAL_PROFILES, CREDENTIALS } from "@/data/credentials";
import { PROFILE } from "@/data/profile";
import { SITE_CONFIG } from "@/data/site";
import { SOCIAL_PROFILES } from "@/data/social";
import { SITE_URL, absolute } from "@/lib/siteUrl";
import "./lumen.css";

// The two faces every page uses, self-hosted, subsetted to rendered characters, and instanced to
// the exact axes/weights each role needs (see app/fonts/README.md). Each uses a cross-platform
// metric-matched fallback in lumen.css so real-network font swaps never reflow the hero.
const display = localFont({
  src: "./fonts/fredoka-display.woff2",
  weight: "600",
  variable: "--ld-font-display",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ld-display-fallback", "ui-rounded", "system-ui", "sans-serif"],
});
const displayName = localFont({
  src: "./fonts/fredoka-name.woff2",
  weight: "500 700",
  declarations: [{ prop: "font-stretch", value: "94% 125%" }],
  variable: "--ld-font-display-ch",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ld-name-fallback", "ui-rounded", "system-ui", "sans-serif"],
});
const text = localFont({
  src: "./fonts/instrument-sans-text.woff2",
  weight: "400 700",
  variable: "--ld-font-text",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ld-text-fallback", "Helvetica Neue", "Arial", "system-ui", "sans-serif"],
});
const anno = localFont({
  src: "./fonts/instrument-sans-anno.woff2",
  weight: "600",
  variable: "--ld-font-anno",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ld-anno-fallback", "Arial", "system-ui", "sans-serif"],
});

const title = `${SITE_CONFIG.name} · Full-stack software engineer`;
const description = `${SITE_CONFIG.name} is a full-stack software engineer in ${PROFILE.location} building production web applications, Android products, and code-driven motion systems.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s · ${SITE_CONFIG.name}` },
  description,
  applicationName: `${SITE_CONFIG.name} portfolio`,
  authors: [{ name: SITE_CONFIG.name, url: SITE_URL }],
  creator: SITE_CONFIG.name,
  keywords: [
    SITE_CONFIG.name,
    "full-stack developer",
    "frontend developer",
    "React",
    "Next.js",
    "TypeScript",
    "React Native",
    "Node.js",
    "portfolio",
    "India",
  ],
  // Machine-readable copies of the portfolio, for AI agents and applicant-tracking tools.
  alternates: {
    canonical: "/",
    types: { "text/markdown": "/llms-full.txt", "application/json": "/resume.json" },
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: `${SITE_CONFIG.name} portfolio`,
    locale: "en_IN",
    type: "profile",
    firstName: SITE_CONFIG.firstName,
    lastName: SITE_CONFIG.name.split(" ").slice(1).join(" "),
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: `@${SOCIAL_PROFILES.twitter.username}`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: { icon: "/favicon.svg", apple: "/apple-icon", shortcut: "/favicon.svg" },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ECEEE7" },
    { media: "(prefers-color-scheme: dark)", color: "#1D1F1B" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("ld-theme");if(t==="dark"||t==="light")document.documentElement.dataset.ldTheme=t}catch(e){}`;
// The site's chosen look, written on <html> by the server so it is there before the first paint.
const initial = compile(DEFAULTS);

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: `${SITE_CONFIG.name} portfolio`,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_CONFIG.name,
      givenName: SITE_CONFIG.firstName,
      familyName: SITE_CONFIG.name.split(" ").slice(1).join(" "),
      jobTitle: "Assistant System Engineer · Full-stack software engineer",
      description: PROFILE.aboutSummary,
      url: SITE_URL,
      hasOccupation: {
        "@type": "Occupation",
        name: SITE_CONFIG.role,
        occupationLocation: { "@type": "Country", name: "India" },
        skills: PROFILE.skills.flatMap((skill) => skill.items).join(", "),
      },
      seeks: { "@type": "Demand", name: PROFILE.openTo },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "recruiting",
        email: SITE_CONFIG.email,
        url: absolute("/#contact"),
      },
      subjectOf: [
        {
          "@type": "DigitalDocument",
          name: `${SITE_CONFIG.name} résumé (PDF)`,
          url: absolute(PROFILE.resumePath),
          encodingFormat: "application/pdf",
        },
        {
          "@type": "DigitalDocument",
          name: `${SITE_CONFIG.name} résumé (JSON Resume)`,
          url: absolute("/resume.json"),
          encodingFormat: "application/json",
        },
        {
          "@type": "DigitalDocument",
          name: `${SITE_CONFIG.name} portfolio for AI agents (Markdown)`,
          url: absolute("/llms-full.txt"),
          encodingFormat: "text/markdown",
        },
      ],
      image: absolute("/images/sandeep-cutout-640.webp"),
      email: `mailto:${SITE_CONFIG.email}`,
      worksFor: [{ "@type": "Organization", name: "Tata Consultancy Services (TCS)" }],
      hasCredential: CREDENTIALS.map((credential) => ({
        "@type": "EducationalOccupationalCredential",
        name: credential.title,
        url: credential.verifyUrl,
        recognizedBy: { "@type": "Organization", name: credential.issuer },
      })),
      alumniOf: PROFILE.education.map((entry) => ({
        "@type": "CollegeOrUniversity",
        name: entry.institution,
      })),
      address: { "@type": "PostalAddress", addressRegion: "Punjab", addressCountry: "IN" },
      knowsAbout: PROFILE.skills.flatMap((skill) => skill.items),
      sameAs: [
        SOCIAL_PROFILES.github.href,
        SOCIAL_PROFILES.linkedin.href,
        SOCIAL_PROFILES.twitter.href,
        SOCIAL_PROFILES.cruxlogYouTube.href,
        SOCIAL_PROFILES.cruxlogInstagram.href,
        CREDENTIAL_PROFILES.credly.href,
        CREDENTIAL_PROFILES.accredible.href,
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      {...initial.a}
      style={initial.v}
    >
      <body id="top">
        <div
          className={`ld ${display.variable} ${displayName.variable} ${text.variable} ${anno.variable}`}
        >
          <script dangerouslySetInnerHTML={{ __html: themeScript + EARLY_SCRIPT }} />
          <script
            type="application/ld+json"
            // "<" is escaped so no string in the data can close the script element.
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
            }}
          />
          <a className="ld-skip" href="#ld-main">
            Skip to content
          </a>
          <SiteHeader />
          <main id="ld-main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
