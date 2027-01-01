import Image from "next/image";
import { CREDENTIAL_PROFILES, CREDENTIALS } from "@/data/credentials";

const thumbSrc = (url: string) =>
  url.replace("/image/upload/", "/image/upload/f_auto,q_auto:good,c_limit,w_128/");

/**
 * Compact, verifiable collection of all 12 personal credentials across Google Cloud (Credly),
 * OpenAI Partner Network, and NVIDIA (Accredible). Hosted inside #about so visitors jumping
 * from the hero's +7 pill land directly on individual verification links.
 */
export default function CredentialShelf() {
  return (
    <div id="credentials" className="ld-creds" aria-labelledby="ld-creds-title">
      <div className="ld-creds-head">
        <div>
          <h3 id="ld-creds-title" className="ld-subhead">
            Verified credentials ({CREDENTIALS.length})
          </h3>
          <p className="ld-creds-note">
            Personal, individually verifiable badges across Google Cloud, OpenAI Partner Network,
            and NVIDIA — no company-level partnership claims.
          </p>
        </div>
        <div className="ld-creds-profiles">
          <a href={CREDENTIAL_PROFILES.credly.href} target="_blank" rel="noopener noreferrer">
            {CREDENTIAL_PROFILES.credly.label} ({CREDENTIAL_PROFILES.credly.detail}){" "}
            <span aria-hidden="true">↗</span>
          </a>
          <a href={CREDENTIAL_PROFILES.accredible.href} target="_blank" rel="noopener noreferrer">
            {CREDENTIAL_PROFILES.accredible.label} ({CREDENTIAL_PROFILES.accredible.detail}){" "}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <ul className="ld-cred-grid">
        {CREDENTIALS.map((credential) => (
          <li key={credential.id}>
            <a
              className="ld-cred-card"
              href={credential.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ld-cred-art" aria-hidden="true">
                <Image
                  src={thumbSrc(credential.image)}
                  alt=""
                  width={credential.width}
                  height={credential.height}
                  sizes="48px"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="ld-cred-body">
                <strong className="ld-cred-title">{credential.title}</strong>
                <span className="ld-cred-meta">
                  {credential.issuer}
                  {credential.expires ? ` · Expires ${credential.expires}` : ""}
                </span>
              </span>
              <span className="ld-cred-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
