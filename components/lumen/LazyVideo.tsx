"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Defers a below-the-fold `<video>` poster fetch until the player approaches the viewport or
 * receives user focus, preventing browsers from requesting the raw poster at Medium priority
 * during initial LCP.
 */
export default function LazyVideo({
  src,
  poster,
  ariaLabel,
}: {
  src: string;
  poster?: string;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [showPoster, setShowPoster] = useState(false);

  useEffect(() => {
    if (!poster || showPoster) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShowPoster(true);
      return;
    }
    // Observe the enclosing study block when present: Chromium skips painting/observing
    // descendants inside a `content-visibility: auto` subtree until the host itself nears view.
    const target = el.closest(".ld-study-block") ?? el;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShowPoster(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [poster, showPoster]);

  return (
    <video
      ref={ref}
      controls
      playsInline
      preload="none"
      poster={showPoster ? poster : undefined}
      aria-label={ariaLabel}
      onFocus={() => setShowPoster(true)}
      onPointerEnter={() => setShowPoster(true)}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
