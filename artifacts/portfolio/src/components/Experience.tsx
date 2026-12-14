import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Building2, CalendarDays, FileText, GraduationCap, MapPin, Pause, Play, RotateCcw, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { experiences, journey, profile, type JourneyStop } from "@/data/portfolioData";
import Lottie from "./Lottie";
import { ChapterHead, IconLink, Mark } from "./primitives";
import { TechList } from "./TechIcon";
import { useChapter } from "./walkthrough";

type Stop = JourneyStop;
type LL = [number, number];
const xp = (s: Stop) => (s.experience ? experiences.find((e) => e.id === s.experience) : undefined);

/** Stops from the live content; drops any that point at a role no longer listed. */
const liveStops = () => journey.filter((s) => !s.experience || xp(s));

const pinIcon = (name: string, state: "upcoming" | "visited" | "current") =>
  L.divIcon({
    className: `jpin is-${state}`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    html: `<span class="jpin-dot"></span><span class="jpin-label">${name}</span>`,
  });

/** Gentle arc between two points (quadratic Bézier, bulging to one side). */
function arc(a: LL, b: LL, steps = 40): LL[] {
  const [y1, x1] = a, [y2, x2] = b;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const k = 0.22; // bulge
  const cx = mx - dy * k, cy = my + dx * k;
  const pts: LL[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    pts.push([u * u * y1 + 2 * u * t * cy + t * t * y2, u * u * x1 + 2 * u * t * cx + t * t * x2]);
  }
  return pts;
}

/** Pins (one per city) and the route through every stop, with where each stop is reached. */
function buildRoute(stops: Stop[]) {
  const places = Array.from(new Map(stops.map((s) => [s.place, s.coords as LL])).entries());
  const legs: LL[] = [stops[0].coords as LL];
  const reachedAt: number[] = [0];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1].coords as LL, b = stops[i].coords as LL;
    if (stops[i - 1].place !== stops[i].place) legs.push(...arc(a, b).slice(1));
    reachedAt.push(legs.length - 1);
  }
  return { places, legs, reachedAt, placeIndex: (name: string) => places.findIndex(([p]) => p === name) };
}

