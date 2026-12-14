import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { chapters, profile } from "@/data/portfolioData";
import { useChapter } from "./walkthrough";

export default function Header() {
  const { active, go } = useChapter();
  const { scrollYProgress } = useScroll();
  const w = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(window.innerWidth >= 1024 && y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 768px)");   // turning the phone can reach the desktop layout
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => { window.removeEventListener("keydown", onKey); wide.removeEventListener("change", onWide); };
  }, [open]);

  const nav = (id: string) => { setOpen(false); go(id); };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-hairline bg-paper/90 backdrop-blur transition-transform duration-300 ${hidden && !open ? "-translate-y-full" : ""}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <button onClick={() => nav("prologue")} aria-label={`${profile.name}, back to the top`} title={profile.name} className="text-ink">
          <svg viewBox="18 18 150 112" width="50" height="37" fill="none" aria-hidden>
            <path d="M 26 46 C 26 46 70 30 70 54 C 70 73 26 73 26 92 C 26 111 70 106 70 106" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 96 30 L 96 116 M 96 72 L 148 30 M 96 72 L 148 116" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="160" cy="117" r="8.5" fill="#b4532a" />
          </svg>
        </button>
        <nav className="hidden md:flex items-center gap-7" aria-label="Sections">
          {chapters.slice(1).map((c) => {
            const on = chapters[active]?.id === c.id;
            return (
              <button key={c.id} onClick={() => nav(c.id)} aria-current={on ? "true" : undefined}
                className={`relative text-sm py-1 ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
                {c.label}
                {on && <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-[1px] h-px bg-ink" />}
              </button>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <a href={profile.resumePath} target="_blank" rel="noreferrer" className="rounded-sm border border-ink px-4 py-1.5 text-sm text-ink hover:bg-ink hover:text-paper">
            Resume
          </a>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className="md:hidden grid h-9 w-9 place-items-center rounded-sm border border-hairline text-ink">
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>
      <motion.div style={{ scaleX: w }} className="h-[2px] origin-left bg-accent" />

      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Chapters"
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            data-lenis-prevent
            // absolute, not fixed: the header's blur makes it the containing block for fixed children
            className="md:hidden absolute inset-x-0 top-full h-[calc(100dvh-66px)] overflow-y-auto overscroll-contain bg-paper px-5 pb-10 pt-2">
            <ol>
              {chapters.map((c, i) => (
                <li key={c.id} className="border-b border-hairline">
                  <button onClick={() => nav(c.id)} className="flex w-full items-baseline gap-4 py-5 text-left">
                    <span className="w-8 font-mono text-[.72rem] text-faint">{c.no}</span>
                    <span className="flex-1">
                      <span className={`block font-serif text-2xl ${i === active ? "text-accent" : "text-ink"}`}>{c.label}</span>
                      <span className="block text-sm text-muted">{c.narration}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
