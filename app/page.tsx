import { prefetchDNS, preload } from "react-dom";
import BuildMap from "@/components/lumen/BuildMap";
import ContactForm from "@/components/lumen/ContactForm";
import CopyEmail from "@/components/lumen/CopyEmail";
import CredentialShelf from "@/components/lumen/CredentialShelf";
import CruxLogCard from "@/components/lumen/CruxLogCard";
import LabStudies from "@/components/lumen/LabStudies";
import Letter from "@/components/lumen/Letter";
import MeasuredWord from "@/components/lumen/MeasuredWord";
import PinnedHead from "@/components/lumen/PinnedHead";
import PortraitPins from "@/components/lumen/PortraitPins";
import PrefetchLink from "@/components/lumen/PrefetchLink";
import ProjectSheet, { sheetTimeline } from "@/components/lumen/ProjectSheet";
import ReplySlip from "@/components/lumen/ReplySlip";
import { SoftLayers, softStyle } from "@/components/lumen/Soft";
import WorkRail from "@/components/lumen/WorkRail";
import { profileRoles } from "@/data/sections";
import { JsonLd, pageMetadata, person, website } from "@/lib/discovery";
import { CREDENTIALS, CREDENTIAL_PROFILES } from "@/data/credentials";
import { currentJob, PROFILE } from "@/data/profile";
import { selectedProjects } from "@/data/projects";
import { SITE_CONFIG } from "@/data/site";
import { SOCIAL_PROFILES } from "@/data/social";
import { SITE_URL, absolute } from "@/lib/siteUrl";
import type { ShowcaseProject } from "@/types/Project";

const featured = selectedProjects
  .filter((project) => project.showcaseVariant)
  .map((project): ShowcaseProject => {
    const {
      gallery: _gallery,
      caseStudy: _caseStudy,
      longDescription: _long,
      features: _features,
      films: _films,
      youtubeVideos: _youtubeVideos,
      ...rest
    } = project;
    return rest;
  });
const evidence = selectedProjects
  .filter((project) => project.showcaseVariant || project.category === "Engineering")
  .map(({ id, title, technologies }) => ({ id, title, technologies }));
const studio = PROFILE.experience.find((entry) => entry.organization === "FrameRelay Studio");
const PORTRAIT = {
  src: "/images/sandeep-cutout-640.webp",
  avifSrc: "/images/sandeep-cutout-640.avif",
  avifSrcSet: [360, 520, 640, 960].map((w) => `/images/sandeep-cutout-${w}.avif ${w}w`).join(", "),
  srcSet: [520, 640, 960].map((w) => `/images/sandeep-cutout-${w}.webp ${w}w`).join(", "),
  sizes: "(max-width: 435px) 72vw, (max-width: 860px) 260px, 340px",
};
const pad = (value: number) => String(value).padStart(2, "0");

/** Counted from the projects' own facts, so the summary never claims more than the sheets show. */
const testCount = selectedProjects
  .flatMap((project) => project.facts ?? [])
  .filter((fact) => /\btests?\b|test cases/i.test(fact.label) && /^\d+$/.test(fact.value))
  .reduce((sum, fact) => sum + Number(fact.value), 0);
const liveCount = selectedProjects.filter((project) => project.demoLink).length;

