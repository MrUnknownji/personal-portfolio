"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Click-to-play video player for case studies. Renders only a lightweight responsive poster until
 * the visitor explicitly clicks Play, preventing eager video downloads or autoplay on arrival.
 */
export default function LazyVideo({
  src,
  poster,
  ariaLabel,
  ctaLabel = "Play film",
}: {
  src: string;
  poster?: string;
  ariaLabel: string;
  ctaLabel?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const video = videoRef.current;
    if (!video) return;
    video.focus();
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Native controls remain visible if playback is blocked by browser policy.
      });
    }
  }, [playing]);

  return (
    <div className="ld-film-stage">
      {playing || !poster ? (
        <video
          ref={videoRef}
          tabIndex={0}
          controls
          playsInline
          preload={playing ? "metadata" : "none"}
          poster={poster}
          aria-label={ariaLabel}
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : (
        <button
          type="button"
          className="ld-film-poster-btn"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${ariaLabel}`}
        >
          <Image src={poster} alt="" fill sizes="(max-width: 760px) calc(100vw - 48px), 860px" />
          <span className="ld-film-play">{ctaLabel}</span>
        </button>
      )}
    </div>
  );
}
