import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { SITE_CONFIG } from "@/data/site";
import { SOCIAL_PROFILES } from "@/data/social";
import CopyEmail from "./CopyEmail";
import PrefetchLink from "./PrefetchLink";
import { SoftLayers, softStyle } from "./Soft";
import TweakLauncher from "./TweakLauncher";

const pages = [
  { href: "/", label: "Home" },
  { href: "/my-projects", label: "All projects" },
  { href: "/motion", label: "CruxLog motion" },
  { href: "/quick", label: "1-page profile" },
  { href: "/#lab", label: "Engineering studies" },
  { href: "/#build", label: "Architecture & stack" },
];

/**
 * The close of the page: a call to talk, the index, and the name again as a signature. The
 * signature's letters press and stretch like the name in the hero, so the page ends where it began.
 */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="ld-footer ld-band">
      <div className="ld-wrap">
        <div className="ld-footer-cta">
          <p className="ld-footer-line">
            Let&apos;s build something <span>worth shipping.</span>
          </p>
          <div className="ld-actions">
            <Link
              href="/#contact"
              prefetch={false}
              className="ld-key ld-soft ld-key-signal"
              style={softStyle("signal")}
            >
              <SoftLayers />
              <span>
                Start a conversation <span aria-hidden="true">→</span>
              </span>
            </Link>
            <CopyEmail email={SITE_CONFIG.email} />
          </div>
        </div>

        <div className="ld-footer-grid">
          <nav className="ld-footer-col" aria-labelledby="ld-footer-pages">
            <h2 id="ld-footer-pages" className="ld-anno">
              Pages
            </h2>
            <ul>
              {pages.map((page) => (
                <li key={page.href}>
                  {page.href.includes("#") ? (
                    <Link href={page.href} prefetch={false}>
                      {page.label}
                    </Link>
                  ) : (
                    <PrefetchLink href={page.href}>{page.label}</PrefetchLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="ld-footer-col">
            <h2 className="ld-anno">Elsewhere</h2>
            <ul>
              <li>
                <a href={SOCIAL_PROFILES.github.href} target="_blank" rel="noopener noreferrer">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={SOCIAL_PROFILES.linkedin.href} target="_blank" rel="noopener noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_PROFILES.cruxlogYouTube.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CruxLog YouTube ({SOCIAL_PROFILES.cruxlogYouTube.handle}){" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_PROFILES.cruxlogInstagram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CruxLog Instagram ({SOCIAL_PROFILES.cruxlogInstagram.handle}){" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={PROFILE.resumePath} download>
                  Résumé PDF <span aria-hidden="true">↓</span>
                </a>
              </li>
              <li>
                <a href="/llms.txt" title="The portfolio as Markdown and JSON, for AI agents">
                  For AI agents
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="ld-footer-mark" aria-hidden="true">
          {SITE_CONFIG.name.split(" ").map((word) => (
            <span className="ld-word" key={word}>
              {[...word].map((letter, index) => (
                <span className="ld-ch" key={index}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>

        <div className="ld-footer-base">
          <span className="ld-anno">
            © {year} {SITE_CONFIG.name}
          </span>
          <div className="ld-footer-tools">
            <TweakLauncher />
            <a className="ld-footer-top" href="#top">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
