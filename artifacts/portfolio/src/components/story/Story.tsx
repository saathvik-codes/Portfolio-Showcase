import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, FileText, Pause, Play, Power, RotateCcw, Send, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { profile } from "@/data/portfolioData";
import Lottie, { type LottieName } from "../Lottie";
import { CableBridge, Charminar, Fort, Gopuram, NightRoom, Platform, Towers } from "./landmarks";

interface Scene {
  id: string; where: string; title: string; text: string;
  Landmark: ComponentType; prop?: LottieName; propClass?: string; loop?: boolean;
  sky: string; hill: string; ground: string; night?: boolean;
}

// One question runs through it: what happens when it breaks? Every figure is on the resume.
const scenes: Scene[] = [
  { id: "start", where: "Hyderabad, 2021", title: "It starts with a question.", text: "Maths and physics came first: 98.8% in Class XII. Then code, and a question that stuck. What happens when it breaks?",
    Landmark: Charminar, sky: "#f4e6cc", hill: "#dcc9a4", ground: "#b98d56" },
  { id: "college", where: "Kurnool, 2023", title: "Somewhere to take things apart.", text: "Computer Science at IIITDM Kurnool. Operating systems, networks, databases: three ways to find out why things fail.",
    Landmark: Fort, prop: "gradcap", propClass: "right-[8%] bottom-[46%] h-24 w-24 sm:h-36 sm:w-36", sky: "#f6ead0", hill: "#d6cfa6", ground: "#a98f5a" },
  { id: "first", where: "Hyderabad, 2024", title: "The first real users.", text: "At AIMaster.live, 20+ API endpoints and slow queries made 15% faster. Now when something broke, someone noticed.",
    Landmark: CableBridge, prop: "coder", propClass: "right-[2%] bottom-[10%] h-32 w-32 sm:h-56 sm:w-56", sky: "#e6eadc", hill: "#b9c9b4", ground: "#7f9a7d" },
  { id: "ship", where: "Chennai, 2026", title: "Releases, without holding your breath.", text: "At Caterworld.ai, 10 modules were released by hand. A pipeline now builds, tests and deploys them.",
    Landmark: Gopuram, prop: "rocket", propClass: "right-[4%] bottom-[34%] h-32 w-32 sm:h-52 sm:w-52 rotate-[12deg]", sky: "#f5d3ad", hill: "#e0a877", ground: "#b4703f" },
  { id: "voice", where: "Gurugram, 2026", title: "Software that picks up the phone.", text: "At Darwix AI, voice agents screen candidates and hand over the good ones. 1,500+ people so far, so it has to keep working.",
    Landmark: Towers, prop: "voice", propClass: "right-[4%] bottom-[58%] h-16 w-44 sm:h-24 sm:w-72", sky: "#e2a983", hill: "#a9634a", ground: "#6f4334" },
  { id: "plug", where: "Late, at a desk", title: "So I broke something on purpose.", text: "QuorumDB is a database I wrote to be unplugged. This is one of its three servers. Go ahead.",
    Landmark: NightRoom, sky: "#1c1814", hill: "#2a241d", ground: "#3a3027", night: true },
  { id: "next", where: "Next stop", title: "What should I keep running for you?", text: "I graduate in May 2027. I'm looking for a 2027 internship or a full-time team that cares about the same question.",
    Landmark: Platform, prop: "train", propClass: "right-[3%] bottom-[8%] h-32 w-32 sm:h-56 sm:w-56", sky: "#f8e3ae", hill: "#e3bd78", ground: "#b4823c" },
];

const HOLD = 7500;      // ms a scene stays up when playing
const WALK = 1.7;       // s spent walking between scenes

