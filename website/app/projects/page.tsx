import type { Metadata } from "next";

export const metadata: Metadata = { title: "Projects" };

const projects = [
  {
    category: "GENERATIVE AI",
    name: "Agentic RAG",
    description: "An exploration of retrieval-augmented generation patterns and agentic workflows.",
    repo: "Agentic-RAG",
    tags: ["RAG", "Agents", "LLMs"],
  },
  {
    category: "LLM APPLICATIONS",
    name: "RAG Chatbot",
    description: "A document-focused conversational assistant built around retrieval and grounded responses.",
    repo: "RAG-Chatbot",
    tags: ["Document AI", "Retrieval", "Chatbot"],
  },
  {
    category: "KNOWLEDGE SYSTEMS",
    name: "Knowledge Graph RAG",
    description: "Experiments with graph-based context and retrieval for connected information.",
    repo: "Knowledge-Graph-RAG",
    tags: ["Knowledge Graphs", "RAG"],
  },
  {
    category: "MODEL CONTEXT PROTOCOL",
    name: "SQL MCP Server",
    description: "An MCP server project exploring how tools can expose database capabilities to AI clients.",
    repo: "SQL-MCP-Server",
    tags: ["MCP", "SQL", "Tools"],
  },
  {
    category: "AGENT FRAMEWORKS",
    name: "LangGraph",
    description: "Notes and experiments with graph-based orchestration for language-model applications.",
    repo: "LangGraph",
    tags: ["LangGraph", "Workflows"],
  },
  {
    category: "LEARNING FROM FIRST PRINCIPLES",
    name: "Reasoning Model From Scratch",
    description: "A hands-on learning project exploring the building blocks behind reasoning models.",
    repo: "Reasoning-Model-From-Scratch",
    tags: ["Reasoning", "Deep Learning"],
  },
];

export default function ProjectsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">OPEN SOURCE & PERSONAL WORK</div>
      <h1 className="page-title">Projects &amp; <span className="gradient-text">builds.</span></h1>
      <p className="page-intro">
        A selection of repositories and explorations. Each project links to its
        source code; I’ll add deeper case studies and demos over time.
      </p>
      <div className="project-list">
        {projects.map((project, index) => (
          <article className="project-row" key={project.repo}>
            <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="project-detail">
              <div className="eyebrow">{project.category}</div>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
              <div className="tag-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
            <a className="round-arrow" href={"https://github.com/bhaiyasingh45/" + project.repo} target="_blank" rel="noreferrer" aria-label={"Open " + project.name + " repository"}>↗</a>
          </article>
        ))}
      </div>
      <div className="page-end-link">
        <a className="text-link" href="https://github.com/bhaiyasingh45?tab=repositories" target="_blank" rel="noreferrer">Explore all GitHub repositories <span>↗</span></a>
      </div>
    </section>
  );
}
