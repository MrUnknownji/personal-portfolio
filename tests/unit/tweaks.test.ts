import { describe, expect, it } from "vitest";
import {
  ACCENT,
  DEFAULTS,
  EARLY_SCRIPT,
  SITE_LOOK,
  accentInkDark,
  compile,
  onAccent,
  sanitize,
} from "@/components/lumen/tweaks";

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const contrast = (a: string, b: string) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

describe("tweaks", () => {
  it("ships the chosen look on top of the stylesheet's own values", () => {
    expect(SITE_LOOK).toEqual({
      accent: "#7fe3b4",
      surface: "flat",
      lines: "ruled",
      cursor: "dot",
    });
    const { a, v } = compile(DEFAULTS);
    expect(a).toEqual({
      "data-ldt-surface": "flat",
      "data-ldt-lines": "ruled",
      "data-ldt-cursor": "dot",
    });
    expect(v["--ldt-accent"]).toBe("#7fe3b4");
    expect(v["--ldt-accent-ink-dark"]).toBe("#7fe3b4");
    expect(v["--ldt-on-accent"]).toBe("#15170f");
  });

  it("picks WCAG AA (>= 4.5:1) foregrounds for light, mid-tone, and dark accents", () => {
    expect(onAccent("#7fe3b4")).toBe("#15170f");
    expect(onAccent(ACCENT)).toBe("#15170f");
    expect(onAccent("#3b82f6")).toBe("#15170f");
    expect(onAccent("#10b981")).toBe("#15170f");
    expect(onAccent("#1e3a8a")).toBe("#fbfcf7");

    for (const hex of [
      "#7fe3b4",
      ACCENT,
      "#f2f2ee",
      "#3b82f6",
      "#10b981",
      "#d97706",
      "#2563eb",
      "#dc2626",
      "#1e3a8a",
      "#4c1d95",
      "#000000",
    ]) {
      expect(contrast(hex, onAccent(hex))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("emits high-contrast --ldt-accent-ink-dark for dark accents while keeping defaults untouched", () => {
    expect(accentInkDark("#7fe3b4")).toBe("#7fe3b4");
    expect(accentInkDark(ACCENT)).toBe(ACCENT);
    expect(compile(DEFAULTS).v["--ldt-accent-ink-dark"]).toBe("#7fe3b4");

    for (const hex of ["#1e3a8a", "#000000", "#7f1d1d", "#3b82f6"]) {
      const darkInk = compile({ ...DEFAULTS, accent: hex }).v["--ldt-accent-ink-dark"];
      expect(darkInk).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrast(darkInk, "#262923")).toBeGreaterThanOrEqual(4.5);
      expect(contrast(darkInk, "#1d1f1b")).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps only known keys and values a control accepts", () => {
    expect(
      sanitize({
        accent: "#FF9A7D",
        surface: "outline",
        work: "<script>",
        max: 99999,
        rail: "yes",
        theme: "dark",
        unknown: 1,
      }),
    ).toEqual({ accent: "#ff9a7d", surface: "outline", max: 1760 });
    expect(sanitize(null)).toEqual({});
    expect(sanitize("nope")).toEqual({});
  });

  it("applies a saved look before paint, and only safe names and values", () => {
    const writes: string[] = [];
    const root = {
      attributes: [{ name: "data-ldt-surface" }],
      style: Object.assign(["--ldt-accent"], {
        removeProperty: (name: string) => writes.push(`-${name}`),
        setProperty: (name: string, value: string) => writes.push(`${name}=${value}`),
      }),
      removeAttribute: (name: string) => writes.push(`-${name}`),
      setAttribute: (name: string, value: string) => writes.push(`${name}=${value}`),
    };
    const saved = JSON.stringify({
      out: {
        v: {
          "--ldt-accent": "#8ecbff",
          "--ldt-accent-ink-dark": "#8191bd",
          "--ldt-x": "url(javascript:1)",
        },
        a: { "data-ldt-work": "list", onclick: "alert(1)" },
      },
    });
    new Function("localStorage", "document", EARLY_SCRIPT)(
      { getItem: () => saved },
      { documentElement: root },
    );
    expect(writes).toEqual([
      "-data-ldt-surface",
      "---ldt-accent",
      "--ldt-accent=#8ecbff",
      "--ldt-accent-ink-dark=#8191bd",
      "data-ldt-work=list",
    ]);
  });
});
