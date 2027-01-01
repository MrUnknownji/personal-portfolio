"use client";

import { useEffect, useRef, useState } from "react";
import CopyEmail from "./CopyEmail";
import { haptic } from "./feedback";
import { PaperLayers } from "./Paper";
import { SoftLayers, softStyle } from "./Soft";

const StitchNeedle = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {/* Sewing needle + looping thread stitch */}
    <path d="M18.8 5.2 9.4 14.6" />
    <ellipse cx="18.1" cy="5.9" rx="1.2" ry="0.6" transform="rotate(-45 18.1 5.9)" />
    <path d="M18.8 5.2c2.2 1.8 1.8 5.4-.8 7.4-2.5 1.9-5.9.9-7.8 2.8-1.4 1.4-1.8 3.1-4.8 3.1" />
    <path d="M4.2 14.8h2.6m2.8 0h2.6" strokeDasharray="2.2 2.2" />
  </svg>
);

const Scissors = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g className="ld-scissor-half ld-scissor-a">
      <circle cx="6" cy="6.5" r="2.8" />
      <path d="M8.4 8.2 21 16.6" />
    </g>
    <g className="ld-scissor-half ld-scissor-b">
      <circle cx="6" cy="17.5" r="2.8" />
      <path d="M8.4 15.8 21 7.4" />
    </g>
    <circle className="ld-scissor-pin" cx="12.2" cy="12" r="1.1" />
  </svg>
);

/**
 * A reply coupon with scissors on its dashed line. Drag the scissors along the line: they stay
 * exactly where you grabbed them, written straight to the transform on every pointer event with
 * no easing, so they never trail the cursor. A press without a drag, or Enter, cuts the whole line.
 * The address is readable and usable whether or not the slip is cut.
 */
