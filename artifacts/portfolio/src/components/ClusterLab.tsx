import { useReducedMotion } from "framer-motion";
import { Power, RotateCcw, Shuffle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Lottie from "./Lottie";
import { Reveal } from "./primitives";

/**
 * A small in-browser model of QuorumDB's quorum mode: 3 replicas, write quorum 2 (the README's --n=3 --w=2 --r=2).
 * One node down: writes continue and the missed ones are kept as hints. Two down: writes are refused (503).
 * When a node returns, its hints are replayed.
 */
interface Node { up: boolean; stored: number; hints: number }
interface Sim { nodes: Node[]; ok: number; refused: number; log: { id: number; text: string; tone: "ok" | "bad" | "info" }[]; n: number }

const fresh = (): Sim => ({
  nodes: [0, 1, 2].map(() => ({ up: true, stored: 0, hints: 0 })), ok: 0, refused: 0, n: 1,
  log: [{ id: 0, text: "Three nodes up. Pull a plug.", tone: "info" }],
});
const say = (s: Sim, text: string, tone: Sim["log"][number]["tone"]): Sim => ({ ...s, n: s.n + 1, log: [{ id: s.n, text, tone }, ...s.log].slice(0, 4) });

function write(s: Sim): Sim {
  const alive = s.nodes.filter((n) => n.up).length;
  if (alive < 2) return { ...s, refused: s.refused + 1 };
  return {
    ...s, ok: s.ok + 1,
    nodes: s.nodes.map((n) => {
      if (!n.up) return { ...n, hints: n.hints + 1 };
      const replay = Math.min(n.hints, 6);   // catching up after a restart
      return { ...n, stored: n.stored + 1 + replay, hints: n.hints - replay };
    }),
  };
}

function toggle(s: Sim, i: number): Sim {
  const up = !s.nodes[i].up;
  const next = { ...s, nodes: s.nodes.map((n, k) => (k === i ? { ...n, up } : n)) };
  const alive = next.nodes.filter((n) => n.up).length;
  if (up) return say(next, `Node ${i + 1} is back. Replaying ${s.nodes[i].hints} missed writes.`, "ok");
  if (alive === 2) return say(next, `Node ${i + 1} is down. Two of three still agree, so writes go on.`, "info");
  return say(next, `Node ${i + 1} is down. No quorum: refusing writes instead of losing them.`, "bad");
}

export default function ClusterLab() {
  const [sim, setSim] = useState(fresh);
  const [chaos, setChaos] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const alive = sim.nodes.filter((n) => n.up).length;

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    const id = setInterval(() => setSim(write), reduce ? 900 : 260);
    return () => clearInterval(id);
  }, [seen, reduce]);

  // Same shape as the repo's chaos tool: one random node down at a time, then back.
  useEffect(() => {
    if (!chaos || !seen) return;
    const id = setInterval(() => setSim((s) => {
      const down = s.nodes.findIndex((n) => !n.up);
      return toggle(s, down >= 0 ? down : Math.floor(Math.random() * 3));
    }), 2200);
    return () => clearInterval(id);
  }, [chaos, seen]);

  const tone = { ok: "text-clay", bad: "text-accent", info: "text-muted" };

  return (
    <Reveal>
      <div ref={box} id="lab" className="border border-hairline bg-paper">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-hairline p-6 sm:p-8">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl text-ink">Go on, try to break it.</h3>
            <p className="mt-2 max-w-xl text-muted">Writes are arriving all the time. Pull the plug on a node, then on a second one, and watch what the cluster does.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setChaos((c) => !c)} aria-pressed={chaos}
              className={`inline-flex items-center gap-2 rounded-sm border px-4 py-2 text-sm ${chaos ? "border-accent bg-accent text-white" : "border-hairline bg-surface text-ink hover:border-ink"}`}>
              <Shuffle size={15} aria-hidden /> {chaos ? "Stop chaos" : "Chaos mode"}
            </button>
            <button onClick={() => { setChaos(false); setSim(fresh()); }} aria-label="Reset the cluster" title="Reset"
              className="grid h-10 w-10 place-items-center rounded-sm border border-hairline bg-surface text-ink hover:border-ink"><RotateCcw size={15} aria-hidden /></button>
          </div>
        </div>

        <ul className="grid grid-cols-3 divide-x divide-hairline">
          {sim.nodes.map((n, i) => (
            <li key={i} className={`flex flex-col items-center px-2 py-6 transition-colors duration-300 sm:px-6 ${n.up ? "" : "bg-sand"}`}>
              <Lottie name="server" playing={n.up} className={`h-16 w-full max-w-[9rem] transition-[filter,opacity,transform] duration-500 sm:h-24 ${n.up ? "" : "translate-y-1 rotate-[-3deg] opacity-40 grayscale"}`} />
              <p className="mt-4 text-sm font-medium text-ink">Node {i + 1}</p>
              <p className="text-center text-xs tabular-nums text-muted sm:text-sm">{n.stored.toLocaleString("en-IN")} stored</p>
              <p className={`text-center text-xs tabular-nums sm:text-sm ${n.hints ? "text-accent" : "text-transparent"}`}>{n.hints ? `${n.hints} to catch up` : "0"}</p>
              <button onClick={() => setSim((s) => toggle(s, i))}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium sm:px-4 sm:text-sm ${n.up ? "border border-ink text-ink hover:bg-ink hover:text-paper" : "bg-clay text-white hover:bg-ink"}`}>
                <Power size={14} aria-hidden /> {n.up ? "Pull plug" : "Restart"}
              </button>
            </li>
          ))}
        </ul>

        <div className="grid border-t border-hairline sm:grid-cols-[auto_1fr]">
          <dl className="flex gap-8 border-b border-hairline p-6 sm:border-b-0 sm:border-r sm:px-8">
            <div><dt className="text-sm text-muted">Accepted</dt><dd className="display text-3xl tabular-nums text-ink">{sim.ok.toLocaleString("en-IN")}</dd></div>
            <div><dt className="text-sm text-muted">Refused</dt><dd className={`display text-3xl tabular-nums ${alive < 2 ? "text-accent" : "text-ink"}`}>{sim.refused.toLocaleString("en-IN")}</dd></div>
            <div><dt className="text-sm text-muted">Lost</dt><dd className="display text-3xl text-clay">0</dd></div>
          </dl>
          <ul aria-live="polite" className="min-h-[8rem] space-y-1.5 p-6 text-sm sm:px-8">
            {sim.log.map((l, k) => <li key={l.id} className={`${tone[l.tone]} ${k ? "opacity-55" : "font-medium"}`}>{l.text}</li>)}
          </ul>
        </div>
        <p className="border-t border-hairline px-6 py-4 text-sm text-faint sm:px-8">
          This is a model running in your browser. The real run: 20 seconds, a random node killed every 4, 17,658 writes, 0 failed.{" "}
          <a href="https://github.com/saathvik-codes/quorumdb" target="_blank" rel="noreferrer noopener" className="text-ink underline decoration-hairline underline-offset-4 hover:text-accent">See the chaos test</a>
        </p>
      </div>
    </Reveal>
  );
}
