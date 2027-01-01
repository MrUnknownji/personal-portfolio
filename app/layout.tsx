import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/lumen/SiteFooter";
import SiteHeader from "@/components/lumen/SiteHeader";
import { DEFAULTS, EARLY_SCRIPT, compile } from "@/components/lumen/tweaks";
import { SITE_CONFIG } from "@/data/site";
import { SITE_URL } from "@/lib/siteUrl";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: `${SITE_CONFIG.name} portfolio`,
  authors: [{ name: SITE_CONFIG.name, url: SITE_URL }],
  creator: SITE_CONFIG.name,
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