export default function ReplySlip({
  email,
  openTo,
  location,
  role,
}: {
  email: string;
  openTo: string;
  location: string;
  role?: string;
}) {
  const line = useRef<HTMLDivElement>(null);
  const scissors = useRef<HTMLButtonElement>(null);
  const cutRef = useRef<HTMLSpanElement>(null);
  const replyLink = useRef<HTMLAnchorElement>(null);
  const grab = useRef<{ id: number; offset: number; startX: number } | null>(null);
  const at = useRef(0);
  const timerRef = useRef<number | null>(null);
  const [cutting, setCutting] = useState(false);
  const [stitching, setStitching] = useState(false);
  const [cut, setCut] = useState(false);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!cut) return;
    const active = document.activeElement;
    if (!active || active === document.body || active === scissors.current) {
      replyLink.current?.focus();
    }
  }, [cut]);

  const maxTravel = (el: HTMLDivElement) => Math.max(0, el.clientWidth - 48);

  const place = (p: number, animateBlades = false, fullCut = false) => {
    const el = line.current;
    if (!el || !scissors.current || !cutRef.current) return;
    const travel = maxTravel(el);
    at.current = p * travel;
    scissors.current.style.transform = `translate3d(${at.current}px, 0, 0)`;
    if (animateBlades) {
      const snip = Math.abs(Math.sin(at.current * 0.14)) * 16;
      scissors.current.style.setProperty("--snip", `${snip.toFixed(1)}deg`);
    }
    // Keep the slit end aligned pixel-for-pixel with the scissor blade pivot (left: 4px + center: 22px = 26px).
    const cutRatio = fullCut
      ? 1
      : p <= 0 || !el.clientWidth
        ? 0
        : Math.min(1, (at.current + 26) / el.clientWidth);
    cutRef.current.style.transform = `scaleX(${cutRatio})`;
  };
  const finish = () => {
    if (!scissors.current || !cutRef.current) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setStitching(false);
    setCutting(true);
    scissors.current.style.transition = "transform 0.42s ease-out";
    cutRef.current.style.transition = "transform 0.42s ease-out";
    place(1, false, true);
    haptic(12);
    timerRef.current = window.setTimeout(() => {
      setCutting(false);
      setCut(true);
      timerRef.current = null;
    }, 380);
  };
  const stitchBack = () => {
    if (!scissors.current || !cutRef.current) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setStitching(true);
    setCut(false);
    scissors.current.style.transition = "transform 0.42s ease-in-out";
    cutRef.current.style.transition = "transform 0.42s ease-in-out";
    scissors.current.style.setProperty("--snip", "0deg");
    place(0);
    haptic(8);
    timerRef.current = window.setTimeout(() => {
      setStitching(false);
      timerRef.current = null;
    }, 440);
  };

  return (
    <div className="ld-slip" data-cut={cut || undefined} data-stitching={stitching || undefined}>
      <div className="ld-slip-keep ld-paper">
        <PaperLayers seed={41} edges={{ top: 6, right: 2, left: 2 }} />
        {cut && (
          <button
            type="button"
            className="ld-slip-stitch"
            aria-label="Stitch the reply slip back together"
            title="Stitch back"
            onClick={stitchBack}
          >
            <StitchNeedle />
          </button>
        )}
        <span className="ld-anno">Open to</span>
        <p className="ld-slip-role">{openTo}</p>
        <p className="ld-slip-note">
          {role ? `${role}. ` : ""}Based in {location}. Email is the fastest way to reach me.
        </p>
        <span className="ld-status">
          <i aria-hidden="true" />
          Available for new roles
        </span>
      </div>
      <div className="ld-slip-line" ref={line}>
        <span className="ld-slip-cut" ref={cutRef} aria-hidden="true" />
        <button
          ref={scissors}
          type="button"
          className="ld-scissors"
          data-cutting={cutting || undefined}
          aria-label="Cut out the reply slip"
          disabled={cut}
          onClick={(event) => {
            // Keyboard activation cuts the whole line; pointer presses finish on pointer up.
            if (event.detail === 0) finish();
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const el = line.current;
            if (!el) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.style.transition = "none";
            if (cutRef.current) cutRef.current.style.transition = "none";
            const box = el.getBoundingClientRect();
            // Keep the grab point under the cursor instead of snapping the scissors to it.
            grab.current = {
              id: event.pointerId,
              offset: event.clientX - box.left - at.current,
              startX: event.clientX,
            };
          }}
          onPointerMove={(event) => {
            const g = grab.current;
            const el = line.current;
            if (!g || !el || g.id !== event.pointerId) return;
            const box = el.getBoundingClientRect();
            const travel = maxTravel(el);
            if (!travel) return;
            const x = Math.min(travel, Math.max(0, event.clientX - box.left - g.offset));
            place(x / travel, true);
          }}
          onPointerUp={(event) => {
            const g = grab.current;
            const el = line.current;
            if (!g || !el || g.id !== event.pointerId) return;
            const box = el.getBoundingClientRect();
            const travel = maxTravel(el);
            const p = travel ? (event.clientX - box.left - g.offset) / travel : 0;
            grab.current = null;
            if (p > 0.85 || Math.abs(event.clientX - g.startX) < 4) finish();
          }}
          onPointerCancel={() => {
            grab.current = null;
          }}
        >
          <Scissors />
        </button>
      </div>
      <div className="ld-slip-reply ld-paper">
        <PaperLayers seed={53} edges={{ right: 2, bottom: 7, left: 2 }} />
        <span className="ld-anno" aria-live="polite">
          {cut ? "Cut out. Now send it." : "Reply slip · cut along the line"}
        </span>
        <p className="ld-slip-to">
          <span>To</span>
          <a ref={replyLink} href={`mailto:${email}`}>
            {email}
          </a>
        </p>
        <div className="ld-actions">
          <a
            className="ld-key ld-soft ld-key-signal"
            style={softStyle("signal")}
            href={`mailto:${email}`}
          >
            <SoftLayers />
            <span>
              Write to me <span aria-hidden="true">→</span>
            </span>
          </a>
          <CopyEmail email={email} />
        </div>
      </div>
    </div>
  );
}
