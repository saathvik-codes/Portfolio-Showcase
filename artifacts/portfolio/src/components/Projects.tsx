import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Filter, Github } from "lucide-react";
import { type KeyboardEvent, useMemo, useState } from "react";
import { archiveProjects, flagshipProjects, numberWord, visualBuilds } from "@/data/portfolioData";
import { setParam, slug, useParam } from "@/lib/focus";
import ClusterLab from "./ClusterLab";
import Illustration from "./Illustration";
import { ChapterHead, IconLink, Mark, Reveal } from "./primitives";
import { TechList } from "./TechIcon";

const caption: Record<string, string> = {
  quorumdb: "pulling the plug, on purpose",
  aetherflow: "eight bytes at a time",
  onroad: "what the sticker price leaves out",
  switchboard: "77 ways to ask a bank something",
  querymind: "plain English in, safe SQL out",
  pulse: "who's quietly drifting away",
  "hybrid-llm-rbac": "who gets to see what",
  mcpwall: "checking every parcel at the door",
  citewise: "only what the pages say",
  "lakehouse-etl": "every bad row set aside, with a reason",
};

type Flagship = (typeof flagshipProjects)[number];

/** One project at a time: the visitor picks from the tabs instead of scrolling past seven tall pages. */
function Page({ p }: { p: Flagship }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={p.slug}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="grid items-start gap-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-12"
    >
      {/* Polaroid */}
      <div className="relative mx-auto w-full max-w-[13rem] md:max-w-none rotate-[-1.5deg] bg-surface p-2.5 pb-10 border border-hairline shadow-[0_18px_36px_-22px_rgba(34,29,23,.45)]">
        <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" />
        <Illustration name={`proj-${p.slug}.jpg`} alt={`${p.title}: ${caption[p.slug] ?? p.category}`} ratio="4 / 5" parallax={false} />
        <p className="hand absolute inset-x-0 bottom-1.5 text-center text-xl text-muted">{caption[p.slug] ?? p.category.toLowerCase()}</p>
      </div>

      {/* Notes */}
      <div>
        <div className="flex items-baseline gap-4">
          <span className="display text-5xl text-accent/80">{p.index}</span>
          <div>
            <h3 className="font-serif text-3xl text-ink">{p.title}</h3>
            <p className="font-mono text-[.72rem] uppercase tracking-wider text-faint">{p.category} · {p.year}</p>
          </div>
        </div>
        <p className="hand mt-4 text-[1.5rem] leading-tight text-accent">{p.question}</p>
        <p className="mt-3 text-ink/90 leading-relaxed">{p.answer}</p>
        <p className="mt-3 text-[.9rem] text-muted leading-relaxed">{p.architecture}</p>
        <div className="relative mt-5 inline-block max-w-md rotate-[-1deg] bg-[#f6e7b4] px-5 py-3 shadow-[2px_3px_0_rgba(34,29,23,.08)]">
          <span aria-hidden className="tape -top-3 left-6 w-14 rotate-[6deg]" />
          <p className="font-mono text-[.8rem] leading-relaxed text-ink/80">{p.proofMetric}</p>
        </div>
        <div className="mt-5"><TechList items={p.tags} /></div>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {p.repo && <IconLink href={p.repo} icon={Github}>Source</IconLink>}
          {p.companionRepo && <IconLink href={p.companionRepo.url} icon={Github}>{p.companionRepo.label}</IconLink>}
          {p.live && <IconLink href={p.live} icon={ExternalLink}>Live demo</IconLink>}
          {p.docsUrl && <IconLink href={p.docsUrl} icon={BookOpen}>API docs</IconLink>}
        </p>
      </div>
    </motion.div>
  );
}