function SectionHead({
  sheet,
  id,
  title,
  children,
}: {
  sheet: string;
  id: string;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="ld-section-head">
      <span className="ld-anno">{sheet}</span>
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}

const title = `${SITE_CONFIG.name} · Full-stack, Android & AI developer`;
export const metadata = pageMetadata("/", title, SITE_CONFIG.description);

// Keep the full personal record on the page that actually displays it.
const profile = {
  ...person,
  givenName: SITE_CONFIG.firstName,
  familyName: SITE_CONFIG.name.split(" ").slice(1).join(" "),
  jobTitle: currentJob.role,
  description: PROFILE.aboutSummary,
  hasOccupation: {
    "@type": "Occupation",
    name: SITE_CONFIG.role,
    occupationLocation: { "@type": "Country", name: "India" },
    skills: PROFILE.skills.flatMap((skill) => skill.items).join(", "),
  },
  seeks: { "@type": "Demand", name: PROFILE.openTo },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "recruiting",
    email: SITE_CONFIG.email,
    url: absolute("/#contact"),
  },
  subjectOf: [
    {
      "@type": "DigitalDocument",
      name: `${SITE_CONFIG.name} résumé (PDF)`,
      url: absolute(PROFILE.resumePath),
      encodingFormat: "application/pdf",
    },
    {
      "@type": "DigitalDocument",
      name: `${SITE_CONFIG.name} résumé (JSON Resume)`,
      url: absolute("/resume.json"),
      encodingFormat: "application/json",
    },
    {
      "@type": "DigitalDocument",
      name: `${SITE_CONFIG.name} portfolio for AI agents (Markdown)`,
      url: absolute("/llms-full.txt"),
      encodingFormat: "text/markdown",
    },
  ],
  image: absolute("/images/sandeep-cutout-640.webp"),
  email: `mailto:${SITE_CONFIG.email}`,
  worksFor: [{ "@type": "Organization", name: currentJob.organization }],
  hasCredential: CREDENTIALS.map((credential) => ({
    "@type": "EducationalOccupationalCredential",
    name: credential.title,
    "@id": credential.verifyUrl,
    url: credential.verifyUrl,
    description: `Issued ${credential.issued} by ${credential.issuer}.`,
    publisher: { "@type": "Organization", name: credential.issuer },
  })),
  alumniOf: PROFILE.education.map((entry) => ({
    "@type": "CollegeOrUniversity",
    name: entry.institution,
  })),
  address: { "@type": "PostalAddress", addressRegion: "Punjab", addressCountry: "IN" },
  knowsAbout: PROFILE.skills.flatMap((skill) => skill.items),
  sameAs: [
    SOCIAL_PROFILES.github.href,
    SOCIAL_PROFILES.linkedin.href,
    SOCIAL_PROFILES.twitter.href,
    CREDENTIAL_PROFILES.credly.href,
    CREDENTIAL_PROFILES.accredible.href,
  ],
};
const profilePage = {
  "@type": "ProfilePage",
  "@id": absolute("/#profile"),
  url: SITE_URL,
  name: title,
  isPartOf: { "@id": website["@id"] },
  mainEntity: { "@id": person["@id"] },
  hasPart: featured.map(({ id, title }) => ({
    "@type": "CreativeWork",
    "@id": absolute(`/my-projects/${id}#work`),
    name: title,
    url: absolute(`/my-projects/${id}`),
  })),
};

