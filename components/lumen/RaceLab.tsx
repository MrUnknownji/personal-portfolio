"use client";

import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  RACE_START_PRICE,
  RACE_INCREMENT,
  priceSeenBy,
  serverPriceAt,
  simulateRace,
  summarizeRace,
  type BidderId,
  type RaceMode,
  type RaceNetwork,
  type RacePacket,
  type RaceResult,
} from "@/components/lab/bidRace";
import { haptic } from "./feedback";
import { SoftLayers, softStyle } from "./Soft";
import "./race-lab.css";

/*
 * "Two bids, one price", drawn as a bench: two phones on the left, the server on the right,
 * and the network between them. Each phone's network is picked from its signal bars, so a
 * latency is a thing people recognise (fibre, 4G, 3G) rather than a number on a slider. The
 * run is the shared, tested simulation from the live site's lab, replayed in slow motion.
 */

const SLOW_MOTION = 3;
const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

const SIGNALS = [
  { label: "Weak signal", short: "Weak", ms: 600 },
  { label: "3G", short: "3G", ms: 300 },
  { label: "4G", short: "4G", ms: 120 },
  { label: "Fibre", short: "Fibre", ms: 40 },
] as const;

const RULES: { id: RaceMode; label: string; note: string }[] = [
  {
    id: "overwrite",
    label: "Last write wins",
    note: "The server stores whatever arrives, in the order it arrives.",
  },
  {
    id: "authority",
    label: "Server authority",
    note: "The server only accepts a bid above its current price.",
  },
  {
    id: "idempotent",
    label: "Authority + IDs",
    note: "Authority, and a resent request is answered once, by its ID.",
  },
];
const NETWORKS: { id: RaceNetwork; label: string; note: string }[] = [
  { id: "reliable", label: "Reliable", note: "Every message arrives." },
  { id: "lost-bid", label: "Lose A's bid", note: "A's first bid never reaches the server." },
  {
    id: "lost-reply",
    label: "Lose A's reply",
    note: "The server's answer to A is lost on the way back.",
  },
];

type Point = { x: number; y: number };
type Wire = [Point, Point, Point, Point];

/** Wires in percent of the network area: a gentle S from each phone into the server. */
function wiresFor(vertical: boolean): Record<BidderId, Wire> {
  if (vertical) {
    return {
      A: [
        { x: 25, y: 0 },
        { x: 25, y: 55 },
        { x: 50, y: 45 },
        { x: 50, y: 100 },
      ],
      B: [
        { x: 75, y: 0 },
        { x: 75, y: 55 },
        { x: 50, y: 45 },
        { x: 50, y: 100 },
      ],
    };
  }
  return {
    A: [
      { x: 0, y: 25 },
      { x: 48, y: 25 },
      { x: 52, y: 50 },
      { x: 100, y: 50 },
    ],
    B: [
      { x: 0, y: 75 },
      { x: 48, y: 75 },
      { x: 52, y: 50 },
      { x: 100, y: 50 },
    ],
  };
}

