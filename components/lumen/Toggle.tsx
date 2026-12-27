"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Spring } from "@/lib/lumen/springs";
import { haptic } from "./feedback";

// Matches .ld-drop-track (40px) minus .ld-drop-knob (18px) minus 2×3px inset, avoiding a forced
// synchronous layout read on mount or right after a theme attribute change.
const DEFAULT_TRAVEL = 16;

/**
 * The droplet switch: its knob travels on the snap spring and stretches with speed. With an
 * icon, the icon rides in the knob and the label is read by assistive tech only.
 */
export default function Toggle({
  label,
  checked,
  onChange,
  icon,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  icon?: ReactNode;
}) {
  const knob = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const spring = useRef<Spring | null>(null);
  const travel = useRef(DEFAULT_TRAVEL);
  const checkedRef = useRef(checked);
  const animatingRef = useRef(false);
  const initialized = useRef(false);

  useEffect(() => {
    checkedRef.current = checked;
  }, [checked]);

  useEffect(() => {
    const trackEl = track.current;
    if (!trackEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.borderBoxSize?.[0]?.inlineSize;
      if (width) {
        const nextTravel = Math.max(0, width - 24);
        if (nextTravel !== travel.current) {
          travel.current = nextTravel;
          const nextTarget = checkedRef.current ? nextTravel : 0;
          if (spring.current) {
            if (animatingRef.current) {
              spring.current.target = nextTarget;
            } else {
              spring.current.jump(nextTarget);
            }
          }
          if (!animatingRef.current && checkedRef.current && knob.current) {
            knob.current.style.transform = `translateX(${nextTravel.toFixed(2)}px) scale(1.000, 1.000)`;
          }
        }
      }
    });
    observer.observe(trackEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const knobEl = knob.current;
    if (!knobEl) return;
    const render = (x: number, v: number) => {
      const stretch = Math.min(0.55, Math.abs(v) / 650);
      knobEl.style.transform = `translateX(${x.toFixed(2)}px) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.45).toFixed(3)})`;
    };
    const currentTarget = () => (checked ? travel.current : 0);
    if (!initialized.current) {
      initialized.current = true;
      render(currentTarget(), 0);
      return;
    }
    let cancelled = false;
    let stop: (() => void) | undefined;
    void import("@/lib/lumen/springs")
      .then(({ animate, Spring: SpringCtor }) => {
        if (cancelled) return;
        const s = (spring.current ??= new SpringCtor(checked ? 0 : travel.current, "snap"));
        s.target = currentTarget();
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        animatingRef.current = true;
        stop = animate((dt) => {
          s.step(dt, reduced);
          if (s.resting) {
            s.jump(s.target);
            animatingRef.current = false;
          }
          render(s.x, s.v);
          return !s.resting;
        });
      })
      .catch(() => {
        // Offline or chunk load failure: snap visually to the latest target so knob and state stay synced.
        animatingRef.current = false;
        if (!cancelled) {
          const target = currentTarget();
          spring.current?.jump(target);
          render(target, 0);
        }
      });
    return () => {
      cancelled = true;
      animatingRef.current = false;
      stop?.();
    };
  }, [checked]);

  const warmSprings = () => {
    void import("@/lib/lumen/springs").catch(() => undefined);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={icon ? "ld-drop ld-drop-icon" : "ld-drop"}
      title={icon ? label : undefined}
      onPointerEnter={warmSprings}
      onFocus={warmSprings}
      onClick={() => {
        onChange(!checked);
        haptic(8);
      }}
    >
      <span className="ld-drop-track" ref={track} aria-hidden="true">
        <span className="ld-drop-knob" ref={knob}>
          {icon}
        </span>
      </span>
      <span className={icon ? "ld-sr-only" : "ld-drop-label"}>{label}</span>
    </button>
  );
}
