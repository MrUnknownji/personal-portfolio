"use client";

import { useEffect, useRef } from "react";

/** A display word drawn as a hairline outline, with its rendered width measured above it. */
export default function MeasuredWord({ word }: { word: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const readout = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    const label = readout.current;
    if (!el || !label) return;
    let last = 0;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth);
      if (next > 0 && next !== last) {
        last = next;
        label.textContent = `${next} px`;
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span className="ld-word ld-word-draft" ref={ref}>
      {[...word].map((letter, index) => (
        <span className="ld-ch" key={index} aria-hidden="true">
          {letter}
        </span>
      ))}
      <span className="ld-wdim" aria-hidden="true">
        <b ref={readout}>— px</b>
      </span>
    </span>
  );
}
