import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, FileDown } from "lucide-react";
import { useState } from "react";
import { currentRole, flagshipProjects, profile } from "@/data/portfolioData";
import { roles } from "@/data/roles";
import { setParam, slug, useParam } from "@/lib/focus";
import Lottie from "./Lottie";
import { Mark, Reveal } from "./primitives";

function CopyEmail() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setDone(true); setTimeout(() => setDone(false), 2200); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  return (
    <button onClick={copy} className="inline-flex items-center gap-2 text-ink underline decoration-hairline underline-offset-4 hover:text-accent">
      {done ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      <span aria-live="polite">{done ? "Copied" : profile.email}</span>
    </button>
  );
}

/** For someone hiring: pick a role, see the evidence, the projects and the matching resume in one place. */
export default function QuickLook({ onNavigate }: { onNavigate: (id: string) => void }) {
  const param = useParam("role");
  const role = roles.find((r) => r.id === param) ?? roles[0];
  const picks = role.projects.map((s) => flagshipProjects.find((p) => p.slug === s)).filter((p) => p !== undefined);

  const openProject = (s?: string) => {
    setParam("focus", s ? "" : slug(role.concept));
    if (s) setParam("project", s);
    // let the list re-render before measuring where to scroll
    requestAnimationFrame(() => requestAnimationFrame(() => onNavigate(s ? `p-${s}` : "projects")));
  };

  const facts: [string, React.ReactNode][] = [
    ["Now", currentRole() ?? profile.headlineRole],
    ["Graduates", "May 2027, B.Tech CSE"],
    ["Looking for", "2027 internships, and full-time from June 2027"],
    ["Based in", "Hyderabad, open to Bengaluru"],
    ["Reach me", <CopyEmail key="e" />],
  ];

  return (
    <section id="brief" aria-labelledby="brief-title" className="pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="relative border border-hairline bg-surface shadow-[4px_5px_0_rgba(34,29,23,.06)]">
            <span aria-hidden className="tape -top-3 left-10 rotate-[-3deg]" />
            <div className="p-6 pb-0 sm:p-10 sm:pb-0">
              <h2 id="brief-title" className="display text-3xl sm:text-4xl text-ink">Hiring? Here&rsquo;s the <Mark>one-minute version</Mark>.</h2>
              <div role="tablist" aria-label="Role you are hiring for" className="mt-7 flex flex-wrap gap-2">
                {roles.map((r) => {
                  const on = r.id === role.id;
                  return (
                    <button key={r.id} role="tab" id={`tab-${r.id}`} aria-selected={on} aria-controls="role-panel" onClick={() => setParam("role", r.id)}
                      className={`rounded-full border px-4 py-2 text-sm font-medium ${on ? "border-ink bg-ink text-paper" : "border-hairline bg-paper text-muted hover:border-ink hover:text-ink"}`}>
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={role.id} id="role-panel" role="tabpanel" aria-labelledby={`tab-${role.id}`}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
                className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
                <div>
                  <h3 className="font-serif text-2xl text-ink">{role.title}</h3>
                  <ul className="mt-5 space-y-4">
                    {role.proof.map((p) => (
                      <li key={p} className="flex gap-3 leading-relaxed text-ink/90">
                        <Check size={18} aria-hidden className="mt-1 shrink-0 text-clay" />{p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <a href={role.resume} download="Saathvik_Kalepu_Resume.pdf" className="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-ink">
                      <FileDown size={16} aria-hidden /> Resume
                    </a>
                    <button onClick={() => openProject()} className="group inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-accent">
                      All {role.concept.toLowerCase().replace("llms", "LLMs")} projects <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
                <div>
                  <Lottie name={role.art} className="mx-auto h-36 w-full max-w-xs" />
                  <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
                    {picks.map((p) => (
                      <li key={p.slug}>
                        <button onClick={() => openProject(p.slug)} className="group flex w-full items-center justify-between gap-4 py-3 text-left">
                          <span>
                            <span className="font-medium text-ink group-hover:text-accent">{p.title}</span>
                            <span className="block text-sm text-muted">{p.category}</span>
                          </span>
                          <ArrowRight size={16} aria-hidden className="shrink-0 text-faint transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>

            <dl className="grid gap-x-8 gap-y-4 border-t border-dashed border-hairline px-6 py-6 text-sm sm:grid-cols-2 sm:px-10 lg:grid-cols-5">
              {facts.map(([k, v]) => (
                <div key={k} className="min-w-0"><dt className="text-faint">{k}</dt><dd className="mt-0.5 break-words text-ink">{v}</dd></div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