function PlugScene({ onPulled }: { onPulled: () => void }) {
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
    <div className="absolute bottom-[14%] right-[4%] flex flex-col items-center sm:right-[18vw]">
      <div className="flex gap-2 sm:gap-4">
        {[0, 1, 2].map((i) => {
          const dead = off && i === 1;
          return <Lottie key={i} name="server" playing={!dead} className={`h-14 w-20 transition-all duration-500 sm:h-24 sm:w-36 ${dead ? "translate-y-3 rotate-[-8deg] opacity-30 grayscale" : ""}`} />;
        })}
      </div>
      {off ? (
        <p role="status" className="mt-4 text-center text-[#f4eee2]">
          <span className="display block text-3xl tabular-nums sm:text-5xl">{n.toLocaleString("en-IN")} writes</span>
          <span className="mt-1 block text-sm text-[#f3c98a] sm:text-base">0 failed, in the real chaos test.</span>
        </p>
      ) : (
        <button onClick={() => { setOff(true); onPulled(); }} className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-[#d0683a]">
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
  const small = window.innerWidth < 640;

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
            <motion.div aria-hidden className="absolute h-20 w-20 rounded-full sm:h-32 sm:w-32"
              animate={{ left: `${small ? 8 + at * 11 : 62 + at * 4}%`, top: small ? (s.night ? "35%" : "38%") : s.night ? "9%" : `${16 + Math.abs(at - 2) * 5}%`, backgroundColor: s.night ? "#f3e3b4" : at > 2 && !last ? "#c9572a" : "#e9b44c", scale: s.night ? 0.55 : 1 }} transition={pan} />

            {/* Far hills move slower than the town, the town slower than the road */}
            <motion.svg aria-hidden viewBox="0 0 2800 300" preserveAspectRatio="none" className="absolute bottom-[12%] left-0 h-[34%] w-[220%] max-w-none"
              animate={{ x: `${(-at / (n - 1)) * 54}%`, color: s.hill }} transition={pan}>
              <path fill="currentColor" d="M0 300 V190 Q160 60 340 170 T700 130 Q860 20 1040 160 T1420 120 Q1600 40 1780 170 T2160 110 Q2340 30 2520 150 T2800 120 V300z" />
            </motion.svg>

            <motion.div aria-hidden className="absolute bottom-[12%] left-0 flex h-[42%] sm:h-[56%]" style={{ width: `${n * 100}%` }} animate={{ x: `${(-at / n) * 100}%` }} transition={pan}>
              {scenes.map(({ id, Landmark }) => (
                <div key={id} className="flex h-full items-end justify-center sm:justify-end sm:pr-[15vw]" style={{ width: `${100 / n}%` }}><Landmark /></div>
              ))}
            </motion.div>

            <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-[12.2%]" animate={{ backgroundColor: s.ground }} transition={pan}>
              <motion.div className="absolute inset-x-0 top-[38%] h-[3px] opacity-60"
                style={{ backgroundImage: "repeating-linear-gradient(90deg, #fbf8f1 0 34px, transparent 34px 68px)" }}
                animate={{ backgroundPositionX: `${-at * 1088}px` }} transition={pan} />
            </motion.div>

            {/* What belongs to this stop */}
            <AnimatePresence>
              {!walking && s.prop && (
                <motion.div key={s.id} className={`absolute ${s.propClass}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ type: "spring", stiffness: 120, damping: 14 }}>
                  <Lottie name={s.prop} className="h-full w-full" />
                </motion.div>
              )}
              {!walking && s.id === "plug" && (
                <motion.div key="plug" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}><PlugScene onPulled={() => setPlaying(false)} /></motion.div>
              )}
            </AnimatePresence>

            {/* The traveller never leaves the frame; the world moves past */}
            <div className="absolute bottom-[8.5%] left-[4%] h-[25%] sm:left-[20%] sm:h-[34%]" style={{ aspectRatio: "480 / 750" }}>
              <Lottie name="traveller" playing={walking} className="h-full w-full" />
            </div>

            {/* Words */}
            <div className="absolute inset-x-0 top-20 px-6 sm:top-24 sm:px-12 lg:px-20">
              <AnimatePresence mode="wait">
                <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.35, duration: 0.5 } }} exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }} className={`max-w-xl ${fg}`} aria-live="polite">
                  <p className={`hand text-2xl sm:text-3xl ${s.night ? "text-[#f3c98a]" : "text-rust"}`}>{s.where}</p>
                  <h2 className="display mt-1 text-[2rem] sm:text-5xl lg:text-6xl">{s.title}</h2>
                  <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed sm:text-lg">{s.text}</p>
                  {last && (
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button onClick={() => leave("contact")} className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-accent"><Send size={16} aria-hidden /> Write to me</button>
                      <a href={profile.resumePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-sm border border-ink px-5 py-3 text-sm font-medium text-ink hover:bg-ink hover:text-paper"><FileText size={16} aria-hidden /> Resume</a>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="absolute inset-x-0 top-0 flex items-center gap-4 p-4 sm:px-12 lg:px-20">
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
            <div className="absolute bottom-4 right-4 flex gap-2 sm:right-12 lg:right-20 [&>button]:bg-paper/90 [&>button]:text-ink [&>button]:border-ink/20">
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
