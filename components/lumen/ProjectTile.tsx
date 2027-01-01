import { memo } from "react";
import Image from "next/image";
import type { ProjectSummary } from "@/types/Project";
import PrefetchLink from "./PrefetchLink";
import { SoftLayers, softStyle } from "./Soft";

/** A project in the index: the whole tile opens the case study. */
const ProjectTile = memo(function ProjectTile({
  project,
  index,
}: {
  project: ProjectSummary;
  index: number;
}) {
  return (
    <PrefetchLink
      href={`/my-projects/${project.id}`}
      className="ld-tile-card ld-soft"
      style={softStyle("sheet")}
    >
      <SoftLayers sheen={false} />
      <span className="ld-tile-media">
        {/* The first tile is the largest paint on arrival; the rest load as they come into view. */}
        <Image
          src={project.image}
          alt=""
          fill
          style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
          sizes="(max-width: 700px) calc(100vw - 56px), (max-width: 1120px) calc(50vw - 65px), 380px"
          preload={index === 0}
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "low"}
        />
      </span>
      <span className="ld-tile-copy">
        <span className="ld-anno">
          Dwg {String(index + 1).padStart(2, "0")} · {project.category}
          {project.year ? ` · ${project.year}` : ""}
        </span>
        <strong>{project.title}</strong>
        <span className="ld-tile-text">{project.shortDescription}</span>
        <span className="ld-tile-stack">{project.technologies.slice(0, 4).join(" · ")}</span>
      </span>
    </PrefetchLink>
  );
});

export default ProjectTile;
