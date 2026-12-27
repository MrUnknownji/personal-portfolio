// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

let mockPathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

function installMatchMedia(reduced = false) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? reduced : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

beforeEach(() => {
  mockPathname = "/";
  installMatchMedia(false);
  vi.resetModules();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.classList.remove("ld-vt-lab");
});

describe("TweakLauncher async intent parity", () => {
  it("keeps the panel closed after delayed double-click, Shift+T double-toggle, Escape, and navigation", async () => {
    const panelGate = deferred<{
      default: (props: { open: boolean; onClose: () => void }) => React.JSX.Element | null;
    }>();
    vi.doMock("@/components/lumen/TweakPanel", () => panelGate.promise);
    vi.doMock("@/components/lumen/TweakExtras", () => ({ default: () => null }));

    const { default: TweakLauncher } = await import("@/components/lumen/TweakLauncher");
    const { rerender } = render(<TweakLauncher />);
    const button = screen.getByRole("button", { name: /Tweaks/ });

    // Double-click while chunk is pending: second click cancels open intent.
    fireEvent.click(button);
    fireEvent.click(button);

    await act(async () => {
      panelGate.resolve({
        default: ({ open, onClose }) =>
          open ? (
            <aside id="ldt-panel">
              <button type="button" onClick={onClose}>
                Close
              </button>
            </aside>
          ) : null,
      });
      await Promise.resolve();
    });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("#ldt-panel")).toBeNull();

    // Once loaded, Shift+T toggles open and Escape closes cleanly.
    fireEvent.keyDown(window, { key: "T", shiftKey: true });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector("#ldt-panel")).not.toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("#ldt-panel")).toBeNull();

    // Open again, then navigate to another route -> closes cleanly.
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    mockPathname = "/my-projects";
    rerender(<TweakLauncher />);
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("invalidates pending open on Escape and navigation before chunk resolution", async () => {
    const panelGate = deferred<{
      default: (props: { open: boolean; onClose: () => void }) => React.JSX.Element | null;
    }>();
    vi.doMock("@/components/lumen/TweakPanel", () => panelGate.promise);
    vi.doMock("@/components/lumen/TweakExtras", () => ({ default: () => null }));

    const { default: TweakLauncher } = await import("@/components/lumen/TweakLauncher");
    const { rerender } = render(<TweakLauncher />);
    const button = screen.getByRole("button", { name: /Tweaks/ });

    // Shift+T starts loading, then Escape cancels while chunk is still pending.
    fireEvent.keyDown(window, { key: "T", shiftKey: true });
    fireEvent.keyDown(window, { key: "Escape" });

    // Re-open via click, then navigate away before chunk arrives.
    fireEvent.click(button);
    mockPathname = "/quick";
    rerender(<TweakLauncher />);

    await act(async () => {
      panelGate.resolve({
        default: ({ open }) => (open ? <aside id="ldt-panel" /> : null),
      });
      await Promise.resolve();
    });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("#ldt-panel")).toBeNull();
  });

  it("never auto-opens after an offline chunk failure until the user toggles open again", async () => {
    let failNext = true;
    vi.doMock("@/components/lumen/TweakPanel", () => {
      if (failNext) return Promise.reject(new Error("ChunkLoadError"));
      return {
        default: ({ open }: { open: boolean }) => (open ? <aside id="ldt-panel" /> : null),
      };
    });
    vi.doMock("@/components/lumen/TweakExtras", () => ({ default: () => null }));

    const { default: TweakLauncher } = await import("@/components/lumen/TweakLauncher");
    render(<TweakLauncher />);
    const button = screen.getByRole("button", { name: /Tweaks/ });

    // Offline attempt fails; state resets cleanly to closed.
    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("#ldt-panel")).toBeNull();

    // Even when network recovers, panel does not open by itself.
    failNext = false;
    await act(async () => {
      await Promise.resolve();
    });
    expect(document.querySelector("#ldt-panel")).toBeNull();

    // Explicit user click after recovery opens the panel.
    await act(async () => {
      fireEvent.click(button);
      await Promise.resolve();
    });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector("#ldt-panel")).not.toBeNull();
  });
});

