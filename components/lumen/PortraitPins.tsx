"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CREDENTIALS,
  HERO_CREDENTIAL_PINS,
  REMAINING_CREDENTIAL_COUNT,
  type Credential,
  type CredentialPinSlot,
} from "@/data/credentials";

const badgeSrc = (url: string) =>
  url.replace("/image/upload/", "/image/upload/f_auto,q_auto:best,c_limit,w_256/");

type PinnedCredential = Credential & { pinSlot: CredentialPinSlot };

/**
 * Five verifiable issuer badges floating cleanly around the hero portrait, matching the
 * approved Option 1 composition. Supports hover, keyboard focus, and tap interactions with
 * compact tooltips describing what each badge represents (without dates) and direct
 * verification links.
 */
export default function PortraitPins() {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressNextFocusRef = useRef(false);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeId = pinnedId ?? hoverId;

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setHoverId(null);
    }, 150);
  };

  useEffect(() => {
    if (!activeId) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setPinnedId(null);
        setHoverId(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const current = activeId;
        setPinnedId(null);
        setHoverId(null);
        const btn = buttonRefs.current[current];
        if (
          btn &&
          document.activeElement !== btn &&
          rootRef.current?.contains(document.activeElement)
        ) {
          suppressNextFocusRef.current = true;
          btn.focus();
        }
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeId]);

  useEffect(() => () => cancelClose(), []);

  const activePin: PinnedCredential | undefined = HERO_CREDENTIAL_PINS.find(
    (item) => item.id === activeId,
  );

  return (
    <div
      ref={rootRef}
      className="ld-pins"
      role="group"
      aria-label="Featured verifiable credentials"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setPinnedId(null);
          setHoverId(null);
        }
      }}
    >
      {HERO_CREDENTIAL_PINS.map((badge) => {
        const isOpen = activeId === badge.id;
        const tooltipId = `ld-pin-tip-${badge.id}`;
        return (
          <div
            key={badge.id}
            className="ld-pin-wrap"
            data-slot={badge.pinSlot}
            data-open={isOpen || undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                cancelClose();
                if (!pinnedId) setHoverId(badge.id);
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                scheduleHoverClose();
              }
            }}
          >
            <button
              ref={(node) => {
                buttonRefs.current[badge.id] = node;
              }}
              type="button"
              className="ld-pin-btn"
              aria-label={badge.title}
              aria-expanded={isOpen}
              aria-controls={tooltipId}
              onFocus={() => {
                if (suppressNextFocusRef.current) {
                  suppressNextFocusRef.current = false;
                  return;
                }
                cancelClose();
                setHoverId(badge.id);
              }}
              onClick={() => {
                suppressNextFocusRef.current = false;
                cancelClose();
                setHoverId(null);
                setPinnedId((current) => (current === badge.id ? null : badge.id));
              }}
            >
              <Image
                src={badgeSrc(badge.image)}
                alt=""
                width={badge.width}
                height={badge.height}
                sizes="104px"
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </button>
            <div id={tooltipId} className="ld-pin-tip" aria-hidden={!isOpen}>
              <p className="ld-pin-tip-title">{badge.title}</p>
              <p className="ld-pin-tip-issuer">{badge.issuer}</p>
              <p className="ld-pin-tip-desc">{badge.summary}</p>
              <a
                className="ld-pin-tip-link"
                href={badge.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Verify credential <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        );
      })}

      <a className="ld-pin-more" href="#credentials" onPointerEnter={cancelClose}>
        +{REMAINING_CREDENTIAL_COUNT}
        <span className="ld-sr-only">
          {" "}
          more verifiable credentials ({CREDENTIALS.length} total)
        </span>
      </a>

      {/* Compact dock tooltip shown on narrow mobile viewports so tooltips never clip off-screen. */}
      {activePin && (
        <div className="ld-pin-tip-mobile">
          <div className="ld-pin-tip-mobile-head">
            <div>
              <p className="ld-pin-tip-title">{activePin.title}</p>
              <p className="ld-pin-tip-issuer">{activePin.issuer}</p>
            </div>
            <button
              type="button"
              className="ld-pin-tip-close"
              aria-label="Close credential details"
              onClick={() => {
                setPinnedId(null);
                setHoverId(null);
              }}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <p className="ld-pin-tip-desc">{activePin.summary}</p>
          <a
            className="ld-pin-tip-link"
            href={activePin.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Verify credential <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </div>
  );
}
