import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";
import type { AnimationItem } from "lottie-web";

// Each animation is its own chunk; nothing is fetched until it is about to appear.
const files = import.meta.glob<{ default: object }>("../lottie/*.json");

export type LottieName =
  | "traveller" | "server" | "coder" | "voice" | "gradcap" | "trophy"
  | "paperplane" | "sent" | "rocket" | "coffee" | "train" | "data" | "scooter" | "parcel";

/** Crops away the empty margin some of the originals carry. */
const VIEWBOX: Partial<Record<LottieName, string>> = {
  traveller: "330 240 480 750",
  coffee: "850 750 1150 1350",
  server: "220 20 1480 1040",
  scooter: "85 165 345 290",
  parcel: "100 110 790 700",
};

/**
 * Lottie player (SVG, light build). Plays only while on screen.
 * With reduced motion it shows a single finished frame instead.
 */
export default function Lottie({
  name, loop = true, playing = true, replayOnHover = false, speed = 1, className = "", style, label,
}: {
  name: LottieName; loop?: boolean; playing?: boolean; replayOnHover?: boolean; speed?: number; className?: string; style?: CSSProperties; label?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationItem | null>(null);
  const want = useRef(playing);
  const visible = useRef(false);
  const reduce = useReducedMotion();

  const sync = () => {
    const a = anim.current;
    if (!a || reduce) return;
    if (want.current && visible.current) a.play(); else a.pause();
  };

  useEffect(() => { want.current = playing; sync(); });

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let dead = false, started = false;
    const start = async () => {
      const [{ default: lottie }, json] = await Promise.all([
        import("lottie-web/build/player/lottie_light"),
        files[`../lottie/${name}.json`](),
      ]);
      if (dead) return;
      const a = lottie.loadAnimation({
        container: node, renderer: "svg", loop, autoplay: false,
        // lottie-web mutates its input, so every player gets its own copy
        animationData: structuredClone(json.default),
      });
      a.setSpeed(speed);
      anim.current = a;
      const ready = () => {
        const vb = VIEWBOX[name];
        if (vb) node.querySelector("svg")?.setAttribute("viewBox", vb);
        if (reduce) a.goToAndStop(a.totalFrames * 0.6, true);
        else sync();
      };
      if (a.isLoaded) ready(); else a.addEventListener("DOMLoaded", ready);
    };
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting && !started) { started = true; void start().catch(() => { /* decorative: leave the space empty */ }); }
      sync();
    }, { rootMargin: "120px" });
    io.observe(node);
    return () => { dead = true; io.disconnect(); anim.current?.destroy(); anim.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, loop, reduce]);

  return (
    <div
      ref={el}
      className={className}
      style={style}
      onMouseEnter={replayOnHover && !reduce ? () => anim.current?.goToAndPlay(0, true) : undefined}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
