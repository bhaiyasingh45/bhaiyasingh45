import type { Metadata } from "next";

export const metadata: Metadata = { title: "Writing" };

const themes = [
  { title: "Generative AI & LLMs", text: "Patterns, architectures, and lessons from building LLM-powered applications." },
  { title: "Agentic AI", text: "Tool use, orchestration, multi-agent systems, and practical workflows." },
  { title: "RAG & Knowledge Systems", text: "Retrieval, evaluation, document intelligence, and graph-based context." },
  { title: "Engineering Notes", text: "Experiments, implementation details, and things I learn along the way." },
];

export default function WritingPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">NOTES, IDEAS & EXPLAINERS</div>
      <h1 className="page-title">Writing in <span className="gradient-text">progress.</span></h1>
      <p className="page-intro">
        I write about the engineering behind AI systems: what I’m trying, what
        works, what doesn’t, and what I learn. New articles will be collected here.
      </p>
      <div className="writing-grid">
        {themes.map((theme, index) => (
          <article className="writing-card" key={theme.title}>
            <span className="writing-number">0{index + 1}</span>
            <h2>{theme.title}</h2>
            <p>{theme.text}</p>
          </article>
        ))}
      </div>
      <div className="external-writing">
        <div>
          <div className="eyebrow">ALREADY PUBLISHED ELSEWHERE</div>
          <h2>Find my writing on Medium.</h2>
          <p>My existing articles and notes are available on my Medium profile.</p>
        </div>
        <a className="button button-primary" href="https://medium.com/@bhaiyasingh45" target="_blank" rel="noreferrer">Read on Medium ↗</a>
      </div>
    </section>
  );
}
