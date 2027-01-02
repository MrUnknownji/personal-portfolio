import { JsonLd, pageMetadata, person, website } from "@/lib/discovery";
import { absolute } from "@/lib/siteUrl";
import { preconnect } from "react-dom";
import ProjectIndex from "@/components/lumen/ProjectIndex";
import { selectedProjects, toProjectSummary } from "@/data/projects";

export const metadata = pageMetadata(
  "/my-projects",
  "Web, Android & AI project case studies",
  "Explore Sandeep Kumar’s projects, from an offline Android learning app to real-time auctions. Check implementation decisions, demos and available source code.",
);

const collection = {
  "@type": "CollectionPage",
  url: absolute("/my-projects"),
  name: "Selected work",
  author: person,
  isPartOf: { "@id": website["@id"] },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: selectedProjects.map(({ id, title }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        "@id": absolute(`/my-projects/${id}#work`),
        name: title,
        url: absolute(`/my-projects/${id}`),
      },
    })),
  },
};

const projects = selectedProjects.map(toProjectSummary);

export default function Projects() {
  preconnect("https://res.cloudinary.com");
  return (
    <div className="ld-wrap ld-page">
      <JsonLd graph={[collection]} />
      <header className="ld-page-head">
        <span className="ld-anno">
          Drawing register · {String(projects.length).padStart(2, "0")} sheets
        </span>
        <h1>Selected work.</h1>
        <p>
          {projects.length} projects across web, mobile, and product systems. Open one to see the
          product, the decisions, and the source behind it.
        </p>
      </header>
      <ProjectIndex projects={projects} />
    </div>
  );
}
