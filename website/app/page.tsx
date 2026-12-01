import Image from "next/image";
import Link from "next/link";
import { GitHubIcon, HuggingFaceIcon, LinkedInIcon, YouTubeIcon } from "./components/Icons";
import CertCard from "./components/CertCard";
import MediaStrip from "./components/MediaStrip";
import { certifications } from "./lib/certifications";
import { getPosts, getVideos } from "./lib/feed";
import { links } from "./lib/site";
import { withLocalArticles } from "./lib/articles";

export const revalidate = 3600;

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


export default async function HomePage() {
  const [videos, posts] = await Promise.all([getVideos(links.youtubeChannelId), getPosts(links.mediumFeed)]);
  return (
    <>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow eyebrow-role"><span className="status-dot" /> Lead AI Engineer @ Nagarro · Dubai</div>
          <h1>Hi, I’m <span className="hero-name">Bhaiya Singh.</span></h1>
          <h2 className="hero-statement">I build practical <span>AI-powered systems.</span></h2>
          <p className="hero-intro">
            I work across Generative AI, Agentic AI, machine learning, and data
            platforms — turning ideas and experiments into useful applications.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/projects">Explore my projects <span>↗</span></Link>
            <Link className="button button-secondary" href="/contact">Connect with me</Link>
          </div>
          <div className="social-row">
            <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer"><GitHubIcon /> GitHub</a>
            <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer"><LinkedInIcon /> LinkedIn</a>
            <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer"><HuggingFaceIcon /> Hugging Face</a>
            <a href={links.youtube} target="_blank" rel="noreferrer"><YouTubeIcon /> YouTube</a>
          </div>
        </div>
        <div className="hero-profile">
          <div className="profile-photo-frame">
            <Image className="profile-photo" src="/bhaiya.png" alt="Bhaiya Singh" width={320} height={320} priority />
          </div>
          <div className="profile-caption">
            <span className="profile-caption-mark">BS</span>
            <div>
              <strong>Bhaiya Singh</strong>
              <span>Lead AI Engineer @ Nagarro · Dubai</span>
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

      <section className="reveal section-wrap section-block">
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

      <section className="reveal section-wrap section-block section-soft">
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

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">PROFESSIONAL LEARNING</div>
            <h2>Certifications & <span className="text-accent">credentials.</span></h2>
          </div>
          <Link className="text-link" href="/certifications">View all credentials <span>↗</span></Link>
        </div>
        <div className="cert-grid cert-grid-home">
          {certifications.slice(0, 3).map((c) => <CertCard cert={c} key={c.name} />)}
        </div>
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">WATCH & LEARN</div>
            <h2>Latest on <span className="text-accent">YouTube.</span></h2>
          </div>
          <Link className="text-link" href="/youtube">All videos <span>↗</span></Link>
        </div>
        <MediaStrip items={videos.slice(0, 3)} cta="Watch" />
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">NOTES & EXPLAINERS</div>
            <h2>From the <span className="text-accent">blog.</span></h2>
          </div>
          <Link className="text-link" href="/writing">All posts <span>↗</span></Link>
        </div>
        <MediaStrip items={withLocalArticles(posts).slice(0, 3)} cta="Read" />
      </section>

      <section className="reveal section-wrap closing-cta">
        <div className="eyebrow">LET’S CONNECT</div>
        <h2>Have an interesting idea or project?</h2>
        <p>I’m always glad to connect with people building useful things with technology.</p>
        <div className="hero-actions cta-actions">
          <Link className="button button-primary" href="/contact">Send a message</Link>
          <a className="button button-secondary" href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">Connect on LinkedIn <span>↗</span></a>
        </div>
      </section>
    </>
  );
}