/** The road under the map: the traveller walks to whichever stop is open. Every stop is a button. */
function Road({ active, stops, onPick }: { active: number; stops: Stop[]; onPick: (i: number) => void }) {
  const [walking, setWalking] = useState(false);
  const last = stops.length;          // one past the stops: "what's next"
  const at = (i: number) => `${6 + (i / last) * 88}%`;
  const prev = useRef(active);
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (prev.current === active) return;
    setBack(active < prev.current);
    prev.current = active;
    setWalking(true);
    const id = setTimeout(() => setWalking(false), 1100);
    return () => clearTimeout(id);
  }, [active]);
  return (
    <div className="absolute inset-x-0 bottom-0 z-[500] h-16 border-t border-hairline bg-surface/95 lg:h-24">
      <span aria-hidden className="absolute left-[6%] right-[6%] bottom-[17px] h-0.5" style={{ backgroundImage: "repeating-linear-gradient(90deg, var(--color-faint) 0 6px, transparent 6px 12px)" }} />
      <motion.div aria-hidden className="absolute bottom-[17px] h-10 w-7 -ml-3.5 lg:h-16 lg:w-11 lg:-ml-5" animate={{ left: at(active) }} transition={{ duration: 1.1, ease: "easeInOut" }}>
        <Lottie name="traveller" playing={walking} className={`h-full w-full ${back ? "-scale-x-100" : ""}`} />
      </motion.div>
      <ol>
        {[...stops.map((s) => xp(s)?.company ?? s.org?.split(",")[0] ?? s.place), "What's next"].map((name, i) => (
          <li key={i}>
            <button onClick={() => onPick(i)} aria-label={`Go to ${name}`} aria-current={i === active ? "step" : undefined} title={name}
              className="absolute bottom-0 grid h-9 w-9 -translate-x-1/2 place-items-center" style={{ left: at(i) }}>
              <span className={`h-3 w-3 rounded-full border-2 border-accent transition-colors ${i <= active ? "bg-accent" : "bg-surface"}`} />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Watercolour map: flies between stops and draws the route travelled so far. */
function JourneyMap({ active, stops, onPick, riding, onRide }: { active: number; stops: Stop[]; onPick: (i: number) => void; riding: boolean; onRide: () => void }) {
  const { places, legs, reachedAt, placeIndex } = useMemo(() => buildRoute(stops), [stops]);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pins = useRef<L.Marker[]>([]);
  const travelled = useRef<L.Polyline | null>(null);
  const drawn = useRef(0);
  const pick = useRef(onPick);
  pick.current = onPick;
  const reduce = useReducedMotion();
  const shown = active;

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      dragging: !L.Browser.mobile,
      zoomSnap: 0.25,
      attributionControl: false,
    }).setView(stops[0].coords as LL, 6.5);
    L.tileLayer("https://watercolormaps.collection.cooperhewitt.org/tile/watercolor/{z}/{x}/{y}.jpg", {
      maxZoom: 12, keepBuffer: 4,
    }).addTo(m);
    L.control.attribution({ prefix: false, position: "topright" }).addAttribution("© Stamen / Cooper Hewitt · © OSM").addTo(m);
    L.polyline(legs, { color: "#2f6b66", weight: 2, opacity: 0.5, dashArray: "1 7", lineCap: "round", interactive: false }).addTo(m);
    travelled.current = L.polyline([], { color: "#2f6b66", weight: 3, opacity: 0.95, lineCap: "round", lineJoin: "round", interactive: false }).addTo(m);
    pins.current = places.map(([name, ll]) =>
      L.marker(ll, { icon: pinIcon(name, "upcoming"), keyboard: false, title: name })
        // Clicking a city opens its latest stop.
        .on("click", () => pick.current(stops.reduce((hit, s, i) => (s.place === name ? i : hit), 0)))
        .addTo(m));
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;

    // Past the last stop: step back and show the whole route.
    const ended = active >= stops.length;
    if (ended) active = stops.length - 1;

    // Pins: current city pulses, cities already passed are filled.
    const cur = placeIndex(stops[active].place);
    const seen = new Set(stops.slice(0, active + 1).map((s) => placeIndex(s.place)));
    pins.current.forEach((mk, i) => mk.setIcon(pinIcon(places[i][0], i === cur ? "current" : seen.has(i) ? "visited" : "upcoming")));
    pins.current[cur]?.setZIndexOffset(1000);

    // Route: animate the solid line from where it was to this stop.
    const from = drawn.current, to = reachedAt[active];
    let raf = 0;
    if (reduce || from === to) {
      travelled.current?.setLatLngs(legs.slice(0, to + 1));
      drawn.current = to;
    } else {
      const t0 = performance.now(), dur = 1100;
      const step = (t: number) => {
        const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
        const n = Math.round(from + (to - from) * e);
        travelled.current?.setLatLngs(legs.slice(0, n + 1));
        drawn.current = n;
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    // Camera: frame the previous and current stop together.
    const here = stops[active].coords as LL;
    const prev = stops[Math.max(active - 1, 0)].coords as LL;
    const opts = { duration: reduce ? 0 : 1.2, paddingTopLeft: [60, 60] as [number, number], paddingBottomRight: [90, 130] as [number, number], maxZoom: 7 };
    if (ended) m.flyToBounds(L.latLngBounds(places.map(([, ll]) => ll)), { ...opts, paddingBottomRight: [40, 110], paddingTopLeft: [40, 50] });
    else if (prev[0] === here[0] && prev[1] === here[1]) m.flyTo(here, 6.5, { duration: opts.duration });
    else m.flyToBounds(L.latLngBounds([prev, here]), opts);
    return () => cancelAnimationFrame(raf);
  }, [active, reduce]);

  const whole = () => map.current?.flyToBounds(L.latLngBounds(places.map(([, ll]) => ll)), { paddingTopLeft: [40, 50], paddingBottomRight: [40, 110], duration: 1 });

  return (
    <div className="relative h-full w-full overflow-hidden rounded-sm border border-hairline bg-sand">
      <div ref={el} className="journey-map h-full w-full" aria-label="Map of the places in my journey" role="group" />
      <div className="absolute left-3 top-3 z-[500] flex gap-2">
        <button onClick={onRide} aria-pressed={riding} className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-accent">
          {riding ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />} {riding ? "Stop" : "Ride along"}
        </button>
        <button onClick={whole} className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-surface/95 px-2.5 py-2 text-xs text-ink hover:border-ink">
          <RotateCcw size={13} aria-hidden /> Whole route
        </button>
      </div>
      <Road active={shown} stops={stops} onPick={onPick} />
    </div>
  );
}

export default function Experience() {
  const stops = useMemo(liveStops, []);
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const { go } = useChapter();
  const [riding, setRiding] = useState(false);
  const pick = (i: number) => go(i < stops.length ? stops[i].id : "j-next");

  // "Ride along" moves one stop at a time; scrolling or touching the page hands control back.
  useEffect(() => {
    if (!riding) return;
    if (active >= stops.length) { setRiding(false); return; }
    const id = setTimeout(() => pick(active + 1), 5200);
    const stop = () => setRiding(false);
    window.addEventListener("wheel", stop, { passive: true, once: true });
    window.addEventListener("touchmove", stop, { passive: true, once: true });
    return () => { clearTimeout(id); window.removeEventListener("wheel", stop); window.removeEventListener("touchmove", stop); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riding, active]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-40% 0px -45% 0px" },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section id="experience" className="py-24 sm:py-32 border-t border-hairline">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ChapterHead
          no="II"
          label="Journey"
          title={<>From Hyderabad to Gurugram, <Mark>one stop at a time</Mark>.</>}
          lede="Scroll and the map follows, or press Ride along. Tap any city or stop to jump to it."
        />

        <div className="mt-14 grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-10 lg:gap-16">
          {/* Map: sticky so it follows the timeline, except on a phone held sideways, where it would cover the text */}
          <div className="lg:order-2 sticky max-lg:[@media(max-height:500px)]:static top-[66px] lg:top-28 z-10 h-64 sm:h-72 lg:h-[calc(100vh-10rem)] -mx-5 sm:mx-0 bg-paper pb-3 lg:pb-0">
            <JourneyMap active={active} stops={stops} onPick={pick} riding={riding} onRide={() => { if (!riding) pick(active >= stops.length ? 0 : active); setRiding((r) => !r); }} />
          </div>

          <ol className="relative lg:order-1 border-l border-hairline ml-2" style={{ perspective: 1200 }}>
            {stops.map((s, i) => {
              const x = xp(s);
              const on = i === active;
              return (
                <li key={s.id} id={s.id} data-i={i} ref={(r) => { refs.current[i] = r; }} className="relative pl-8 sm:pl-10 py-10 lg:py-[12vh] first:pt-4">
                  <span aria-hidden className={`absolute -left-[7px] top-[3.2rem] lg:top-[calc(12vh+.6rem)] h-3 w-3 rounded-full border-2 border-accent transition-colors ${on ? "bg-accent" : "bg-paper"}`} />
                  <motion.div
                    initial={{ opacity: 0, rotateY: -25, x: -10 }}
                    whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
                    viewport={{ once: true, margin: "-15% 0px" }}
                    transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
                    style={{ transformOrigin: "left center" }}
                    className={`transition-opacity duration-500 ${on ? "opacity-100" : "lg:opacity-60"}`}
                  >
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-faint">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} aria-hidden />{x ? x.period : s.when}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden />{x ? x.location : s.place}</span>
                    </p>
                    {x ? (
                      <>
                        <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">{x.role}</h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-accent">
                          <Building2 size={16} aria-hidden />
                          {x.companyUrl ? <IconLink href={x.companyUrl} icon={ArrowUpRight} className="!text-accent">{x.company}</IconLink> : x.company}
                        </p>
                        <p className="mt-5 text-muted leading-relaxed">{x.summary}</p>
                        <ul className="mt-5 space-y-3 text-[.95rem] text-ink/85 leading-relaxed">
                          {x.highlights.map((h) => (
                            <li key={h} className="flex gap-3"><span aria-hidden className="mt-[.7em] h-px w-4 shrink-0 bg-clay" />{h}</li>
                          ))}
                        </ul>
                        <div className="mt-5"><TechList items={x.tags} /></div>
                      </>
                    ) : (
                      <>
                        <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">{s.title}</h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-accent"><GraduationCap size={16} aria-hidden />{s.org}</p>
                        <p className="mt-5 text-muted leading-relaxed">{s.body}</p>
                      </>
                    )}
                    {s.also && s.also.length > 0 && (
                      <ul className="mt-5 space-y-2 border-l-2 border-[#e9cf86] pl-4 text-[.95rem] text-ink/85">
                        {s.also.map((a) => <li key={a}>{a}</li>)}
                      </ul>
                    )}
                  </motion.div>
                </li>
              );
            })}
            <li id="j-next" data-i={stops.length} ref={(r) => { refs.current[stops.length] = r; }} className="relative pl-8 sm:pl-10 py-10 lg:py-[12vh]">
              <span aria-hidden className={`absolute -left-[7px] top-[3.2rem] lg:top-[calc(12vh+.6rem)] h-3 w-3 rounded-full border-2 border-dashed border-accent ${active === stops.length ? "bg-accent" : "bg-paper"}`} />
              <p className="inline-flex items-center gap-1.5 text-sm text-faint"><CalendarDays size={14} aria-hidden />2027</p>
              <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">Next stop: your team?</h3>
              <Lottie name="paperplane" className="my-4 h-28 w-44" />
              <p className="text-muted leading-relaxed">{profile.availability}. Hyderabad and Bengaluru both work.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => go("contact")} className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-accent"><Send size={16} aria-hidden /> Write to me</button>
                <a href={profile.resumePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-sm border border-hairline bg-surface px-5 py-3 text-sm font-medium text-ink hover:border-ink"><FileText size={16} aria-hidden /> Resume</a>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
