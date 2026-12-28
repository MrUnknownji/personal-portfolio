"use client";

import { useEffect, useState } from "react";
import PrefetchLink from "./PrefetchLink";

type RailProject = {
  id: number;
  title: string;
  category: string;
};

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Sticky project index rail. Uses an IntersectionObserver (fires only when the active card changes)
 * instead of per-frame scroll-driven CSS custom properties, keeping desktop #work scrolling at 60 FPS.
 */
export default function WorkRail({
  projects,
  totalCount,
}: {
  projects: RailProject[];
  totalCount: number;
}) {
  const [activeId, setActiveId] = useState<string>(projects[0] ? `ld-sheet-${projects[0].id}` : "");

  useEffect(() => {
    const ids = [...projects.map((p) => `ld-sheet-${p.id}`), "ld-cruxlog"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [projects]);

  return (
    <nav className="ld-work-rail" aria-label="Featured projects">
      <span className="ld-anno">Featured · {pad(projects.length)}</span>
      <ol>
        {projects.map((project, index) => {
          const targetId = `ld-sheet-${project.id}`;
          return (
            <li key={project.id} data-active={activeId === targetId ? "true" : undefined}>
              <a href={`#${targetId}`} aria-current={activeId === targetId ? "true" : undefined}>
                <span className="ld-rail-num">{pad(index + 1)}</span>
                <span className="ld-rail-name">{project.title}</span>
                <span className="ld-anno">{project.category}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <a
        className="ld-rail-extra"
        href="#ld-cruxlog"
        data-active={activeId === "ld-cruxlog" ? "true" : undefined}
      >
        <span className="ld-rail-num">05</span>
        <span className="ld-rail-name">CruxLog</span>
        <span className="ld-anno">YouTube &amp; IG</span>
      </a>
      <PrefetchLink className="ld-link-strong" href="/my-projects">
        All {totalCount} projects <span aria-hidden="true">→</span>
      </PrefetchLink>
    </nav>
  );
}
