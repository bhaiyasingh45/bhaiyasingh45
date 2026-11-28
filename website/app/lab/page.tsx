import type { Metadata } from "next";

export const metadata: Metadata = { title: "AI Lab" };

const experiments = [
  { name: "MCP & Tooling", detail: "Exploring how model context protocols connect AI assistants with useful tools.", repo: "MCP" },
  { name: "Browser Agents", detail: "Experiments around agents that interact with browser-based workflows.", repo: "Browser-Agents" },
  { name: "Fine-tuning", detail: "Hands-on work with model adaptation, datasets, and parameter-efficient techniques.", repo: "LoRA-Fine-Tuning" },
  { name: "Agentic Workflows", detail: "Prototyping orchestration patterns and tool-using AI applications.", repo: "Agentic-Workflow-App" },
];

export default function LabPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">THE EXPERIMENTAL CORNER</div>
      <h1 className="page-title">Welcome to the <span className="gradient-text">AI Lab.</span></h1>
      <p className="page-intro">
        Not every experiment becomes a product. This is where I document prototypes,
        technical spikes, new tools, and ideas I want to understand by building.
      </p>
      <div className="experiment-grid">
        {experiments.map((item, index) => (
          <article className="experiment-card" key={item.repo}>
            <div className="experiment-top"><span>EXPERIMENT 0{index + 1}</span><span>↗</span></div>
            <h2>{item.name}</h2>
            <p>{item.detail}</p>
            <a href={"https://github.com/bhaiyasingh45/" + item.repo} target="_blank" rel="noreferrer">View code ↗</a>
          </article>
        ))}
      </div>
      <div className="lab-note">
        <span className="lab-spark">✳</span>
        <p>More experiments will appear here as I publish them. Follow the repositories to see what’s changing.</p>
      </div>
    </section>
  );
}