describe("LabStudies async toggle parity and unmount cleanup", () => {
  it("respects double-click cancel and card switching while study chunks are pending", async () => {
    const snapGate = deferred<{ default: () => React.JSX.Element }>();
    const raceGate = deferred<{ default: () => React.JSX.Element }>();
    vi.doMock("@/components/lumen/SnapField", () => snapGate.promise);
    vi.doMock("@/components/lumen/RaceLab", () => raceGate.promise);

    const { default: LabStudies } = await import("@/components/lumen/LabStudies");
    render(<LabStudies />);
    const snapBtn = screen.getByRole("button", { name: "A storyboard grid" });
    const raceBtn = screen.getByRole("button", { name: "Two bids, one price" });

    // Click SnapField twice while chunk is still pending -> must stay closed when it resolves.
    fireEvent.click(snapBtn);
    fireEvent.click(snapBtn);

    // Click SnapField then immediately switch to RaceLab before either resolves.
    fireEvent.click(snapBtn);
    fireEvent.click(raceBtn);

    await act(async () => {
      snapGate.resolve({ default: () => <div data-testid="snap-loaded" /> });
      await Promise.resolve();
    });
    expect(snapBtn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByTestId("snap-loaded")).toBeNull();

    await act(async () => {
      raceGate.resolve({ default: () => <div data-testid="race-loaded" /> });
      await Promise.resolve();
    });
    expect(raceBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByTestId("race-loaded")).not.toBeNull();
    expect(snapBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("cleans up ld-vt-lab if unmounted during an active view transition", async () => {
    vi.doMock("@/components/lumen/SnapField", () => ({
      default: () => <div data-testid="snap-loaded" />,
    }));
    vi.doMock("@/components/lumen/RaceLab", () => ({
      default: () => <div data-testid="race-loaded" />,
    }));

    const vtFinished = deferred<void>();
    const originalVt = document.startViewTransition;
    document.startViewTransition = ((cb?: ViewTransitionUpdateCallback) => {
      if (typeof cb === "function") cb();
      return {
        finished: vtFinished.promise,
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: () => {},
        types: new Set<string>(),
      } as unknown as ViewTransition;
    }) as typeof document.startViewTransition;

    try {
      const { default: LabStudies } = await import("@/components/lumen/LabStudies");
      const { unmount } = render(<LabStudies />);
      const snapBtn = screen.getByRole("button", { name: "A storyboard grid" });

      await act(async () => {
        fireEvent.click(snapBtn);
        await Promise.resolve();
      });
      expect(document.documentElement.classList.contains("ld-vt-lab")).toBe(true);

      // Unmount (e.g. route navigation) before the view transition finishes.
      unmount();
      expect(document.documentElement.classList.contains("ld-vt-lab")).toBe(false);

      await act(async () => {
        vtFinished.resolve();
        await Promise.resolve();
      });
      expect(document.documentElement.classList.contains("ld-vt-lab")).toBe(false);
    } finally {
      document.startViewTransition = originalVt;
    }
  });
});

describe("Toggle resize during active spring animation", () => {
  it("settles at the updated track travel distance instead of restoring the stale target", async () => {
    const resizeCallbacks: ResizeObserverCallback[] = [];
    class FakeResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    const frames: FrameRequestCallback[] = [];
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames.push(cb);
      return frames.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    const { default: Toggle } = await import("@/components/lumen/Toggle");
    const { rerender, container } = render(
      <Toggle label="Night" checked={false} onChange={() => {}} />,
    );
    const knob = container.querySelector<HTMLElement>(".ld-drop-knob")!;
    expect(knob.style.transform).toMatch(/translateX\(0(?:\.00)?px\)/);

    // Flip checked -> true to start the spring animation toward 16px (40 - 24).
    await act(async () => {
      rerender(<Toggle label="Night" checked={true} onChange={() => {}} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    // Advance 2 frames so the animation is actively mid-flight.
    for (let i = 0; i < 2; i++) {
      now += 16;
      const cb = frames.shift();
      cb?.(now);
    }

    // Resize the track mid-animation from 40px -> 64px (new travel = 40px).
    for (const cb of resizeCallbacks) {
      cb(
        [{ borderBoxSize: [{ inlineSize: 64 }] } as unknown as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    }

    // Step remaining frames until spring rests.
    let guard = 0;
    while (frames.length > 0 && guard < 180) {
      now += 16;
      const cb = frames.shift();
      cb?.(now);
      guard += 1;
    }

    expect(knob.style.transform).toMatch(/^translateX\(40(?:\.00)?px\)/);
  });
});
