import Link from "next/link";

const profileImage = "https://avatars.githubusercontent.com/u/72096831?v=4";

const projects = [
  {
    label: "GENERATIVE AI",
    name: "Agentic RAG",
    description: "Experiments with retrieval-augmented generation, agentic workflows, and practical AI applications.",
    href: "https://github.com/bhaiyasingh45/Agentic-RAG",
  },
  {
    label: "DOCUMENT INTELLIGENCE",
    name: "RAG Chatbot",
    description: "A document-focused assistant exploring ingestion, retrieval, and grounded responses.",
    href: "https://github.com/bhaiyasingh45/RAG-Chatbot",
  },
  {
    label: "KNOWLEDGE SYSTEMS",
    name: "Knowledge Graph RAG",
    description: "Exploring graph-based context and retrieval for connected information.",
    href: "https://github.com/bhaiyasingh45/Knowledge-Graph-RAG",
  },
  {
    label: "AI TOOLING",
    name: "SQL MCP Server",
    description: "An MCP server experiment connecting AI clients with database tools.",
    href: "https://github.com/bhaiyasingh45/SQL-MCP-Server",
  },
];

const focusAreas = [
  { number: "01", title: "Generative AI", text: "LLM applications, prompt engineering, evaluation, and practical GenAI systems." },
  { number: "02", title: "Agentic AI", text: "Tool use, orchestration, multi-agent workflows, and AI automation." },
  { number: "03", title: "RAG & Knowledge", text: "Document intelligence, retrieval systems, vector search, and knowledge graphs." },
  { number: "04", title: "Machine Learning", text: "Applied ML, optimization, forecasting, and data-driven solutions." },
];

const credentials = [
  { name: "Databricks Certified Generative AI Engineer Associate", issuer: "Databricks", href: "https://credentials.databricks.com/27e3f1fc-432c-4ffe-b0a6-46601051f4d8#acc.Vcuf8avp" },
  { name: "Databricks Certified Machine Learning Associate", issuer: "Databricks", href: "https://credentials.databricks.com/2c63a8c6-229d-431b-8894-da349420c73d" },
  { name: "Azure Data Scientist Associate · DP-100", issuer: "Microsoft", href: "https://www.credly.com/badges/c9f533e8-6c77-4876-b841-457fd7032bec/public_url" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> AI ENGINEER · BUILDER · LIFELONG LEARNER</div>
          <h1>Hi, I’m <span className="hero-name">Bhaiya Singh.</span></h1>
          <h2 className="hero-statement">I build practical <span>AI-powered systems.</span></h2>
          <p className="hero-intro">
            I work across Generative AI, Agentic AI, machine learning, and data
            platforms — turning ideas and experiments into useful applications.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/projects">Explore my projects <span>↗</span></Link>
            <Link className="button button-secondary" href="/about">More about me</Link>
          </div>
          <div className="social-row">
            <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer">Hugging Face ↗</a>
          </div>
        </div>
        <div className="hero-profile">
          <div className="profile-photo-frame">
            <img className="profile-photo" src={profileImage} alt="Bhaiya Singh's GitHub profile photo" />
          </div>
          <div className="profile-caption">
            <span className="profile-caption-mark">BS</span>
            <div>
              <strong>Bhaiya Singh</strong>
              <span>AI Engineer · Building and sharing</span>
            </div>
          </div>
          <div className="profile-float profile-float-one">GEN AI</div>
          <div className="profile-float profile-float-two">AGENTIC AI</div>
        </div>
      </section>

      <section className="intro-strip">
        <div className="section-wrap intro-strip-inner">
          <span>Currently exploring</span>
          <strong>LLMs</strong><i>·</i><strong>Agentic systems</strong><i>·</i><strong>RAG</strong><i>·</i><strong>MCP</strong><i>·</i><strong>Applied ML</strong>
        </div>
      </section>

      <section className="section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">WHAT I WORK ON</div>
            <h2>Turning complex ideas into <span className="text-accent">useful solutions.</span></h2>
          </div>
          <Link className="text-link" href="/about">About my work <span>↗</span></Link>
        </div>
        <div className="focus-grid">
          {focusAreas.map((area) => (
            <article className="focus-card" key={area.number}>
              <span className="card-number">{area.number}</span>
              <h3>{area.title}</h3>
              <p>{area.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-wrap section-block section-soft">
        <div className="section-heading">
          <div>
            <div className="eyebrow">SELECTED WORK</div>
            <h2>Projects & <span className="text-accent">experiments.</span></h2>
          </div>
          <Link className="text-link" href="/projects">View all projects <span>↗</span></Link>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.name}>
              <div className="project-card-top"><span>{String(index + 1).padStart(2, "0")}</span><span>{project.label}</span></div>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <a href={project.href} target="_blank" rel="noreferrer" className="card-link">View on GitHub <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">PROFESSIONAL LEARNING</div>
            <h2>Certifications & <span className="text-accent">credentials.</span></h2>
          </div>
          <Link className="text-link" href="/certifications">View all credentials <span>↗</span></Link>
        </div>
        <div className="credential-preview-grid">
          {credentials.map((item) => (
            <a className="credential-preview" href={item.href} target="_blank" rel="noreferrer" key={item.name}>
              <span className="credential-icon">✓</span>
              <span><strong>{item.name}</strong><small>{item.issuer}</small></span>
              <span className="credential-arrow">↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="section-wrap media-section">
        <div className="media-panel media-panel-youtube">
          <div className="media-kicker">WATCH & LEARN</div>
          <h2>Tech with Bhaiya <span>&amp; Company</span></h2>
          <p>Videos, walkthroughs, and hands-on experiments across AI and technology.</p>
          <a className="button button-light" href="https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw" target="_blank" rel="noreferrer">Visit YouTube channel ↗</a>
        </div>
        <div className="media-panel media-panel-writing">
          <div className="media-kicker">NOTES & EXPLAINERS</div>
          <h2>Ideas worth <span>sharing.</span></h2>
          <p>Technical articles and notes on AI engineering, LLMs, RAG, and emerging tools.</p>
          <a className="button button-secondary" href="https://medium.com/@bhaiyasingh45" target="_blank" rel="noreferrer">Read on Medium ↗</a>
        </div>
      </section>

      <section className="section-wrap closing-cta">
        <div className="eyebrow">LET’S CONNECT</div>
        <h2>Have an interesting idea or project?</h2>
        <p>I’m always glad to connect with people building useful things with technology.</p>
        <a className="button button-primary" href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">Connect on LinkedIn <span>↗</span></a>
      </section>
    </>
  );
}
