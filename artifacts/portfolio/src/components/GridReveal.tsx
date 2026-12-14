import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { BadgeCheck, Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { communityAndHackathons } from "@/data/portfolioData";
import Lottie from "./Lottie";

type Event = (typeof communityAndHackathons)[number];

/** wait: off screen · ride: scooter arrives · drop: parcel lands · open: it opens · done: the result */
type Phase = "wait" | "ride" | "drop" | "open" | "done";
const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  ride: ["drop", 1500], drop: ["open", 800], open: ["done", 1150],
};
const EASE = [0.16, 1, 0.3, 1] as const;

const CONFETTI = Array.from({ length: 34 }, (_, i) => {
  const a = -Math.PI / 2 + ((i / 33) - 0.5) * 2.5, r = 190 + ((i * 67) % 190);
  return {
    x: Math.cos(a) * r * 1.6, y: Math.sin(a) * r, turn: (i % 2 ? 1 : -1) * (200 + (i * 53) % 360),
    color: ["#ffe51a", "#fff6cf", "#8fc0ff", "#ffffff"][i % 4], delay: (i % 6) * 0.025, round: i % 5 === 0,
  };
});

/**
 * The Flipkart GRiD result, told as a quick-commerce delivery: a scooter drops a parcel, it opens, the result
 * comes out as a coupon. Plays once when scrolled to; a click skips it, and reduced motion goes straight to the end.
 */
