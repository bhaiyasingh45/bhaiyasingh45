import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

const interests = [
  "Generative AI and LLM applications",
  "Agentic systems and multi-agent workflows",
  "Retrieval-augmented generation and knowledge systems",
  "Machine learning and optimization",
  "Data platforms and applied AI engineering",
];

export default function AboutPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">A LITTLE ABOUT ME</div>
      <h1 className="page-title">Curious by nature.<br /><span className="gradient-text">Engineer by practice.</span></h1>
      <div className="prose-layout">
        <div className="prose-main">
          <p className="lead">
            I’m Bhaiya Singh, an AI engineer interested in turning emerging
            technologies into useful, real-world systems.
          </p>
          <p>
            My work and personal learning span machine learning, Generative AI,
            LLM-powered applications, retrieval systems, and agentic workflows.
            I enjoy moving between architecture, experimentation, implementation,
            and the practical questions that make a system dependable.
          </p>
          <p>
            This website is where I bring together projects, technical writing,
            experiments, and videos. I’ll keep adding notes as I learn and build.
          </p>
          <div className="eyebrow sub-eyebrow">WHAT I’M EXPLORING</div>
          <ul className="interest-list">
            {interests.map((interest) => <li key={interest}><span>↗</span>{interest}</li>)}
          </ul>
        </div>
        <aside className="about-aside">
          <div className="aside-card">
            <span className="aside-kicker">CURRENTLY</span>
            <strong>Building, testing, and learning</strong>
            <p>Sharing useful lessons and projects along the way.</p>
          </div>
          <div className="aside-card">
            <span className="aside-kicker">ALSO ON</span>
            <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer">Hugging Face ↗</a>
            <a href="https://medium.com/@bhaiyasingh45" target="_blank" rel="noreferrer">Medium ↗</a>
          </div>
        </aside>
      </div>
    </section>
  );
}
