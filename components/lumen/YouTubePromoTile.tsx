"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ProjectYouTubeVideo } from "@/types/Project";
import { SoftLayers, softStyle } from "./Soft";

/**
 * Lightweight click-to-load YouTube promo card for case studies.
 * Renders a static poster + direct YouTube link until clicked, then mounts a privacy-enhanced
 * youtube-nocookie.com iframe (zero third-party embed requests on initial page load).
 */
export default function YouTubePromoTile({ video }: { video: ProjectYouTubeVideo }) {
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const poster = video.poster ?? `https://i.ytimg.com/vi/${video.id}/sddefault.jpg`;

  useEffect(() => {
    if (playing) iframeRef.current?.focus();
  }, [playing]);

  return (
    <article className="ld-film ld-soft" style={softStyle("sheet")}>
      <SoftLayers sheen={false} />
      <div className="ld-film-screen">
        {playing ? (
          <iframe
            ref={iframeRef}
            tabIndex={0}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={`${video.title} (${video.language})`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${video.language} video: ${video.title}`}
          >
            <Image
              src={poster}
              alt=""
              fill
              unoptimized
              fetchPriority="low"
              sizes="(max-width: 760px) calc(100vw - 56px), 420px"
            />
            <span className="ld-film-play">Play · {video.language}</span>
          </button>
        )}
      </div>
      <div className="ld-film-meta">
        <span className="ld-anno">
          {video.channel} · {video.language} · {video.duration}
        </span>
        <h3>{video.title}</h3>
        <p>{video.caption}</p>
        <a
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch on YouTube <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}