function pointOn([p0, p1, p2, p3]: Wire, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

const wirePath = ([p0, p1, p2, p3]: Wire) =>
  `M${p0.x} ${p0.y} C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;

/** Where a packet sits on its bidder's wire: 0 at the phone, 1 at the server. */
function packetAt(packet: RacePacket, t: number, wires: Record<BidderId, Wire>) {
  const bidder = (packet.from === "server" ? packet.to : packet.from) as BidderId;
  const travel = Math.max(1, packet.arriveAt - packet.sendAt);
  const progress = Math.min(1, Math.max(0, (t - packet.sendAt) / travel));
  return pointOn(wires[bidder], packet.from === "server" ? 1 - progress : progress);
}

/** What a phone shows: the last answer it heard, or that it is still waiting for one. */
function phoneStatus(result: RaceResult, bidder: BidderId, t: number, started: boolean) {
  if (!started) return { text: "Ready", tone: "idle" };
  const { packets } = result;
  if (result.events.some((e) => e.at <= t && e.text.startsWith(`${bidder} gives up`)))
    return { text: "Gave up", tone: "bad" };
  const heard = packets
    .filter(
      (p) =>
        p.to === bidder &&
        p.droppedAt === undefined &&
        p.arriveAt <= t &&
        (p.kind === "ack" || p.kind === "reject"),
    )
    .at(-1);
  const waiting = packets.some(
    (p) => p.from === bidder && p.sendAt <= t && (heard ? p.sendAt > heard.arriveAt : true),
  );
  if (waiting) return { text: "Waiting for the server", tone: "wait" };
  if (!heard) return { text: "Gave up", tone: "bad" };
  return heard.kind === "ack"
    ? { text: `Told: you lead at ${rupees(heard.amount)}`, tone: "good" }
    : { text: "Told: bid too low", tone: "wait" };
}

/** Discrete timestamps where visible DOM structure/text changes, so rAF only triggers React then. */
function collectMilestones(result: RaceResult): number[] {
  const set = new Set<number>([0, result.duration]);
  for (const p of result.packets) {
    set.add(p.sendAt);
    set.add(p.arriveAt);
    if (p.droppedAt !== undefined) {
      set.add(p.droppedAt);
      if (p.droppedAt - 60 > p.sendAt) set.add(p.droppedAt - 60);
    }
  }
  for (const h of result.history) set.add(h.at);
  for (const e of result.events) set.add(e.at);
  return [...set].sort((a, b) => a - b);
}

/** A row of choices with one sliding marker, chosen by click or arrow keys. */
const Segmented = memo(function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string; note: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const index = options.findIndex((option) => option.id === value);
  const labelId = `ld-seg-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (event: KeyboardEvent, step: number) => {
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="ld-seg-field">
      <span className="ld-anno" id={labelId}>
        {label}
      </span>
      <div
        className="ld-seg"
        role="radiogroup"
        aria-labelledby={labelId}
        style={{ "--i": index, "--n": options.length } as React.CSSProperties}
      >
        <span className="ld-seg-marker" aria-hidden="true" />
        {options.map((option, i) => (
          <button
            key={option.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") move(event, 1);
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(event, -1);
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="ld-seg-note">{options[index].note}</p>
    </div>
  );
}) as <T extends string>(props: {
  label: string;
  options: { id: T; label: string; note: string }[];
  value: T;
  onChange: (next: T) => void;
}) => React.ReactElement;

/** Signal bars that are also the control: tap a bar to set how good the phone's network is. */
const SignalBars = memo(function SignalBars({
  bidder,
  level,
  onChange,
}: {
  bidder: BidderId;
  level: number;
  onChange: (next: number) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (event: KeyboardEvent, step: number) => {
    event.preventDefault();
    const next = Math.min(SIGNALS.length - 1, Math.max(0, level + step));
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div className="ld-signal">
      <div className="ld-signal-bars" role="radiogroup" aria-label={`Bidder ${bidder}'s network`}>
        {SIGNALS.map((signal, i) => (
          <button
            key={signal.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === level}
            aria-label={`${signal.label}, ${signal.ms} ms each way`}
            tabIndex={i === level ? 0 : -1}
            data-lit={i <= level}
            style={{ "--h": (i + 1) / SIGNALS.length } as React.CSSProperties}
            onClick={() => onChange(i)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowUp") move(event, 1);
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") move(event, -1);
            }}
          >
            <span />
          </button>
        ))}
      </div>
      <span className="ld-signal-read" aria-hidden="true">
        <b>{SIGNALS[level].short}</b> {SIGNALS[level].ms} ms
      </span>
    </div>
  );
});

export default function RaceLab() {
  const [levels, setLevels] = useState<Record<BidderId, number>>({ A: 2, B: 1 });
  const [mode, setMode] = useState<RaceMode>("overwrite");
  const [network, setNetwork] = useState<RaceNetwork>("reliable");
  // Milestone timestamp drives discrete React state; continuous motion runs on compositor refs.
  const [milestone, setMilestone] = useState<number | null>(null);
  const [vertical, setVertical] = useState(false);
  const frame = useRef(0);
  const liveTime = useRef(-1);
  const netRef = useRef<HTMLDivElement>(null);
  const netSize = useRef({ w: 0, h: 0 });
  const trackRef = useRef<HTMLDivElement>(null);
  const trackWidth = useRef(0);
  const headRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const wasRunningRef = useRef(false);
  const pktRefs = useRef<Map<string, HTMLSpanElement>>(new Map());

  const latency = useMemo(() => ({ A: SIGNALS[levels.A].ms, B: SIGNALS[levels.B].ms }), [levels]);
  const result = useMemo(() => simulateRace(latency, mode, network), [latency, mode, network]);
  const packetsById = useMemo(
    () => new Map(result.packets.map((packet) => [packet.id, packet])),
    [result],
  );
  const milestones = useMemo(() => collectMilestones(result), [result]);
  const wires = useMemo(() => wiresFor(vertical), [vertical]);
  const wiresRef = useRef(wires);
  const resultRef = useRef(result);
  const packetsByIdRef = useRef(packetsById);

  useLayoutEffect(() => {
    wiresRef.current = wires;
    resultRef.current = result;
    packetsByIdRef.current = packetsById;
  }, [wires, result, packetsById]);

  const paintContinuous = (nowT: number) => {
    const res = resultRef.current;
    const byId = packetsByIdRef.current;
    const w = wiresRef.current;
    const { w: nw, h: nh } = netSize.current;
    for (const [id, el] of pktRefs.current) {
      const packet = byId.get(id);
      if (!packet) continue;
      const at = packetAt(packet, nowT, w);
      if (nw > 0 && nh > 0) {
        el.style.left = "0px";
        el.style.top = "0px";
        el.style.transform = `translate3d(${((at.x * nw) / 100).toFixed(1)}px, ${((at.y * nh) / 100).toFixed(1)}px, 0) translate(-50%, -50%)`;
      } else {
        el.style.left = `${at.x}%`;
        el.style.top = `${at.y}%`;
        el.style.transform = "translate(-50%, -50%)";
      }
      el.dataset.dropping = String(packet.droppedAt !== undefined && packet.droppedAt - nowT < 60);
    }
    const progress = res.duration > 0 ? Math.min(1, Math.max(0, nowT / res.duration)) : 0;
    if (headRef.current) {
      if (trackWidth.current > 0) {
        headRef.current.style.left = "0px";
        headRef.current.style.transform = `translate3d(${(progress * trackWidth.current).toFixed(1)}px, 0, 0)`;
      } else {
        headRef.current.style.left = `${progress * 100}%`;
      }
    }
    if (clockRef.current) {
      const rounded = Math.round(Math.min(Math.max(0, nowT), res.duration));
      clockRef.current.textContent = `${rounded} ms · ×${SLOW_MOTION} slower`;
    }
  };

  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)");
    const sync = () => setVertical(query.matches);
    sync();
    query.addEventListener("change", sync);
    const netEl = netRef.current;
    const trackEl = trackRef.current;
    const syncGeometry = () => {
      if (netEl) netSize.current = { w: netEl.clientWidth, h: netEl.clientHeight };
      if (trackEl) trackWidth.current = trackEl.clientWidth;
      if (liveTime.current >= 0) paintContinuous(liveTime.current);
    };
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncGeometry) : null;
    if (netEl) observer?.observe(netEl);
    if (trackEl) observer?.observe(trackEl);
    syncGeometry();
    return () => {
      query.removeEventListener("change", sync);
      observer?.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const started = milestone !== null;
  const t = milestone ?? -1;
  const finished = started && t >= result.duration;
  const running = started && !finished;

  const reset = () => {
    cancelAnimationFrame(frame.current);
    liveTime.current = -1;
    setMilestone(null);
    if (headRef.current) headRef.current.style.transform = "translate3d(0px, 0, 0)";
    if (clockRef.current) clockRef.current.textContent = `0 ms · ×${SLOW_MOTION} slower`;
  };

  const run = () => {
    cancelAnimationFrame(frame.current);
    haptic(10);
    if (netRef.current) {
      netSize.current = { w: netRef.current.clientWidth, h: netRef.current.clientHeight };
    }
    if (trackRef.current) trackWidth.current = trackRef.current.clientWidth;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      liveTime.current = result.duration;
      setMilestone(result.duration);
      paintContinuous(result.duration);
      return;
    }
    const startedAt = performance.now();
    let nextIdx = 1;
    liveTime.current = 0;
    setMilestone(0);
    const tick = (now: number) => {
      const next = Math.min(result.duration, (now - startedAt) / SLOW_MOTION);
      liveTime.current = next;
      paintContinuous(next);
      let crossed = -1;
      while (nextIdx < milestones.length && milestones[nextIdx] <= next) {
        crossed = milestones[nextIdx];
        nextIdx += 1;
      }
      if (crossed >= 0) setMilestone(crossed);
      if (next < result.duration) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const choose = (apply: () => void) => {
    reset();
    apply();
  };

  const inFlight = started
    ? result.packets.filter((p) => p.sendAt <= t && (p.droppedAt ?? p.arriveAt) > t)
    : [];
  const losses = started
    ? result.packets.filter((p) => p.droppedAt !== undefined && p.droppedAt <= t)
    : [];
  const writes = started ? result.history.filter((change) => change.at <= t) : [];
  const serverPrice = started ? serverPriceAt(result, t) : RACE_START_PRICE;
  const events = started ? result.events.filter((event) => event.at <= t) : [];
  const verdict = result.lostUpdates > 0 || result.selfOutbids > 0 ? "bad" : "good";
  const bid = rupees(RACE_START_PRICE + RACE_INCREMENT);

  // Sync newly mounted in-flight packets right after a milestone render, before paint.
  useLayoutEffect(() => {
    if (started && liveTime.current >= 0) paintContinuous(liveTime.current);
  }, [milestone, started, vertical]);

  // Restore focus to the run button if disabling it mid-run dropped focus to document.body.
  useEffect(() => {
    if (
      wasRunningRef.current &&
      !running &&
      finished &&
      (!document.activeElement || document.activeElement === document.body)
    ) {
      goRef.current?.focus();
    }
    wasRunningRef.current = running;
  }, [running, finished]);

  return (
    <div className="ld-rl">
      <div className="ld-rl-controls">
        <Segmented
          label="Server rule"
          options={RULES}
          value={mode}
          onChange={(next) => choose(() => setMode(next))}
        />
        <Segmented
          label="Network trouble"
          options={NETWORKS}
          value={network}
          onChange={(next) => choose(() => setNetwork(next))}
        />
      </div>

      <div className="ld-bench" data-orient={vertical ? "v" : "h"} data-running={running}>
        {(["A", "B"] as const).map((bidder) => {
          const status = phoneStatus(result, bidder, t, started);
          return (
            <section
              key={bidder}
              className="ld-phone"
              data-node={bidder}
              aria-label={`Bidder ${bidder}`}
            >
              <header>
                <span className="ld-phone-id" aria-hidden="true">
                  {bidder}
                </span>
                <span className="ld-phone-status" data-tone={status.tone}>
                  {status.text}
                </span>
              </header>
              <p className="ld-phone-price">
                <span className="ld-anno">Sees</span>
                <b>{rupees(priceSeenBy(result, bidder, t))}</b>
              </p>
              <SignalBars
                bidder={bidder}
                level={levels[bidder]}
                onChange={(next) => choose(() => setLevels((now) => ({ ...now, [bidder]: next })))}
              />
            </section>
          );
        })}

        <div className="ld-net" ref={netRef} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="ld-net-wire" d={wirePath(wires.A)} />
            <path className="ld-net-wire" d={wirePath(wires.B)} />
          </svg>
          {losses.map((packet) => {
            const at = packetAt(packet, packet.droppedAt!, wires);
            return (
              <span
                key={`x${packet.id}`}
                className="ld-net-loss"
                style={{ "--x": at.x, "--y": at.y } as React.CSSProperties}
              >
                ✕
              </span>
            );
          })}
          {inFlight.map((packet) => {
            const at = packetAt(packet, t, wires);
            const dropping = packet.droppedAt !== undefined && packet.droppedAt - t < 60;
            return (
              <span
                key={packet.id}
                ref={(el) => {
                  if (el) pktRefs.current.set(packet.id, el);
                  else pktRefs.current.delete(packet.id);
                }}
                className="ld-pkt"
                data-kind={packet.kind}
                data-dropping={dropping}
                style={{ left: `${at.x}%`, top: `${at.y}%`, transform: "translate(-50%, -50%)" }}
              >
                {packet.kind === "bid"
                  ? `${packet.requestId} ${rupees(packet.amount)}`
                  : packet.kind === "ack"
                    ? `✓ ${packet.requestId}`
                    : packet.kind === "reject"
                      ? `✕ ${packet.requestId}`
                      : rupees(packet.amount)}
              </span>
            );
          })}
        </div>

        <section className="ld-server" aria-label="Server">
          <span className="ld-anno">Server · price</span>
          <b className="ld-server-price" key={serverPrice}>
            {rupees(serverPrice)}
          </b>
          <div className="ld-tally" aria-hidden="true">
            {writes.map((change, i) => {
              const before = i === 0 ? RACE_START_PRICE : writes[i - 1].price;
              return <i key={change.at} data-lost={change.price <= before} />;
            })}
          </div>
          <span className="ld-anno">
            {writes.length} {writes.length === 1 ? "write" : "writes"} stored
          </span>
        </section>
      </div>

      <div className="ld-rl-run">
        <button
          ref={goRef}
          type="button"
          className="ld-key ld-soft ld-key-signal ld-rl-go"
          style={softStyle("signal")}
          onClick={run}
          disabled={running}
        >
          <SoftLayers />
          <span>{running ? "Bidding…" : finished ? "Run again ↺" : `Both bid ${bid} at once`}</span>
        </button>
        <div className="ld-rl-clock" aria-hidden="true">
          <div className="ld-rl-track" ref={trackRef}>
            {result.events.map((event) => (
              <i
                key={`${event.at}-${event.text}`}
                data-tone={event.tone}
                data-seen={started && event.at <= t}
                style={{ "--at": event.at / result.duration } as React.CSSProperties}
              />
            ))}
            <span ref={headRef} className="ld-rl-head" />
          </div>
          <span ref={clockRef} className="ld-anno">
            0 ms · ×{SLOW_MOTION} slower
          </span>
        </div>
      </div>

      <div className="ld-rl-out">
        <p className="ld-rl-verdict" role="status" data-verdict={finished ? verdict : undefined}>
          {finished
            ? summarizeRace(result)
            : running
              ? "Watch the server's writes: a grey mark moved the price, a red one did not."
              : "Both bidders see the same price and bid at the same moment. Who does the server believe?"}
        </p>
        <ol className="ld-rl-log" aria-label="What happened">
          {events.map((event) => (
            <li key={`${event.at}-${event.text}`} data-tone={event.tone}>
              <span className="ld-anno">{Math.round(event.at)} ms</span>
              {event.text}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
