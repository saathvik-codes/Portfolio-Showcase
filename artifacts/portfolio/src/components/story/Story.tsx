import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, FileText, Pause, Play, Power, RotateCcw, Send, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { profile } from "@/data/portfolioData";
import Lottie, { type LottieName } from "../Lottie";
import { CableBridge, Charminar, Fort, Gopuram, NightRoom, Platform, Towers } from "./landmarks";

interface Scene {
  id: string; where: string; title: string; text: string;
  Landmark: ComponentType; prop?: LottieName;
  /** Size and place of the prop, in landmark heights, measured from the right edge of the ground line. */
  at?: { w: number; h: number; right: number; bottom: number; turn?: number };
  sky: string; hill: string; ground: string; night?: boolean;
}

// One question runs through it: what happens when it breaks? Every figure is on the resume.
const scenes: Scene[] = [
  { id: "start", where: "Hyderabad, 2021", title: "It starts with a question.", text: "Maths and physics came first: 98.8% in Class XII. Then code, and a question that stuck. What happens when it breaks?",
    Landmark: Charminar, sky: "#f4e6cc", hill: "#dcc9a4", ground: "#b98d56" },
  { id: "college", where: "Kurnool, 2023", title: "Somewhere to take things apart.", text: "Computer Science at IIITDM Kurnool. Operating systems, networks, databases: three ways to find out why things fail.",
    Landmark: Fort, prop: "gradcap", at: { w: .3, h: .3, right: .06, bottom: .66 }, sky: "#f6ead0", hill: "#d6cfa6", ground: "#a98f5a" },
  { id: "first", where: "Hyderabad, 2024", title: "The first real users.", text: "At AIMaster.live, 20+ API endpoints and slow queries made 15% faster. Now when something broke, someone noticed.",
    Landmark: CableBridge, prop: "coder", at: { w: .46, h: .46, right: .02, bottom: -.03 }, sky: "#e6eadc", hill: "#b9c9b4", ground: "#7f9a7d" },
  { id: "ship", where: "Chennai, 2026", title: "Releases, without holding your breath.", text: "At Caterworld.ai, 10 modules were released by hand. A pipeline now builds, tests and deploys them.",
    Landmark: Gopuram, prop: "rocket", at: { w: .42, h: .42, right: .02, bottom: .5, turn: 12 }, sky: "#f5d3ad", hill: "#e0a877", ground: "#b4703f" },
  { id: "voice", where: "Gurugram, 2026", title: "Software that picks up the phone.", text: "At Darwix AI, voice agents screen candidates and hand over the good ones. 1,500+ people so far, so it has to keep working.",
    Landmark: Towers, prop: "voice", at: { w: .56, h: .18, right: .06, bottom: 1.02 }, sky: "#e2a983", hill: "#a9634a", ground: "#6f4334" },
  { id: "plug", where: "Late, at a desk", title: "So I broke something on purpose.", text: "QuorumDB is a database I wrote to be unplugged. This is one of its three servers. Go ahead.",
    Landmark: NightRoom, sky: "#1c1814", hill: "#2a241d", ground: "#3a3027", night: true },
  { id: "next", where: "Next stop", title: "What should I keep running for you?", text: "I graduate in May 2027. I'm looking for a 2027 internship or a full-time team that cares about the same question.",
    Landmark: Platform, prop: "train", at: { w: .46, h: .46, right: .02, bottom: -.09 }, sky: "#f8e3ae", hill: "#e3bd78", ground: "#b4823c" },
];

const HOLD = 7500;      // ms a scene stays up when playing
const WALK = 1.7;       // s spent walking between scenes

const clamp = (lo: number, v: number, hi: number) => Math.max(lo, Math.min(v, hi));

/**
 * Splits the screen so words and pictures never share space, whatever the size:
 * side by side when it is wide, words above and the scene below when it is tall.
 * `textH` is the tallest of the seven texts, so the scene does not jump between stops.
 */