export default function GridReveal({ event }: { event: Event }) {
  const box = useRef<HTMLElement>(null);
  const seen = useInView(box, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("wait");
  const [run, setRun] = useState(0);

  useEffect(() => { if (seen && !reduce) setPhase((p) => (p === "wait" ? "ride" : p)); }, [seen, reduce]);
  useEffect(() => {
    const step = NEXT[phase];
    if (!step) return;
    const t = window.setTimeout(() => setPhase(step[0]), step[1]);
    return () => window.clearTimeout(t);
  }, [phase]);

  const done = !!reduce || phase === "done";
  const name = event.event ?? event.label;
  const [first, ...last] = (event.result ?? "Finalist").split(" ");
  const rise = (i: number) => ({
    initial: false as const,
    animate: done ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
    transition: done && !reduce ? { duration: 0.7, ease: EASE, delay: 0.25 + i * 0.09 } : { duration: 0 },
  });

  return (
    <article ref={box} className="grid-reveal relative isolate overflow-hidden rounded-[18px] text-white">
      <div aria-hidden className="grid-rays" />

      <div className="relative grid items-center gap-10 p-7 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:p-14">
        <div>
          <motion.p {...rise(0)} className="text-sm font-medium text-white/90">
            {event.org ?? "Hackathon"}{event.date ? `, ${event.date}` : ""}
          </motion.p>
          <motion.h3 {...rise(1)} className="speed mt-3 text-[clamp(1.7rem,9vw,3rem)] md:text-[clamp(2.5rem,5.4vw,4.6rem)]">{name}</motion.h3>
          {event.tagline && <motion.p {...rise(2)} className="mt-3 text-lg font-semibold italic text-white">{event.tagline}</motion.p>}
          <motion.p {...rise(3)} className="mt-5 max-w-xl leading-relaxed text-white/90">{event.sub}</motion.p>

          {event.steps && (
            <motion.ol {...rise(4)} className="mt-8 flex max-w-xl flex-col gap-4 sm:flex-row sm:gap-0">
              {event.steps.map((s, i) => (
                <li key={s} className="relative flex flex-1 items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5">
                  {i < event.steps!.length - 1 && (
                    <motion.span aria-hidden className="absolute left-7 right-1 top-[11px] hidden h-0.5 origin-left bg-[#ffe51a] sm:block"
                      initial={false} animate={{ scaleX: done ? 1 : 0 }}
                      transition={done && !reduce ? { duration: 0.5, delay: 0.9 + i * 0.4 } : { duration: 0 }} />
                  )}
                  <motion.span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#ffe51a] text-[#002a86]"
                    initial={false} animate={{ scale: done ? 1 : 0 }}
                    transition={done && !reduce ? { type: "spring", stiffness: 420, damping: 17, delay: 0.8 + i * 0.4 } : { duration: 0 }}>
                    <Check size={14} strokeWidth={3} />
                  </motion.span>
                  <span className="text-sm font-medium sm:pr-4">{s}</span>
                </li>
              ))}
            </motion.ol>
          )}

          <motion.div {...rise(5)} className="mt-9 flex flex-wrap items-center gap-3">
            {event.verifyUrl && (
              <a href={event.verifyUrl} target="_blank" rel="noreferrer noopener"
                className="inline-flex items-center gap-2 rounded-full bg-[#ffe51a] px-5 py-3 text-sm font-semibold text-[#06256e] transition-transform hover:scale-[1.04]">
                <BadgeCheck size={16} aria-hidden /> View certificate
              </a>
            )}
            {!reduce && (
              <button type="button" onClick={() => { setRun((n) => n + 1); setPhase("ride"); }}
                className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-3 text-sm font-medium text-white hover:bg-white/15">
                <RotateCcw size={15} aria-hidden /> Replay
              </button>
            )}
          </motion.div>
        </div>

        <motion.div className="relative order-first mx-auto w-full max-w-[270px] md:order-none md:w-[270px] lg:w-[300px]" initial={false}
          animate={done ? { opacity: 1, scale: 1, rotate: 3, y: 0 } : { opacity: 0, scale: 0.25, rotate: -22, y: 130 }}
          transition={done && !reduce ? { type: "spring", stiffness: 150, damping: 13, delay: 0.12 } : { duration: 0 }}
          whileHover={reduce ? undefined : { rotate: 0, scale: 1.03 }}>
          <div className="coupon h-full px-8 pb-7 pt-9 text-center">
            <Lottie key={run} name="trophy" loop={false} playing={done} replayOnHover className="mx-auto -my-6 h-44 w-44" />
            <p className="mt-4 text-lg font-semibold text-[#002a86]">{first}</p>
            <p className="text-[2rem] font-bold leading-[1.02] tracking-tight text-[#0a46c2]">{last.join(" ")}</p>
            <p className="mt-6 border-t-2 border-dashed border-[#0a46c2]/30 pt-5 text-sm font-medium text-[#33406b]">{name}</p>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {!done && (
          <motion.button key={run} type="button" aria-label={`Skip the animation and show the ${name} result`}
            onClick={() => setPhase("done")}
            className="grid-reveal absolute inset-0 z-10 block w-full cursor-pointer overflow-hidden text-left"
            initial={{ clipPath: "circle(150% at 50% min(78%, 420px))" }} animate={{ clipPath: "circle(150% at 50% min(78%, 420px))" }}
            exit={{ clipPath: "circle(0% at 50% min(78%, 420px))" }} transition={{ duration: 0.65, ease: [0.7, 0, 0.3, 1] }}>
            <span aria-hidden className="grid-rays" />
            {/* On phones the panel is taller than the screen, so the scene stays in its top 540px */}
            <span aria-hidden className="absolute inset-x-0 bottom-0 top-[500px] block bg-[#002a86]" />
            <span className="absolute inset-x-0 top-0 block h-[min(100%,540px)]">
            <motion.span className="speed absolute inset-x-0 top-[13%] block text-center text-[clamp(2.6rem,8vw,5.6rem)]"
              initial={{ x: "-60%", opacity: 0 }} animate={phase === "wait" ? {} : { x: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}>Special delivery</motion.span>

            <span aria-hidden className="absolute inset-x-0 bottom-0 block h-[16%] bg-[#002a86]" />
            <span aria-hidden className="road-dash absolute inset-x-0 bottom-[7%] block h-1" data-moving={phase === "ride" || undefined} />

            <motion.span aria-hidden className="absolute bottom-[11%] block w-[clamp(170px,26vw,290px)] -translate-x-1/2"
              initial={{ left: "-30%" }}
              animate={{ left: phase === "wait" ? "-30%" : phase === "ride" ? "50%" : "135%" }}
              transition={phase === "ride" ? { duration: 1.4, ease: [0.2, 0.75, 0.3, 1] } : { duration: 0.95, ease: [0.6, 0, 0.9, 0.5] }}>
              <Lottie name="scooter" playing={phase !== "wait"} className="aspect-[345/290] w-full" />
            </motion.span>

            {(phase === "drop" || phase === "open") && (
              <motion.span aria-hidden className="absolute bottom-[9%] left-1/2 block w-[clamp(130px,17vw,190px)]"
                initial={{ x: "-95%", y: -70, scale: 0.35, rotate: -12 }}
                animate={{ x: "-50%", y: [-70, -120, 0], scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", y: { duration: 0.6, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] } }}>
                <Lottie name="parcel" loop={false} speed={1.9} playing={phase === "open"} className="aspect-[790/700] w-full" />
              </motion.span>
            )}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {phase === "done" && !reduce && (
        <div key={run} aria-hidden className="pointer-events-none absolute left-1/2 top-[min(72%,400px)] z-20">
          {CONFETTI.map((c, i) => (
            <motion.span key={i} className={`absolute block ${c.round ? "h-2.5 w-2.5 rounded-full" : "h-4 w-2 rounded-[2px]"}`}
              style={{ background: c.color }} initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{ x: c.x, y: [0, c.y, c.y + 260], opacity: [1, 1, 0], rotate: c.turn }}
              transition={{ duration: 1.9, delay: c.delay, ease: "easeOut", y: { duration: 1.9, delay: c.delay, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] } }} />
          ))}
        </div>
      )}
    </article>
  );
}