export default function Home() {
  prefetchDNS("https://res.cloudinary.com");
  // The portrait is above the fold on desktop and tablet. On narrow phones the career summary
  // comes first, so don't compete with text and font requests for a portrait farther down the page.
  preload(PORTRAIT.avifSrc, {
    as: "image",
    type: "image/avif",
    imageSrcSet: PORTRAIT.avifSrcSet,
    imageSizes: PORTRAIT.sizes,
    fetchPriority: "high",
    media: "(min-width: 600px)",
  });
  return (
    <>
      <JsonLd graph={[website, profile, profilePage]} />
      <section className="ld-hero ld-wrap" aria-labelledby="ld-home-title">
        <div className="ld-hero-head">
          <span className="ld-anno">01 · Full-stack engineer · Web, Android &amp; Motion</span>
          <h1 id="ld-home-title" className="ld-display">
            <span className="ld-sr-only">{SITE_CONFIG.name}</span>
            <span className="ld-word" aria-hidden="true">
              {[...SITE_CONFIG.firstName].map((letter, index) => (
                <span className="ld-ch" key={index}>
                  {letter}
                </span>
              ))}
            </span>
            <MeasuredWord word="Kumar" />
          </h1>
        </div>
        <div className="ld-hero-body">
          <p className="ld-thesis">{PROFILE.headline}</p>
          <div className="ld-actions ld-hero-actions">
            <a className="ld-key ld-soft ld-key-signal" style={softStyle("signal")} href="#work">
              <SoftLayers />
              <span>
                Explore selected work <span aria-hidden="true">↓</span>
              </span>
            </a>
            <a className="ld-key ld-soft" style={softStyle("key")} href="#contact">
              <SoftLayers />
              <span>
                Contact / hire <span aria-hidden="true">→</span>
              </span>
            </a>
            <a
              className="ld-key ld-soft"
              style={softStyle("key")}
              href={PROFILE.resumePath}
              download
            >
              <SoftLayers />
              <span>
                Résumé PDF <span aria-hidden="true">↓</span>
              </span>
            </a>
            <CopyEmail email={SITE_CONFIG.email} />
            <div className="ld-hero-social">
              <a href={SOCIAL_PROFILES.github.href} target="_blank" rel="noopener noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href={SOCIAL_PROFILES.linkedin.href} target="_blank" rel="noopener noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a
                href={SOCIAL_PROFILES.cruxlogYouTube.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                CruxLog <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <dl className="ld-tblock">
            <div className="ld-tblock-wide">
              <dt className="ld-anno">Currently</dt>
              <dd>{currentJob.current.label}</dd>
            </div>
            <div className="ld-tblock-wide">
              <dt className="ld-anno">Open to</dt>
              <dd>{PROFILE.openTo}</dd>
            </div>
            <div>
              <dt className="ld-anno">Client &amp; studio</dt>
              <dd>
                <a href="https://framerelaystudio.com/" target="_blank" rel="noopener noreferrer">
                  {studio?.organization}
                </a>
              </dd>
            </div>
            <div>
              <dt className="ld-anno">Products &amp; channel</dt>
              <dd>
                <a href="#ld-sheet-14">Vani</a> · <a href="#ld-cruxlog">CruxLog</a>
              </dd>
            </div>
            <div>
              <dt className="ld-anno">Based in</dt>
              <dd>{PROFILE.location}</dd>
            </div>
          </dl>
        </div>
        <figure className="ld-portrait">
          <picture>
            {/* The browser picks by rendered width and pixel density: AVIF first, WebP fallback. */}
            <source type="image/avif" srcSet={PORTRAIT.avifSrcSet} sizes={PORTRAIT.sizes} />
            <img
              src={PORTRAIT.src}
              srcSet={PORTRAIT.srcSet}
              sizes={PORTRAIT.sizes}
              alt="Portrait of Sandeep Kumar"
              width={960}
              height={1193}
              fetchPriority="low"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <PortraitPins />
        </figure>
      </section>

      {/* Work sits on the light table: the one dark band, so the screens carry the page. */}
      <section id="work" className="ld-section ld-band" aria-labelledby="ld-work-title">
        <div className="ld-wrap">
          <PinnedHead>
            <SectionHead sheet="02 · Work" id="ld-work-title" title="Work that holds up.">
              Client delivery for FrameRelay Studio, Clearleaf Android products (Vani and Mirror
              Wallpapers), real-time web systems, and CruxLog visual explainers. Every figure is
              counted from the repository or live site.
            </SectionHead>
            <dl className="ld-facts ld-work-sum">
              <div>
                <dt>shipped &amp; active builds</dt>
                <dd>{selectedProjects.length}</dd>
              </div>
              <div>
                <dt>automated tests across repos</dt>
                <dd>{testCount}</dd>
              </div>
              <div>
                <dt>running live sites</dt>
                <dd>{liveCount}</dd>
              </div>
            </dl>
          </PinnedHead>
          <div
            className="ld-work"
            style={
              {
                timelineScope: featured.map((_, index) => sheetTimeline(index)).join(", "),
              } as React.CSSProperties
            }
          >
            <WorkRail
              projects={featured.map(({ id, title, category }) => ({ id, title, category }))}
              totalCount={selectedProjects.length}
            />
            <div className="ld-sheets">
              {featured.map((project, index) => (
                <ProjectSheet
                  key={project.id}
                  project={project}
                  index={index}
                  last={index === featured.length - 1}
                />
              ))}
            </div>
          </div>
          <CruxLogCard />
          <PrefetchLink className="ld-link-strong ld-more" href="/my-projects">
            Browse all {selectedProjects.length} projects <span aria-hidden="true">→</span>
          </PrefetchLink>
        </div>
      </section>

      <section
        id="about"
        className="ld-section ld-wrap ld-deferred"
        aria-labelledby="ld-about-title"
      >
        <SectionHead sheet="03 · About" id="ld-about-title" title="Built for production.">
          {PROFILE.aboutSummary}
        </SectionHead>
        <div className="ld-about">
          <div>
            <h3 className="ld-subhead">Experience</h3>
            <ol className="ld-revisions">
              {PROFILE.experience.map((entry) => (
                <li key={`${entry.role}-${entry.organization}`}>
                  <span className="ld-anno">{entry.period}</span>
                  <div>
                    <h4>
                      {entry.role}, {entry.organization}
                    </h4>
                    {"roleNote" in entry && entry.roleNote && (
                      <p className="ld-role-note">{entry.roleNote}</p>
                    )}
                    <p>{entry.summary}</p>
                    {entry.highlights.length > 0 && (
                      <ul>
                        {entry.highlights.map((highlight) => (
                          <li key={highlight.text}>
                            {highlight.href ? (
                              highlight.href.startsWith("/") ? (
                                <PrefetchLink href={highlight.href}>{highlight.text}</PrefetchLink>
                              ) : (
                                <a href={highlight.href} target="_blank" rel="noopener noreferrer">
                                  {highlight.text}
                                </a>
                              )
                            ) : (
                              highlight.text
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
              {PROFILE.education.map((entry) => (
                <li key={entry.title}>
                  <span className="ld-anno">{entry.period}</span>
                  <div>
                    <h4>
                      {entry.title}, {entry.institution}
                    </h4>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="ld-subhead">What I deliver</h3>
            <div className="ld-roles">
              {profileRoles.map((role) => (
                <PrefetchLink key={role.name} href={role.href} className="ld-role">
                  <strong>{role.name}</strong>
                  <span className="ld-anno">{role.detail.replace(/\s*[↗▣]$/, "")}</span>
                </PrefetchLink>
              ))}
            </div>
            <h3 className="ld-subhead">Core stack</h3>
            <div className="ld-tablewrap">
              <table className="ld-parts">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Area</th>
                    <th scope="col">Tools</th>
                  </tr>
                </thead>
                <tbody>
                  {PROFILE.skills.map((skill, index) => (
                    <tr key={skill.group}>
                      <td>{String(index + 1).padStart(2, "0")}</td>
                      <th scope="row">{skill.group}</th>
                      <td>{skill.items.join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ld-actions">
              <a className="ld-link-strong" href={PROFILE.resumePath} download>
                Download résumé (PDF) <span aria-hidden="true">↓</span>
              </a>
              <PrefetchLink className="ld-link-strong" href="/quick">
                View 1-page profile <span aria-hidden="true">→</span>
              </PrefetchLink>
            </div>
          </div>
        </div>
        <CredentialShelf />
      </section>

      <section id="lab" className="ld-section ld-wrap ld-deferred" aria-labelledby="ld-lab-title">
        <SectionHead
          sheet="04 · Interactive studies"
          id="ld-lab-title"
          title="Engineering studies."
        >
          Two working browser simulations behind the systems above: server-authoritative bid race
          handling and constrained storyboard layout. Open either card to inspect.
        </SectionHead>
        <LabStudies />
      </section>

      <section
        id="build"
        className="ld-section ld-wrap ld-deferred"
        aria-labelledby="ld-build-title"
      >
        <SectionHead sheet="05 · Process" id="ld-build-title" title="Architecture & stack map.">
          Select any practice or tool to trace which shipped builds rely on it.
        </SectionHead>
        <BuildMap projects={evidence} />
      </section>

      <section id="contact" className="ld-section ld-wrap" aria-labelledby="ld-contact-title">
        <SectionHead sheet="06 · Contact" id="ld-contact-title" title="Hiring or planning a build?">
          Reach out directly for full-stack/frontend roles, client web and motion engineering, or a
          code walkthrough of private repositories. Email is fastest, or leave a note below.
        </SectionHead>
        <Letter />
        <div className="ld-reply">
          <ReplySlip
            email={SITE_CONFIG.email}
            openTo={PROFILE.openTo}
            location={PROFILE.location}
            role={`Currently ${currentJob.current.label}`}
          />
          <div className="ld-reply-note">
            <span className="ld-anno ld-form-label">Or leave a note here</span>
            <ContactForm email={SITE_CONFIG.email} />
          </div>
        </div>
      </section>
    </>
  );
}
