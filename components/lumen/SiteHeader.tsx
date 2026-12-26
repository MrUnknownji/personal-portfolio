import Link from "next/link";
import { PROFILE } from "@/data/profile";
import DisplaySwitches from "./DisplaySwitches";
import PrefetchLink from "./PrefetchLink";

const links = [
  { label: "Work", href: "/#work" },
  { label: "Lab", href: "/#lab" },
  { label: "About", href: "/#about" },
  { label: "Build", href: "/#build" },
  { label: "Contact", href: "/#contact" },
  { label: "All projects", href: "/my-projects" },
];

export default function SiteHeader() {
  return (
    <header className="ld-top">
      <div className="ld-wrap ld-top-inner">
        <PrefetchLink href="/" className="ld-brand">
          Sandeep Kumar
          <span className="ld-anno">Full-stack developer</span>
        </PrefetchLink>
        <nav className="ld-nav" aria-label="Primary navigation">
          {links.map((link) =>
            link.href.includes("#") ? (
              <Link
                key={link.href}
                href={link.href}
                data-nav={link.label.toLowerCase()}
                prefetch={false}
              >
                {link.label}
              </Link>
            ) : (
              <PrefetchLink key={link.href} href={link.href} data-nav={link.label.toLowerCase()}>
                {link.label}
              </PrefetchLink>
            ),
          )}
        </nav>
        <div className="ld-top-actions">
          <PrefetchLink className="ld-top-quick" href="/quick">
            1-page profile
          </PrefetchLink>
          <a href={PROFILE.resumePath} download>
            Résumé <span aria-hidden="true">↓</span>
          </a>
          <DisplaySwitches />
        </div>
      </div>
    </header>
  );
}
