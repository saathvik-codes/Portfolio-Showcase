import type { LottieName } from "@/components/Lottie";

export interface RoleFit {
  id: string;
  label: string;
  title: string;
  art: LottieName;
  proof: string[];
  /** Flagship slugs, strongest first. */
  projects: string[];
  /** Opens the project list filtered to this concept. */
  concept: string;
  resume: string;
}

/** The recruiter summary. Every line here is backed by a project or job on this site. */
export const roles: RoleFit[] = [
  {
    id: "backend", label: "Backend", title: "Backend & distributed systems", art: "server",
    proof: [
      "Wrote a replicated key-value store in Go: 17,658 writes, 0 failed while nodes were being killed.",
      "Built a 9-stage hiring platform at Darwix AI that has processed 1,500+ candidates.",
      "Shipped 20+ REST endpoints at AIMaster.live and cut query latency by 15%.",
    ],
    projects: ["quorumdb", "hybrid-llm-rbac", "aetherflow"], concept: "Distributed systems",
    resume: "/resumes/Saathvik_Kalepu_Backend.pdf",
  },
  {
    id: "ai", label: "AI / ML", title: "Applied AI & LLM engineering", art: "voice",
    proof: [
      "Built voice agents that call candidates, score the transcript and route them, live at Darwix AI.",
      "Built a video verification agent for insurance with 226 automated tests.",
      "Trained a 77-intent classifier to 93% accuracy and raised an agent's eval pass rate from 67% to 83%.",
    ],
    projects: ["mcpwall", "switchboard", "hybrid-llm-rbac"], concept: "LLMs & agents",
    resume: "/resumes/Saathvik_Kalepu_AI.pdf",
  },
  {
    id: "data", label: "Data", title: "Data engineering & analytics", art: "data",
    proof: [
      "Modelled 99,441 marketplace orders into a star schema, checked by 53 data-quality rules.",
      "Found that late delivery takes reviews from 4.29 stars to 2.27, and tested that it wasn't chance.",
      "Segmented 5,878 customers and £17.7M of revenue into a live retention dashboard.",
    ],
    projects: ["pulse", "lakehouse-etl", "querymind"], concept: "Data & analytics",
    resume: "/resumes/Saathvik_Kalepu_Data.pdf",
  },
  {
    id: "product", label: "Full-stack & Android", title: "Full-stack & Android", art: "coder",
    proof: [
      "Built OnRoad end to end: API, website and a native Android app on one backend.",
      "Built installable, offline-ready web app modules at Caterworld.ai, loading 15% faster.",
      "Automated build, test and release for 10 application modules.",
    ],
    projects: ["onroad", "pulse", "querymind"], concept: "Full-stack & web",
    resume: "/resumes/Saathvik_Kalepu_FullStack_Android.pdf",
  },
];
