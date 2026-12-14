import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import SKIntro from "@/components/SKIntro";
import Lenis from "lenis";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import QuickLook from "@/components/QuickLook";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Credentials from "@/components/Credentials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { PaperTear } from "@/components/primitives";
import { ChapterProvider } from "@/components/walkthrough";

const Story = lazy(() => import("@/components/story/Story"));

/** Links such as /?story=1 or /?role=ai go straight to the point, so they skip the logo intro. */
const params = () => new URLSearchParams(window.location.search);

const seenIntro = () => {
  if (["story", "role", "focus"].some((k) => params().has(k))) return true;
  try { return sessionStorage.getItem("sk-intro") === "1"; } catch { return false; }
};

export default function Portfolio() {
  const lenisRef = useRef<Lenis | null>(null);
  const [intro, setIntro] = useState(() => !seenIntro());
  const [story, setStory] = useState(() => params().has("story"));
  const closeStory = useCallback(() => {
    setStory(false);
    const u = new URL(window.location.href);
    u.searchParams.delete("story");
    history.replaceState(null, "", u);
  }, []);
  const endIntro = useCallback(() => {
    try { sessionStorage.setItem("sk-intro", "1"); } catch { /* storage blocked */ }
    setIntro(false);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // Honour deep links like /#projects on first load.
    const hash = window.location.hash.slice(1);
    const target = hash || (params().has("role") ? "brief" : params().has("focus") ? "projects" : "");
    if (target) setTimeout(() => { const el = document.getElementById(target); if (el) lenis.scrollTo(el, { offset: -64, immediate: true }); }, 50);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // The page behind the story stays put.
  useEffect(() => { if (story) lenisRef.current?.stop(); else lenisRef.current?.start(); }, [story]);

  const go = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}${id === "prologue" ? "" : `#${id}`}`);
    // Journey stops land where the map starts following them, clear of the sticky map on phones.
    const offset = id.startsWith("j-") ? -Math.max(window.innerHeight * 0.3, window.innerWidth < 1024 ? 350 : 0) : -64;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset });
  }, []);

  return (
    <ChapterProvider go={go}>
      {intro && <SKIntro onComplete={endIntro} />}
      {story && <Suspense fallback={null}><Story onClose={closeStory} onNavigate={go} /></Suspense>}
      <div className="min-h-screen bg-paper text-ink overflow-x-clip">
        <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <Header />
        <main>
          <Hero onNavigate={go} onStory={() => setStory(true)} />
          <QuickLook onNavigate={go} />
          <PaperTear />
          <About />
          <Experience />
          <Projects />
          <Credentials />
          <PaperTear />
          <Contact />
        </main>
        <Footer />
      </div>
    </ChapterProvider>
  );
}
