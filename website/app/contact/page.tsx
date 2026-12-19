import type { Metadata } from "next";
import { ArrowUpRightIcon, GitHubIcon, HuggingFaceIcon, LinkedInIcon, MediumIcon, YouTubeIcon } from "../components/Icons";
import { focusTopics, links } from "../lib/site";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with Bhaiya Singh." };

// Contact is external profiles only: no form or inbox (ADR 0012).
const channels = [
  { brand: "linkedin", href: links.linkedin, Icon: LinkedInIcon, name: "LinkedIn", text: "The quickest way to reach me. Connect or send a message about AI work, ideas or collaboration.", cta: "Connect on LinkedIn", primary: true },
  { brand: "github", href: links.github, Icon: GitHubIcon, name: "GitHub", text: "Code for every project and lab experiment on this site.", cta: "bhaiyasingh45" },
  { brand: "youtube", href: links.youtube, Icon: YouTubeIcon, name: "YouTube", text: "Tech with Bhaiya: demos, explainers and event coverage.", cta: "Watch the channel" },
  { brand: "huggingface", href: links.huggingface, Icon: HuggingFaceIcon, name: "Hugging Face", text: "Follow my profile on the Hugging Face hub.", cta: "View profile" },
  { brand: "medium", href: links.medium, Icon: MediumIcon, name: "Medium", text: "Longer write-ups on LLMs, agents and RAG.", cta: "Read on Medium" },
];

export default function ContactPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">Let’s connect</div>
      <h1 className="page-title">Get in <span className="text-accent">touch.</span></h1>
      <p className="page-intro">Connect with me on LinkedIn, or explore my work on GitHub, YouTube, Hugging Face and Medium.</p>
      <div className="channel-grid">
        {channels.map(({ brand, href, Icon, name, text, cta, primary }) => (
          <a className={primary ? "channel-card spot is-primary" : "channel-card spot"} href={href} target="_blank" rel="noreferrer" key={name}>
            <span className={`channel-icon brand-${brand}`}><Icon size={22} /></span>
            <h2>{name}</h2>
            <p>{text}</p>
            <span className="channel-cta">{cta} <ArrowUpRightIcon size={15} /></span>
          </a>
        ))}
      </div>
      <h2 className="eyebrow section-subheading">Happy to talk about</h2>
      <ul className="topic-cloud">{focusTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
    </section>
  );
}
