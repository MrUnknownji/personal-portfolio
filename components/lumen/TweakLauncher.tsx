"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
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
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [Panel, setPanel] = useState<PanelComponent | null>(null);
  const [Extras, setExtras] = useState<ComponentType | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const sync = () => setCount(savedCount());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      mountedRef.current = false;
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (count > 0 && !Extras) {
      void loadExtras()
        .then((Comp) => {
          if (mountedRef.current) setExtras(() => Comp);
        })
        .catch(() => undefined);
    }
  }, [count, Extras]);

  const toggle = () => {
    if (open) {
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
        setOpen(true);
      })
      .catch(() => {
        if (mountedRef.current) setOpen(false);
      });
  };

  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.shiftKey && !event.metaKey && !event.ctrlKey && event.key.toLowerCase() === "t") {
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className="ldt-launch"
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
        {count > 0 && <b aria-label={`${count} changed`}>{count}</b>}
      </button>
      {Extras && <Extras />}
      {Panel && <Panel open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