function plan(w: number, h: number, textH: number) {
  const side = w / h >= 1.2;
  const pad = w >= 1024 ? 80 : w >= 640 ? 48 : 24;
  const ground = Math.max(h * 0.12, 68);
  const textTop = h < 620 ? 62 : h < 760 ? 72 : 88;
  const left = side ? w * 0.47 : 0;
  const top = side ? textTop : textTop + textH + 14;
  const width = side ? w - left - pad * 0.5 : w;
  const height = Math.max(h - ground - top, 90);
  const land = Math.min(height * 0.8, h * 0.56, (width * (side ? 0.94 : w < 640 ? 1.15 : 0.8)) * 0.7);
  const walker = Math.min(land * 0.72, h * 0.34);
  return {
    side, pad, ground, textTop, left, top, width, height, land, walker,
    textW: side ? left - pad - walker * 0.2 : w - pad * 2,
    // room the walker takes from the picture
    shift: side || w >= 640 ? walker * 0.42 : 0,
    sun: Math.min(w * 0.2, 128, height * 0.34),
    type: {
      where: clamp(19, h * 0.036, 30), title: clamp(25, Math.min(w * (side ? 0.042 : 0.082), h * 0.07), side ? 60 : 48),
      text: clamp(13.5, Math.min(h * 0.026, w * 0.045), 18),
    },
  };
}
type Plan = ReturnType<typeof plan>;

/** The words of one stop. Also rendered invisibly, all seven at once, to measure the tallest. */
function Words({ s, l, last, onWrite }: { s: Scene; l: Plan; last: boolean; onWrite?: () => void }) {
  const btn = "inline-flex items-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium sm:px-5";
  return (
    <>
      <p className={`hand leading-tight ${s.night ? "text-[#f3c98a]" : "text-rust"}`} style={{ fontSize: l.type.where }}>{s.where}</p>
      <h2 className="display mt-1" style={{ fontSize: l.type.title }}>{s.title}</h2>
      <p className="max-w-md leading-relaxed" style={{ fontSize: l.type.text, marginTop: l.type.text * 0.8 }}>{s.text}</p>
      {last && (
        <div className="flex flex-wrap gap-2.5" style={{ marginTop: l.type.text }}>
          <button onClick={onWrite} className={`${btn} border-ink bg-ink text-paper hover:border-accent hover:bg-accent`}><Send size={16} aria-hidden /> Write to me</button>
          <a href={profile.resumePath} target="_blank" rel="noreferrer" className={`${btn} border-ink text-ink hover:bg-ink hover:text-paper`}><FileText size={16} aria-hidden /> Resume</a>
        </div>
      )}
    </>
  );
}

