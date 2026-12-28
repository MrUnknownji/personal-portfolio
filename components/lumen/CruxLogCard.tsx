import Image from "next/image";
import { CRUXLOG_CHANNEL } from "@/data/motion";
import PrefetchLink from "./PrefetchLink";
import { SoftLayers, softStyle } from "./Soft";

/**
 * Prominent content-creator showcase card for CruxLog (YouTube @cruxlog & Instagram @cruxlogs).
 * Rendered inside #work directly after the four featured software sheets using the same Lumen
 * Draft dark-band surface without inflating the `.ld-sheet` count.
 */
export default function CruxLogCard() {
  return (
    <article
      id="ld-cruxlog"
      className="ld-creator-card ld-soft"
      style={softStyle("sheet", 6)}
      aria-labelledby="ld-cruxlog-title"
    >
      <SoftLayers sheen={false} />
      <figure className="ld-sheet-mat">
        <div className="ld-sheet-screen">
          <Image
            src={CRUXLOG_CHANNEL.showcaseImage}
            alt={CRUXLOG_CHANNEL.showcaseAlt}
            fill
            sizes="(max-width: 600px) calc(100vw - 84px), (max-width: 900px) 75vw, 590px"
            fetchPriority="low"
          />
        </div>
        <figcaption className="ld-sheet-cap ld-anno">
          <span>3D explainer frames</span>
          <span>
            {CRUXLOG_CHANNEL.youtube.handle} · {CRUXLOG_CHANNEL.instagram.handle}
          </span>
        </figcaption>
      </figure>
      <div className="ld-sheet-copy">
        <span className="ld-sheet-num" aria-hidden="true">
          05
        </span>
        <span className="ld-anno">Content creation · YouTube &amp; Instagram</span>
        <h3 id="ld-cruxlog-title">{CRUXLOG_CHANNEL.name}</h3>
        <p>{CRUXLOG_CHANNEL.summary}</p>
      </div>
      <div className="ld-sheet-foot">
        <ul className="ld-chips" aria-label="CruxLog focus">
          {CRUXLOG_CHANNEL.formats.map((format) => (
            <li className="ld-chip" key={format}>
              {format}
            </li>
          ))}
        </ul>
        <div className="ld-links">
          <a
            href={CRUXLOG_CHANNEL.youtube.href}
            target="_blank"
            rel="noopener noreferrer"
            className="ld-key ld-soft ld-key-signal ld-key-sm"
            style={softStyle("signal")}
          >
            <SoftLayers />
            <span>
              YouTube {CRUXLOG_CHANNEL.youtube.handle} <span aria-hidden="true">↗</span>
            </span>
          </a>
          <a
            href={CRUXLOG_CHANNEL.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className="ld-key ld-soft ld-key-sm"
            style={softStyle("key")}
          >
            <SoftLayers />
            <span>
              Instagram {CRUXLOG_CHANNEL.instagram.handle} <span aria-hidden="true">↗</span>
            </span>
          </a>
          <PrefetchLink href="/motion">
            Selected explainers <span aria-hidden="true">→</span>
          </PrefetchLink>
        </div>
      </div>
    </article>
  );
}
