import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

const interests = [
  "Generative AI and LLM-powered applications",
  "Agentic systems, tool use, and multi-agent workflows",
  "Retrieval-augmented generation and knowledge systems",
  "Machine learning, forecasting, and optimization",
  "Data platforms and applied AI engineering",
];

export default function AboutPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">ABOUT ME</div>
      <h1 className="page-title">Curious by nature. <span className="text-accent">Engineer by practice.</span></h1>
      <div className="about-hero">
        <Image className="about-photo" src="/bhaiya.png" alt="Bhaiya Singh" width={190} height={190} />
        <div>
          <p className="lead">
            I’m Bhaiya Singh, a Lead AI Engineer at Nagarro in Dubai, interested in turning emerging
            technologies into useful, real-world systems.
          </p>
          <p>
            My work and personal learning span machine learning, Generative AI,
            LLM-powered applications, retrieval systems, and agentic workflows.
            I enjoy moving between architecture, experimentation, implementation,
            and the practical questions that make a system dependable.
          </p>
          <p>
            This website brings together my projects, technical writing,
            experiments, certifications, and videos. I’ll keep adding notes as I
            learn and build.
          </p>
        </div>
      </div>
      <div className="eyebrow section-subheading">AREAS I’M EXPLORING</div>
      <div className="interest-grid">
        {interests.map((interest, index) => (
          <div className="interest-item" key={interest}><span>{String(index + 1).padStart(2, "0")}</span>{interest}</div>
        ))}
      </div>
      <div className="about-links">
        <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer">Hugging Face ↗</a>
        <a href="https://medium.com/@bhaiyasingh45" target="_blank" rel="noreferrer">Medium ↗</a>
      </div>
    </section>
  );
}
