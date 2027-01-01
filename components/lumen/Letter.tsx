import { PROFILE } from "@/data/profile";
import { selectedProjects } from "@/data/projects";
import { SITE_CONFIG } from "@/data/site";
import { PaperLayers } from "./Paper";

const current = PROFILE.experience.find((entry) => "current" in entry && entry.current);
const studio = PROFILE.experience.find((entry) => entry.organization === "FrameRelay Studio");
const built = new Date();
const dated = built.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** A franking mark drawn on the envelope: a ring of place names, the year and wavy cancel lines. */
function Postmark({ year }: { year: number }) {
  return (
    <svg className="ld-postmark" viewBox="0 0 260 120" aria-hidden="true">
      <defs>
        <path id="ld-pm-ring" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
      </defs>
      <circle cx="60" cy="60" r="52" />
      <circle cx="60" cy="60" r="32" />
      <text>
        <textPath href="#ld-pm-ring" startOffset="2%">
          PUNJAB · INDIA · FULL-STACK · PUNJAB · INDIA ·
        </textPath>
      </text>
      <text x="60" y="58" textAnchor="middle" className="ld-pm-big">
        {year}
      </text>
      <text x="60" y="73" textAnchor="middle">
        FIRST CLASS
      </text>
      {[30, 46, 62, 78, 94].map((y) => (
        <path key={y} d={`M118,${y} q14,-8 28,0 t28,0 t28,0 t28,0 t28,0`} />
      ))}
    </svg>
  );
}

/**
 * A cover letter that arrives in a real envelope. On tall screens the envelope is pinned and the
 * scroll opens it, one step at a time: it lies face up and sealed, turns over, the flap lifts, the
 * letter is drawn out, and the envelope drops away so the letter can be read. Everything is
 * scroll-driven CSS (transforms only); the letter stays clipped to the envelope until it leaves.
 * On phones, short screens, reduced motion or the "resting" tweak, the letter lies on top of its
 * envelope instead.
 */
export default function Letter() {
  const id = "ld-letter";
  return (
    <section className="ld-post" aria-labelledby={id}>
      <div className="ld-post-stage">
        <p className="ld-post-hint ld-anno" aria-hidden="true">
          A note for hiring teams &amp; clients · scroll to open <span>↓</span>
        </p>
        <div className="ld-env">
          <div className="ld-env-inside" aria-hidden="true" />
          <div className="ld-env-slot">
            <article className="ld-letter ld-paper">
              <PaperLayers seed={29} edges={{ top: 7, right: 2.2, bottom: 9, left: 2.2 }} />
              <div className="ld-letter-body">
                <p className="ld-letter-meta">
                  <span>
                    {SITE_CONFIG.name}
                    <br />
                    {PROFILE.location}
                  </span>
                  <span>{dated}</span>
                </p>
                <h3 id={id} className="ld-letter-dear">
                  Hello,
                </h3>
                <p>
                  I&apos;m a full-stack software engineer delivering web applications, Android
                  products, and code-driven motion pipelines with TypeScript, React, Next.js,
                  Android, and Node.js.
                </p>
                <p>
                  Currently an {current?.role} at {current?.organization}, I work on geospatial
                  road-mapping data for autonomous-vehicle projects with team-based accuracy,
                  quality standards, and deadlines. Independently, I built and operate the website
                  and Remotion film pipeline for {studio?.organization} (founded by Sunil Kumar),
                  develop Clearleaf Android products (Vani and Mirror), and produce 3D visual
                  explainers on CruxLog. The {selectedProjects.length} case studies above carry
                  repository-verified numbers.
                </p>
                <p>
                  Open to {PROFILE.openTo.toLowerCase()} — reach out if you&apos;d like a technical
                  walkthrough or want to scope a build.
                </p>
                <p className="ld-letter-sign">
                  Regards,
                  <span>Sandeep</span>
                </p>
              </div>
            </article>
          </div>
          <div className="ld-env-pocket" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path className="ld-env-side" d="M0 0 L47 56 L0 100 Z" />
              <path className="ld-env-side" d="M100 0 L53 56 L100 100 Z" />
              <path className="ld-env-bottom" d="M0 100 L50 50 L100 100 Z" />
            </svg>
          </div>
          <div className="ld-env-flap" aria-hidden="true">
            <span className="ld-env-seal">SK</span>
          </div>
          <div className="ld-env-front" aria-hidden="true">
            <p className="ld-env-from">
              <span className="ld-anno">From</span>
              {SITE_CONFIG.name}, full-stack engineer
              <br />
              Web · Android · Motion Systems
            </p>
            <div className="ld-stamp-wrap">
              <figure className="ld-stamp">
                <picture>
                  <source type="image/avif" srcSet="/images/sandeep-cutout-360.avif" />
                  <img
                    src="/images/sandeep-cutout-520.webp"
                    alt=""
                    width={360}
                    height={447}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                  />
                </picture>
                <figcaption>India · Full-stack</figcaption>
              </figure>
              <Postmark year={built.getFullYear()} />
            </div>
            <p className="ld-env-to">
              <span className="ld-anno">To</span>
              Hiring teams &amp;
              <br />
              prospective clients
            </p>
            <p className="ld-env-enclosed">Enclosed · {selectedProjects.length} case studies</p>
            <span className="ld-env-code" />
          </div>
        </div>
      </div>
    </section>
  );
}
