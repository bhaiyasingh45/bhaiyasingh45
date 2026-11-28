import Link from "next/link";

const projects = [
  {
    number: "01",
    type: "GENERATIVE AI",
    name: "Agentic RAG",
    description: "Exploring retrieval-augmented generation with agentic workflows and practical evaluation.",
    href: "https://github.com/bhaiyasingh45/Agentic-RAG",
  },
  {
    number: "02",
    type: "LLM APPLICATIONS",
    name: "RAG Chatbot",
    description: "A document-focused assistant exploring ingestion, retrieval, and grounded answers.",
    href: "https://github.com/bhaiyasingh45/RAG-Chatbot",
  },
  {
    number: "03",
    type: "KNOWLEDGE SYSTEMS",
    name: "Knowledge Graph RAG",
    description: "Experiments combining structured relationships with retrieval-based AI systems.",
    href: "https://github.com/bhaiyasingh45/Knowledge-Graph-RAG",
  },
];

const topics = ["Generative AI", "Agentic AI", "RAG systems", "LLM engineering", "MCP", "Machine learning"];

export default function HomePage() {
  return (
    <>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> AI ENGINEER · BUILDER · TECHNOLOGY ENTHUSIAST</div>
          <h1>Turning ideas into <span className="gradient-text">intelligent systems.</span></h1>
          <p className="hero-intro">
            Hey, I’m <strong>Bhaiya Singh</strong>. I build and explore AI-powered
            applications, from Generative AI and agentic systems to machine learning
            and data-driven products.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/projects">Explore my work <span>↗</span></Link>
            <Link className="button button-secondary" href="/about">A little about me</Link>
          </div>
          <div className="social-row">
            <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer">Hugging Face ↗</a>
          </div>
        </div>
        <div className="hero-art" aria-label="Abstract AI systems illustration">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="core-card">
            <span className="core-label">CURRENT FOCUS</span>
            <span className="core-title">AI that<br />does useful things.</span>
            <span className="core-caption">Learn · Build · Share</span>
          </div>
          <span className="floating-tag tag-top">LLMs</span>
          <span className="floating-tag tag-right">AGENTS</span>
          <span className="floating-tag tag-bottom">RAG + MCP</span>
        </div>
      </section>

      <section className="ticker-wrap" aria-label="Areas of interest">
        <div className="ticker">
          {topics.map((topic) => <span key={topic}>{topic}<i>✳</i></span>)}
        </div>
      </section>

      <section className="section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">SELECTED WORK</div>
            <h2>Things I’ve been <span className="muted">building.</span></h2>
          </div>
          <Link className="text-link" href="/projects">All projects <span>↗</span></Link>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.number}>
              <div className="project-card-top"><span>{project.number}</span><span>{project.type}</span></div>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <a href={project.href} target="_blank" rel="noreferrer" className="card-link">View repository <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="section-wrap split-section">
        <div>
          <div className="eyebrow">BEYOND THE CODE</div>
          <h2>Learning in public.<br /><span className="muted">Sharing along the way.</span></h2>
        </div>
        <div className="split-copy">
          <p>
            This is my corner of the internet — a home for technical notes,
            open-source work, experiments, and ideas worth sharing. I’m interested
            in the details behind making AI systems useful, reliable, and practical.
          </p>
          <Link className="text-link" href="/writing">Browse my writing <span>↗</span></Link>
        </div>
      </section>

      <section className="section-wrap video-banner">
        <div className="video-icon">▶</div>
        <div className="video-copy">
          <div className="eyebrow">ON YOUTUBE</div>
          <h2>Tech with Bhaiya &amp; Company</h2>
          <p>Videos, walkthroughs, and experiments across AI and technology.</p>
        </div>
        <a className="button button-light" href="https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw" target="_blank" rel="noreferrer">
          Visit the channel <span>↗</span>
        </a>
      </section>

      <section className="section-wrap closing-cta">
        <div className="eyebrow">HAVE SOMETHING INTERESTING IN MIND?</div>
        <h2>Let’s connect and <span className="gradient-text">build something.</span></h2>
        <a className="button button-primary" href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">
          Connect on LinkedIn <span>↗</span>
        </a>
      </section>
    </>
  );
}
