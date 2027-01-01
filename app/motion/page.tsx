import { pageMetadata } from "@/lib/discovery";
import MotionTile from "@/components/lumen/MotionTile";
import { CRUXLOG_CHANNEL, motionChannel, motionInstagram, motionVideos } from "@/data/motion";

export const metadata = pageMetadata(
  "/motion",
  "CruxLog · 3D visual explainers",
  "Watch Sandeep Kumar’s 3D medical, biology and engineering explainers for CruxLog on YouTube (@cruxlog) and Instagram (@cruxlogs).",
);

export default function Motion() {
  return (
    <div className="ld-wrap ld-page">
      <header className="ld-page-head">
        <span className="ld-anno">CruxLog · Content creation &amp; motion</span>
        <h1>Visual explainers in motion.</h1>
        <p>
          {CRUXLOG_CHANNEL.summary}{" "}
          <a href={motionChannel} target="_blank" rel="noopener noreferrer">
            YouTube {CRUXLOG_CHANNEL.youtube.handle} <span aria-hidden="true">↗</span>
          </a>{" "}
          ·{" "}
          <a href={motionInstagram} target="_blank" rel="noopener noreferrer">
            Instagram {CRUXLOG_CHANNEL.instagram.handle} <span aria-hidden="true">↗</span>
          </a>
        </p>
      </header>
      <div className="ld-films">
        {motionVideos.map((video, index) => (
          <MotionTile key={video.id} {...video} index={index} />
        ))}
      </div>
    </div>
  );
}