function PlugScene({ l, onPulled }: { l: Plan; onPulled: () => void }) {
  const beside = l.walker * 0.64 + (l.side ? 0 : l.pad * 0.6);
  const rack = Math.min(l.land * 0.28, (l.width - beside - 24) / 3.3);
  const [off, setOff] = useState(false);
  const [n, setN] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!off) return;
    if (reduce) { setN(17658); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const k = Math.min((t - t0) / 2200, 1);
      setN(Math.round(17658 * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [off, reduce]);
  return (
    <div className="absolute inset-x-0 flex flex-col items-center" style={{ bottom: l.land * 0.06, paddingLeft: beside, gap: l.land * 0.07 }}>
      <div className="flex" style={{ gap: rack * 0.1 }}>
        {[0, 1, 2].map((i) => {
          const dead = off && i === 1;
          return <Lottie key={i} name="server" playing={!dead} style={{ width: rack, height: rack * 0.71 }} className={`transition-all duration-500 ${dead ? "translate-y-3 rotate-[-8deg] opacity-30 grayscale" : ""}`} />;
        })}
      </div>
      {off ? (
        <p role="status" className="text-center text-[#f4eee2]">
          <span className="display block tabular-nums" style={{ fontSize: clamp(22, l.land * 0.13, 46) }}>{n.toLocaleString("en-IN")} writes</span>
          <span className="mt-0.5 block text-sm text-[#f3c98a]">0 failed, in the real chaos test.</span>
        </p>
      ) : (
        <button onClick={() => { setOff(true); onPulled(); }} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-[#d0683a]">
          <Power size={16} aria-hidden /> Pull the plug
        </button>
      )}
    </div>
  );
}

export default function Story({ onClose, onNavigate }: { onClose: () => void; onNavigate: (id: string) => void }) {
  const [at, setAt] = useState(0);
  const [walking, setWalking] = useState(true);
  const [playing, setPlaying] = useState(true);
  const reduce = useReducedMotion();
  const touch = useRef<number | null>(null);
  const s = scenes[at];
  const last = at === scenes.length - 1;
  const [ruler, setRuler] = useState<HTMLDivElement | null>(null);   // state, not a ref: the dialog mounts in a portal
  const [l, setL] = useState(() => plan(window.innerWidth, window.innerHeight, 260));

  // Re-plan on resize, rotation, and once the fonts are in.
  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth, h = window.innerHeight;
      const tall = Math.max(0, ...Array.from(ruler?.children ?? [], (c) => (c as HTMLElement).offsetHeight));
      setL((was) => { const now = plan(w, h, tall); return JSON.stringify(now) === JSON.stringify(was) ? was : now; });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (ruler) for (const c of Array.from(ruler.children)) ro.observe(c);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [ruler]);

  const to = useCallback((i: number) => setAt(Math.max(0, Math.min(scenes.length - 1, i))), []);

  // Walk while the landscape moves, then stop at the scene.
  useEffect(() => {
    setWalking(true);
    const id = setTimeout(() => setWalking(false), (at === 0 ? 1.2 : WALK) * 1000);
    return () => clearTimeout(id);
  }, [at]);

  // The plug scene waits for the visitor instead of moving on.
  useEffect(() => {
    if (!playing || last || s.id === "plug" || reduce) return;
    const id = setTimeout(() => to(at + 1), HOLD);
    return () => clearTimeout(id);
  }, [at, playing, last, s.id, reduce, to]);

  const leave = (id: string) => { onClose(); setTimeout(() => onNavigate(id), 60); };
  const pan = { duration: reduce ? 0 : WALK, ease: [0.45, 0.05, 0.35, 1] as const };
  const n = scenes.length;
  const words: CSSProperties = { left: l.pad, top: l.textTop, width: Math.min(l.textW, 600) };
  const fg = s.night ? "text-[#f4eee2]" : "text-ink";
  const ctl = `grid h-11 w-11 place-items-center rounded-full border ${s.night ? "border-[#f4eee2]/40 text-[#f4eee2] hover:bg-[#f4eee2] hover:text-ink" : "border-ink/30 text-ink hover:bg-ink hover:text-paper"} disabled:opacity-30`;

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
          data-lenis-prevent
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") to(at + 1);
            if (e.key === "ArrowLeft") to(at - 1);
          }}
          onPointerDown={(e) => { touch.current = e.pointerType === "touch" ? e.clientX : null; }}
          onPointerUp={(e) => {
            if (touch.current === null) return;
            const dx = e.clientX - touch.current; touch.current = null;
            if (Math.abs(dx) > 60) to(at + (dx < 0 ? 1 : -1));
          }}
          className="fixed inset-0 z-[90] touch-pan-y overflow-hidden outline-none"
        >
          <Dialog.Title className="sr-only">The story: what happens when it breaks?</Dialog.Title>
          <motion.div className="absolute inset-0" initial={{ opacity: 0, backgroundColor: scenes[0].sky }} animate={{ opacity: 1, backgroundColor: s.sky }} transition={{ opacity: { duration: 0.35 }, backgroundColor: pan }}>

            {/* Sun by day, moon by night */}
            <motion.div aria-hidden className="absolute rounded-full" style={{ width: l.sun, height: l.sun }} initial={false}
              animate={{ left: l.left + l.width * (l.side ? 0.3 + at * 0.07 : 0.06 + at * 0.12), top: l.top + (l.side ? l.height * 0.04 * Math.abs(at - 2) : 0), backgroundColor: s.night ? "#f3e3b4" : at > 2 && !last ? "#c9572a" : "#e9b44c", scale: s.night ? 0.55 : 1 }} transition={pan} />

            {/* Far hills move slower than the town, the town slower than the road */}
            <motion.svg aria-hidden viewBox="0 0 2800 300" preserveAspectRatio="none" className="absolute left-0 w-[220%] max-w-none" style={{ bottom: l.ground, height: l.land * 0.75 }}
              animate={{ x: `${(-at / (n - 1)) * 54}%`, color: s.hill }} transition={pan}>
              <path fill="currentColor" d="M0 300 V190 Q160 60 340 170 T700 130 Q860 20 1040 160 T1420 120 Q1600 40 1780 170 T2160 110 Q2340 30 2520 150 T2800 120 V300z" />
            </motion.svg>

            <motion.div aria-hidden className="absolute left-0 flex" style={{ width: `${n * 100}%`, bottom: l.ground, height: l.land }} animate={{ x: `${(-at / n) * 100}%` }} transition={pan}>
              {scenes.map(({ id, Landmark }) => (
                <div key={id} className="flex h-full items-end justify-center [overflow-x:clip]" style={{ width: `${100 / n}%`, paddingLeft: l.left + l.shift, paddingRight: l.side ? l.pad * 0.5 : 0 }}><Landmark /></div>
              ))}
            </motion.div>

            <motion.div aria-hidden className="absolute inset-x-0 bottom-0" style={{ height: l.ground + 1 }} animate={{ backgroundColor: s.ground }} transition={pan}>
              <motion.div className="absolute inset-x-0 top-[38%] h-[3px] opacity-60"
                style={{ backgroundImage: "repeating-linear-gradient(90deg, #fbf8f1 0 34px, transparent 34px 68px)" }}
                animate={{ backgroundPositionX: `${-at * 1088}px` }} transition={pan} />
            </motion.div>

            {/* What belongs to this stop */}
            <div className="pointer-events-none absolute [&_button]:pointer-events-auto" style={{ left: l.left, width: l.width, bottom: l.ground, height: l.land }}>
              <AnimatePresence>
                {!walking && s.prop && s.at && (
                  <motion.div key={s.id} className="absolute" style={{ width: s.at.w * l.land, height: s.at.h * l.land, right: s.at.right * l.land, bottom: s.at.bottom * l.land, rotate: s.at.turn ?? 0 }}
                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ type: "spring", stiffness: 120, damping: 14 }}>
                    <Lottie name={s.prop} className="h-full w-full" />
                  </motion.div>
                )}
                {!walking && s.id === "plug" && (
                  <motion.div key="plug" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}><PlugScene l={l} onPulled={() => setPlaying(false)} /></motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* The traveller never leaves the frame; the world moves past */}
            <div className="absolute" style={{ aspectRatio: "480 / 750", height: l.walker, bottom: l.ground * 0.72, left: l.side ? l.left - l.walker * 0.12 : l.pad * 0.6 }}>
              <Lottie name="traveller" playing={walking} className="h-full w-full" />
            </div>

            {/* Words */}
            <div className={`absolute ${fg}`} style={words} aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.35, duration: 0.5 } }} exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}>
                  <Words s={s} l={l} last={last} onWrite={() => leave("contact")} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div ref={setRuler} aria-hidden className="pointer-events-none invisible absolute" style={words}>
              {scenes.map((x, i) => <div key={x.id} className="absolute inset-x-0 top-0"><Words s={x} l={l} last={i === n - 1} /></div>)}
            </div>

            {/* Controls */}
            <div className={`absolute inset-x-0 top-0 flex items-center gap-4 px-4 sm:px-12 lg:px-20 ${l.textTop < 70 ? "py-2" : "py-4"}`}>
              <ol className="flex flex-1 gap-1.5">
                {scenes.map((x, i) => (
                  <li key={x.id} className="flex-1">
                    <button onClick={() => to(i)} aria-label={`${i + 1} of ${n}: ${x.where}`} aria-current={i === at ? "step" : undefined} className="block w-full py-3">
                      <span className={`block h-1 rounded-full transition-colors duration-500 ${i <= at ? (s.night ? "bg-[#f3c98a]" : "bg-accent") : s.night ? "bg-[#f4eee2]/25" : "bg-ink/20"}`} />
                    </button>
                  </li>
                ))}
              </ol>
              <button onClick={onClose} aria-label="Close the story" className={ctl}><X size={18} /></button>
            </div>
            <div className="absolute bottom-3 right-4 flex gap-2 sm:right-12 lg:right-20 [&>button]:bg-paper/90 [&>button]:text-ink [&>button]:border-ink/20">
              {last
                ? <button onClick={() => { setPlaying(true); to(0); }} aria-label="Start again" className={ctl}><RotateCcw size={17} /></button>
                : !reduce && <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"} className={ctl}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>}
              <button onClick={() => to(at - 1)} disabled={at === 0} aria-label="Previous stop" className={ctl}><ArrowLeft size={17} /></button>
              <button onClick={() => to(at + 1)} disabled={last} aria-label="Next stop" className={ctl}><ArrowRight size={17} /></button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
