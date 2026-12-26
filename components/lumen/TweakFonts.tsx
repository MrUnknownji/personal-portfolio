"use client";

import { useEffect } from "react";
import localFont from "next/font/local";
import {
  Bricolage_Grotesque,
  DM_Sans,
  Figtree,
  Fraunces,
  IBM_Plex_Sans,
  JetBrains_Mono,
  Space_Grotesk,
  Unbounded,
} from "next/font/google";

// Variable weight axis (500..700) for Fredoka when the visitor adjusts Display Weight in Tweaks.
const fredokaWeights = localFont({
  src: "../../app/fonts/fredoka-weights.woff2",
  weight: "500 700",
  preload: false,
  display: "swap",
  variable: "--ld-font-display-weights",
});

// Alternates for the tweak panel, self-hosted at build time and loaded only when the tweak panel
// opens or a visitor has saved an alternate font tweak.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--ldf-bricolage",
});
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  preload: false,
  display: "swap",
  variable: "--ldf-fraunces",
});
const space = Space_Grotesk({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--ldf-space",
});
const unbounded = Unbounded({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--ldf-unbounded",
});
const dm = DM_Sans({ subsets: ["latin"], preload: false, display: "swap", variable: "--ldf-dm" });
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  preload: false,
  display: "swap",
  variable: "--ldf-plex",
});
const figtree = Figtree({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--ldf-figtree",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--ldf-mono",
});

const fontClasses = [
  fredokaWeights,
  bricolage,
  fraunces,
  space,
  unbounded,
  dm,
  plex,
  figtree,
  mono,
].map((font) => font.variable);

/** Attaches the alternate font CSS variables to `.ld` once loaded on demand. */
export default function TweakFonts() {
  useEffect(() => {
    const root = document.querySelector(".ld");
    if (!root) return;
    root.classList.add(...fontClasses);
  }, []);
  return null;
}
