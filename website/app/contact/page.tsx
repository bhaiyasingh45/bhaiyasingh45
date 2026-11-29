import type { Metadata } from "next";
import { GitHubIcon, LinkedInIcon, YouTubeIcon } from "../components/Icons";
import ContactForm from "../components/ContactForm";
import { links } from "../lib/site";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with Bhaiya Singh." };

export default function ContactPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">LET’S CONNECT</div>
      <h1 className="page-title">Get in <span className="text-accent">touch.</span></h1>
      <p className="page-intro">Send me a message using the form below, or connect on LinkedIn.</p>
      <div className="contact-layout">
        <ContactForm />
        <aside className="contact-side">
          <a className="contact-option" href={links.linkedin} target="_blank" rel="noreferrer"><strong><LinkedInIcon size={16} /> LinkedIn</strong><span>Connect with me ↗</span></a>
          <a className="contact-option" href={links.youtube} target="_blank" rel="noreferrer"><strong><YouTubeIcon size={16} /> YouTube</strong><span>Tech with Bhaiya ↗</span></a>
          <a className="contact-option" href={links.github} target="_blank" rel="noreferrer"><strong><GitHubIcon size={16} /> GitHub</strong><span>bhaiyasingh45 ↗</span></a>
        </aside>
      </div>
    </section>
  );
}
