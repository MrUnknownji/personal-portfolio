"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { CHANGE_EVENT, STORE_KEY } from "./tweakKeys";

// The panel, its styles, alternate fonts, and toys load only on demand (or if saved tweaks exist).
type PanelComponent = ComponentType<{ open: boolean; onClose: () => void }>;
let panelPromise: Promise<PanelComponent> | null = null;
let extrasPromise: Promise<ComponentType> | null = null;

const loadPanel = () =>
  (panelPromise ??= import("./TweakPanel")
    .then((mod) => mod.default)
    .catch((error) => {
      panelPromise = null;
      throw error;
    }));
const loadExtras = () =>
  (extrasPromise ??= import("./TweakExtras")
    .then((mod) => mod.default)
    .catch((error) => {
      extrasPromise = null;
      throw error;
    }));
const warmPanel = () => {
  void loadPanel().catch(() => undefined);
};

const savedCount = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
    return saved?.s && typeof saved.s === "object" ? Object.keys(saved.s).length : 0;
  } catch {
    return 0;
  }
};

/** The lower-right button. Opens the tweak panel on click or Shift+T. */
export default function TweakLauncher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [Panel, setPanel] = useState<PanelComponent | null>(null);
  const [Extras, setExtras] = useState<ComponentType | null>(null);
  const mountedRef = useRef(true);
  // Synchronously tracks the user's latest open/close intent across async chunk loads.
  const desiredOpenRef = useRef(false);
  const intentSeqRef = useRef(0);
  const prevPathRef = useRef(pathname);
  const launchRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    const sync = () => setCount(savedCount());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      mountedRef.current = false;
      desiredOpenRef.current = false;
      intentSeqRef.current += 1;
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      desiredOpenRef.current = false;
      intentSeqRef.current += 1;
      setOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (count > 0 && !Extras) {
      void loadExtras()
        .then((Comp) => {
          if (mountedRef.current) setExtras(() => Comp);
        })
        .catch(() => undefined);
    }
  }, [count, Extras]);

  const close = () => {
    desiredOpenRef.current = false;
    intentSeqRef.current += 1;
    setOpen(false);
  };

  const toggle = () => {
    const wantOpen = !desiredOpenRef.current;
    desiredOpenRef.current = wantOpen;
    const seq = ++intentSeqRef.current;

    if (!wantOpen) {
      setOpen(false);
      return;
    }

    if (!Extras) {
      void loadExtras()
        .then((Comp) => {
          if (mountedRef.current) setExtras(() => Comp);
        })
        .catch(() => undefined);
    }

    if (Panel) {
      setOpen(true);
      return;
    }

    void loadPanel()
      .then((Comp) => {
        if (!mountedRef.current) return;
        setPanel(() => Comp);
        if (seq === intentSeqRef.current && desiredOpenRef.current) {
          setOpen(true);
        }
      })
      .catch(() => {
        if (!mountedRef.current) return;
        if (seq === intentSeqRef.current) {
          desiredOpenRef.current = false;
          setOpen(false);
        }
      });
  };

  useEffect(() => {
    if (wasOpenRef.current && !open) {
      const active = document.activeElement;
      const panelEl = document.getElementById("ldt-panel");
      if (!active || active === document.body || (panelEl && panelEl.contains(active))) {
        launchRef.current?.focus({ preventScroll: true });
      }
    }
    wasOpenRef.current = open;
  }, [open]);

  const handlersRef = useRef({ toggle, close });
  useEffect(() => {
    handlersRef.current = { toggle, close };
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handlersRef.current.close();
        return;
      }
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable]"))
        return;
      if (event.shiftKey && !event.metaKey && !event.ctrlKey && event.key.toLowerCase() === "t") {
        handlersRef.current.toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        ref={launchRef}
        type="button"
        className="ldt-launch"
        aria-label={count > 0 ? `Tweaks (${count} changed)` : "Tweaks"}
        aria-expanded={open}
        aria-controls="ldt-panel"
        onPointerEnter={warmPanel}
        onFocus={warmPanel}
        onClick={toggle}
        title="Tweaks and toys (Shift+T)"
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 5h8M15 5h2M3 10h2M9 10h8M3 15h10M17 15h0" />
          <circle cx="13" cy="5" r="2" />
          <circle cx="7" cy="10" r="2" />
          <circle cx="15" cy="15" r="2" />
        </svg>
        <span>Tweaks</span>
        {count > 0 && <b aria-hidden="true">{count}</b>}
      </button>
      {Extras && <Extras />}
      {Panel &&
        typeof document !== "undefined" &&
        createPortal(
          <Panel open={open} onClose={close} />,
          document.querySelector(".ld") ?? document.body,
        )}
    </>
  );
}