function Notebook({ items }: { items: Flagship[] }) {
  const chosen = useParam("project");
  const at = Math.max(0, items.findIndex((p) => p.slug === chosen));
  const p = items[at];
  const [lab, setLab] = useState(false);
  const go = (k: number) => setParam("project", items[(k + items.length) % items.length].slug);
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    go(at + step);
    requestAnimationFrame(() => document.getElementById(`tab-${items[(at + step + items.length) % items.length].slug}`)?.focus());
  };

  return (
    <div id={`p-${p.slug}`} className="mt-12 scroll-mt-24">
      <div role="tablist" aria-label="Projects" onKeyDown={onKey} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 sm:flex-wrap">
        {items.map((q, k) => (
          <button key={q.slug} id={`tab-${q.slug}`} role="tab" aria-selected={k === at} aria-controls="project-panel" tabIndex={k === at ? 0 : -1}
            onClick={() => go(k)}
            className={`shrink-0 rounded-sm border px-3.5 py-2 text-left transition-colors ${k === at ? "border-ink bg-ink text-paper" : "border-hairline bg-paper text-ink hover:border-ink"}`}>
            <span className={`font-mono text-[.7rem] ${k === at ? "text-paper/70" : "text-faint"}`}>{q.index}</span>{" "}
            <span className="text-sm font-medium">{q.title}</span>
          </button>
        ))}
      </div>

      <div id="project-panel" role="tabpanel" aria-labelledby={`tab-${p.slug}`} className="mt-8 min-h-[26rem] border border-hairline bg-paper p-5 sm:p-8">
        <AnimatePresence mode="wait" initial={false}><Page key={p.slug} p={p} /></AnimatePresence>
        <div className="mt-8 flex items-center justify-between border-t border-hairline pt-4 text-sm">
          <button onClick={() => go(at - 1)} className="inline-flex items-center gap-1.5 text-muted hover:text-ink"><ChevronLeft size={16} aria-hidden /> <span className="hidden sm:inline">{items[(at - 1 + items.length) % items.length].title}</span><span className="sm:hidden">Previous</span></button>
          <span className="font-mono text-[.72rem] text-faint tabular-nums">{at + 1} / {items.length}</span>
          <button onClick={() => go(at + 1)} className="inline-flex items-center gap-1.5 text-muted hover:text-ink"><span className="hidden sm:inline">{items[(at + 1) % items.length].title}</span><span className="sm:hidden">Next</span> <ChevronRight size={16} aria-hidden /></button>
        </div>
      </div>

      {p.slug === "quorumdb" && (
        <div className="mt-6">
          {lab ? <ClusterLab /> : (
            <button onClick={() => setLab(true)} className="rounded-sm border border-hairline bg-paper px-5 py-3 text-sm font-medium text-ink hover:border-ink">
              Try the cluster lab: pull the plug on a node yourself
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Projects() {
  const focus = useParam("focus");
  // Subjects come from the projects themselves, most covered first.
  const concepts = useMemo(() => {
    const count = new Map<string, number>();
    [...flagshipProjects, ...archiveProjects].forEach((p) => p.concepts?.forEach((c) => count.set(c, (count.get(c) ?? 0) + 1)));
    return [...count].sort((a, b) => b[1] - a[1]);
  }, []);
  const concept = concepts.find(([c]) => slug(c) === focus)?.[0];
  const has = (p: { concepts?: string[] }) => !concept || !!p.concepts?.includes(concept);
  const flagship = flagshipProjects.filter(has);
  const list = archiveProjects.filter(has);
  const [all, setAll] = useState(false);
  const short = !concept && !all && list.length > 6;
  const total = flagshipProjects.length + archiveProjects.length;
  const chip = (on: boolean) => `inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm ${on ? "border-ink bg-ink text-paper" : "border-hairline bg-paper text-muted hover:border-ink hover:text-ink"}`;

  return (
    <section id="projects" className="py-24 sm:py-32 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ChapterHead
          no="III"
          label="Projects"
          title={<>{numberWord(flagshipProjects.length)} projects, each one starting from a <Mark from="right">real question</Mark>.</>}
          lede="Pages from the build log: the question someone asked, what I made to answer it, and the number that proves it works."
        />

        <div className="mt-12">
          <p id="concept-label" className="inline-flex items-center gap-2 text-sm text-muted"><Filter size={15} aria-hidden /> Show me projects about</p>
          <div role="group" aria-labelledby="concept-label" className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setParam("focus", "")} aria-pressed={!concept} className={chip(!concept)}>Everything <span className="tabular-nums opacity-60">{total}</span></button>
            {concepts.map(([c, n]) => (
              <button key={c} onClick={() => setParam("focus", concept === c ? "" : slug(c))} aria-pressed={concept === c} className={chip(concept === c)}>
                {c} <span className="tabular-nums opacity-60">{n}</span>
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">{flagship.length + list.length} projects shown</p>
        </div>

        {flagship.length > 0 && <Notebook items={flagship} />}

        {/* Index cards */}
        {list.length > 0 && <div className={flagship.length ? "mt-20" : "mt-16"}>
          <Reveal>
            <h3 className="font-serif text-3xl text-ink">{concept ? `Also about ${/^[A-Z]{2}/.test(concept) ? concept : concept.toLowerCase()}` : "More from the drawer"}</h3>
          </Reveal>
          <motion.ul layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(short ? list.slice(0, 6) : list).map((p, k) => (
              <motion.li layout key={p.title}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: k * 0.03 }}
                className={`relative bg-paper border border-hairline p-5 pt-6 shadow-[3px_4px_0_rgba(34,29,23,.06)] ${k % 3 === 1 ? "rotate-[0.6deg]" : k % 3 === 2 ? "-rotate-[0.5deg]" : ""}`}
                style={{ backgroundImage: "repeating-linear-gradient(transparent 0 27px, rgba(47,107,102,.12) 27px 28px)" }}>
                <span aria-hidden className="absolute left-0 right-0 top-0 h-1 bg-accent/60" />
                <h4 className="font-medium text-ink">{p.title}</h4>
                <p className="mt-2 text-sm text-muted leading-[28px]">{p.summary}</p>
                <div className="mt-3"><TechList items={p.stack} /></div>
                <p className="mt-3 flex gap-5 text-sm">
                  {p.repo && <IconLink href={p.repo} icon={Github}>Source</IconLink>}
                  {p.live && <IconLink href={p.live} icon={ExternalLink}>Live</IconLink>}
                </p>
              </motion.li>
            ))}
          </motion.ul>
          {short && (
            <button onClick={() => setAll(true)} className="mt-8 rounded-sm border border-hairline bg-paper px-5 py-3 text-sm font-medium text-ink hover:border-ink">
              Open the other {list.length - 6}
            </button>
          )}
        </div>}

        {/* Studio */}
        {!concept && <div className="mt-20">
          <Reveal>
            <h3 className="font-serif text-3xl text-ink">Interface studio</h3>
            <p className="mt-3 max-w-2xl text-muted">Front-end work I do under the name Saathvik Visuals, mostly for small businesses and cultural projects.</p>
          </Reveal>
          <ul className="mt-8 flex flex-wrap gap-4">
            {visualBuilds.map((v, k) => (
              <motion.li key={v.title}
                initial={{ opacity: 0, scale: 0.9, rotate: 0 }} whileInView={{ opacity: 1, scale: 1, rotate: k % 2 ? 1.5 : -1.5 }}
                viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: k * 0.05 }}
                whileHover={{ rotate: 0, y: -4 }}
                className="w-full sm:w-[calc(50%-.5rem)] lg:w-[calc(33.333%-.7rem)] bg-surface border border-hairline p-5 shadow-[0_10px_24px_-18px_rgba(34,29,23,.5)]">
                <h4 className="font-serif text-xl text-ink">{v.title}</h4>
                <p className="hand text-xl text-accent">{v.subtitle}</p>
                <p className="mt-2 text-sm text-muted leading-relaxed">{v.focus}</p>
                <p className="mt-4 flex gap-5 text-sm">{v.live && <IconLink href={v.live} icon={ExternalLink}>Live</IconLink>}<IconLink href={v.repo} icon={Github}>Source</IconLink></p>
              </motion.li>
            ))}
          </ul>
        </div>}
      </div>
    </section>
  );
}
