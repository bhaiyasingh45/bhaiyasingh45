import Image from "next/image";
import type { Metadata } from "next";
import {
  BrainIcon, CodeIcon, DatabaseIcon, GitHubIcon, GraphIcon, HuggingFaceIcon, LayersIcon, LinkedInIcon,
  MediumIcon, WaveIcon, YouTubeIcon,
} from "../components/Icons";
import { links, profile, toolbox } from "../lib/site";

export const metadata: Metadata = { title: "About" };

const interests = [
  "Generative AI and LLM-powered applications",
  "Agentic systems, tool use, and multi-agent workflows",
  "Retrieval-augmented generation and knowledge systems",
  "Machine learning, forecasting, and optimization",
  "Data platforms and applied AI engineering",
];

const facts = [
  { label: "Role", value: profile.role },
  { label: "Company", value: profile.company },
  { label: "Based in", value: `${profile.location}, UAE` },
  { label: "Focus", value: "Agentic AI & RAG" },
];

const toolIcons = [BrainIcon, GraphIcon, DatabaseIcon, WaveIcon, LayersIcon, CodeIcon];

export default function AboutPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">About me</div>
      <h1 className="page-title">Curious by nature. <span className="text-accent">Engineer by practice.</span></h1>
      <div className="about-hero">
        <div>
          <div className="about-portrait hud-corners">
            <Image src="/bhaiya.png" alt="Portrait of Bhaiya Singh" width={460} height={460} sizes="(max-width: 900px) 300px, 320px" priority />
          </div>
          <dl className="fact-grid">
            {facts.map((fact) => (
              <div className="fact" key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="about-copy">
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
          <div className="social-row">
            <a className="brand-linkedin" href={links.linkedin} target="_blank" rel="noreferrer"><LinkedInIcon size={16} /> LinkedIn</a>
            <a href={links.github} target="_blank" rel="noreferrer"><GitHubIcon size={16} /> GitHub</a>
            <a className="brand-youtube" href={links.youtube} target="_blank" rel="noreferrer"><YouTubeIcon size={16} /> YouTube</a>
            <a href={links.huggingface} target="_blank" rel="noreferrer"><HuggingFaceIcon size={16} /> Hugging Face</a>
            <a href={links.medium} target="_blank" rel="noreferrer"><MediumIcon size={16} /> Medium</a>
          </div>
        </div>
      </div>

      <h2 className="eyebrow section-subheading">Toolbox</h2>
      <div className="toolbox">
        {toolbox.map((group, index) => {
          const Icon = toolIcons[index % toolIcons.length];
          return (
            <div className="panel spot" key={group.area}>
              <h3><Icon size={18} /> {group.area}</h3>
              <ul className="chip-list">{group.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </div>
          );
        })}
      </div>

      <h2 className="eyebrow section-subheading">Areas I’m exploring</h2>
      <div className="interest-grid">
        {interests.map((interest, index) => (
          <div className="interest-item" key={interest}><span>{String(index + 1).padStart(2, "0")}</span>{interest}</div>
        ))}
      </div>
    </section>
  );
}
