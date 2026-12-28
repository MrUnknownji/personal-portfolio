// @vitest-environment jsdom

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

function setupDom() {
  document.body.innerHTML = `
    <div class="ld">
      <main id="ld-main"><p>Toy resilience test block</p></main>
    </div>
    <button type="button" class="ldt-launch">Tweaks</button>
    <aside id="ldt-panel" hidden></aside>
  `;
}

function installMatchMedia() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

beforeEach(() => {
  vi.resetModules();
  window.history.replaceState({}, "", "/");
  installMatchMedia();
  setupDom();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("play resilience", () => {
  it("ignores Escape while #ldt-panel is visible, stops once hidden, and restores focus to .ldt-launch", async () => {
    const stop = vi.fn();
    const dropAudio = vi.fn();
    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio }));
    vi.doMock("@/components/lumen/party", () => ({
      startParty: vi.fn().mockResolvedValue({
        stop,
        sound: true,
        setSound: vi.fn(),
        controls: [],
      }),
    }));

    const { play } = await import("@/components/lumen/play");
    await play("party");

    const pill = document.querySelector<HTMLButtonElement>(".ldp-pill");
    const launcher = document.querySelector<HTMLButtonElement>(".ldt-launch")!;
    const panel = document.getElementById("ldt-panel")!;

    expect(pill).not.toBeNull();
    expect(document.activeElement).toBe(pill);

    // Tweaks panel open -> Escape closes only the panel, NOT the active toy.
    panel.hidden = false;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await Promise.resolve();
    expect(stop).not.toHaveBeenCalled();
    expect(document.querySelector(".ldp-pill")).not.toBeNull();

    // Once Tweaks is hidden, a second Escape stops the toy and restores focus.
    panel.hidden = true;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await Promise.resolve();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".ldp-pill")).toBeNull();
    expect(document.activeElement).toBe(launcher);
  });

  it("restores focus to .ldt-launch when Escape fires with focus on document.body", async () => {
    const stop = vi.fn();
    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio: vi.fn() }));
    vi.doMock("@/components/lumen/party", () => ({
      startParty: vi.fn().mockResolvedValue({
        stop,
        sound: true,
        setSound: vi.fn(),
        controls: [],
      }),
    }));

    const { play } = await import("@/components/lumen/play");
    await play("party");

    const launcher = document.querySelector<HTMLButtonElement>(".ldt-launch")!;
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await Promise.resolve();

    expect(stop).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(launcher);
  });

  it("serializes putBack() and rapid play() so baseline styles finish restoring before the next toy starts", async () => {
    const events: string[] = [];
    const rewindGate = deferred<void>();
    const dropAudio = vi.fn();
    const block = document.querySelector<HTMLElement>("#ld-main p")!;

    let run = 0;
    const stopFirst = vi.fn(async () => {
      events.push("stop-1:start");
      await rewindGate.promise;
      block.style.removeProperty("transform");
      events.push("stop-1:done");
    });
    const stopSecond = vi.fn();

    const startParty = vi.fn(async () => {
      run += 1;
      events.push(`start-${run}:transform=${block.style.transform || "clean"}`);
      if (run === 1) {
        block.style.transform = "translateY(40px)";
        return { stop: stopFirst, sound: true, setSound: vi.fn(), controls: [] };
      }
      return { stop: stopSecond, sound: true, setSound: vi.fn(), controls: [] };
    });

    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio }));
    vi.doMock("@/components/lumen/party", () => ({ startParty }));

    const { play, putBack } = await import("@/components/lumen/play");

    await play("party");
    expect(block.style.transform).toBe("translateY(40px)");

    // Overlapping putBack() calls plus an immediate play() while rewind is still in flight.
    const stopA = putBack();
    const stopB = putBack();
    const relaunch = play("party");

    await Promise.resolve();
    expect(stopFirst).toHaveBeenCalledTimes(1);
    expect(startParty).toHaveBeenCalledTimes(1);

    rewindGate.resolve();
    await Promise.all([stopA, stopB, relaunch]);

    expect(events).toEqual([
      "start-1:transform=clean",
      "stop-1:start",
      "stop-1:done",
      "start-2:transform=clean",
    ]);
    expect(startParty).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll(".ldp-pills")).toHaveLength(1);

    await putBack();
    expect(stopSecond).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll(".ldp-pills")).toHaveLength(0);
  });

  it("aborts a pending party launch on Escape or route change and calls dropAudio() cleanly", async () => {
    const dropAudio = vi.fn();
    const startParty = vi.fn();
    const moduleGate = deferred<{ startParty: typeof startParty }>();

    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio }));
    vi.doMock("@/components/lumen/party", () => moduleGate.promise);

    const { play } = await import("@/components/lumen/play");

    const launch = play("party");
    await Promise.resolve();

    // Press Escape while the lazy party module is still loading.
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await Promise.resolve();
    expect(dropAudio).toHaveBeenCalledTimes(1);

    moduleGate.resolve({ startParty });
    await launch;

    expect(startParty).not.toHaveBeenCalled();
    expect(document.querySelector(".ldp-pills")).toBeNull();
  });

  it("aborts a pending party launch across route navigation and cleans up primed audio", async () => {
    const dropAudio = vi.fn();
    const startParty = vi.fn();
    const moduleGate = deferred<{ startParty: typeof startParty }>();

    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio }));
    vi.doMock("@/components/lumen/party", () => moduleGate.promise);

    const { play } = await import("@/components/lumen/play");

    const launch = play("party");
    await Promise.resolve();

    // Route changes before the dynamic import resolves.
    window.history.pushState({}, "", "/my-projects");
    moduleGate.resolve({ startParty });
    await launch;

    expect(startParty).not.toHaveBeenCalled();
    expect(dropAudio).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".ldp-pills")).toBeNull();
  });

  it("stops an already-constructing party cleanly if putBack() arrives while startParty() is pending", async () => {
    const dropAudio = vi.fn();
    const clubStop = vi.fn();
    const startedGate = deferred<void>();
    const clubGate = deferred<{
      stop: () => void;
      sound: boolean;
      setSound: () => void;
      controls: HTMLElement[];
    }>();

    vi.doMock("@/components/lumen/audioPrime", () => ({ dropAudio }));
    vi.doMock("@/components/lumen/party", () => ({
      startParty: vi.fn(() => {
        startedGate.resolve();
        return clubGate.promise;
      }),
    }));

    const { play, putBack } = await import("@/components/lumen/play");

    const launch = play("party");
    await startedGate.promise;

    await putBack();

    clubGate.resolve({
      stop: clubStop,
      sound: true,
      setSound: vi.fn(),
      controls: [],
    });
    await launch;

    expect(clubStop).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".ldp-pills")).toBeNull();
  });

  it("primeAudio sets audio.crossOrigin = 'anonymous' strictly before assigning src and creating MediaElementAudioSourceNode", async () => {
    const order: string[] = [];
    let assignedCrossOrigin: string | null = null;
    let assignedSrc = "";

    class MockAudio {
      preload = "";
      loop = false;
      private _crossOrigin: string | null = null;
      private _src = "";

      get crossOrigin() {
        return this._crossOrigin;
      }
      set crossOrigin(value: string | null) {
        this._crossOrigin = value;
        assignedCrossOrigin = value;
        order.push(`crossOrigin=${value}`);
      }
      get src() {
        return this._src;
      }
      set src(value: string) {
        this._src = value;
        assignedSrc = value;
        order.push("src");
      }
      canPlayType() {
        return "probably";
      }
      play() {
        order.push("play");
        return Promise.resolve();
      }
      pause() {}
      removeAttribute() {}
      load() {}
    }

    class MockAudioContext {
      createMediaElementSource(el: unknown) {
        order.push(`createMediaElementSource(crossOrigin=${(el as MockAudio).crossOrigin})`);
        return { connect: vi.fn() };
      }
      resume() {
        return Promise.resolve();
      }
      close() {
        return Promise.resolve();
      }
    }

    vi.doUnmock("@/components/lumen/audioPrime");
    vi.stubGlobal("Audio", MockAudio);
    vi.stubGlobal("AudioContext", MockAudioContext);

    const { primeAudio, takeAudio, dropAudio } = await import("@/components/lumen/audioPrime");
    primeAudio();
    const taken = takeAudio();
    expect(taken).not.toBeNull();
    expect(assignedCrossOrigin).toBe("anonymous");
    expect(assignedSrc).toMatch(/^https:\/\/res\.cloudinary\.com\/dfwgprzxo\/video\/upload\//);
    expect(order.indexOf("crossOrigin=anonymous")).toBeGreaterThanOrEqual(0);
    expect(order.indexOf("crossOrigin=anonymous")).toBeLessThan(order.indexOf("src"));
    expect(order.indexOf("src")).toBeLessThan(
      order.indexOf("createMediaElementSource(crossOrigin=anonymous)"),
    );
    dropAudio();
    vi.unstubAllGlobals();
  });
});
