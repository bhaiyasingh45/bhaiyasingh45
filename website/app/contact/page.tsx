import type { Metadata } from "next";
import ContactForm from "../components/ContactForm";
import { links } from "../lib/site";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with Bhaiya Singh." };

export default function ContactPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">LET’S CONNECT</div>
      <h1 className="page-title">Get in <span className="text-accent">touch.</span></h1>
      <p className="page-intro">Send me a message, email me directly, or connect on LinkedIn.</p>
      <div className="contact-layout">
        <ContactForm />
        <aside className="contact-side">
          <a className="contact-option" href={`mailto:${links.email}`}><strong>Email</strong><span>{links.email}</span></a>
          <a className="contact-option" href={links.linkedin} target="_blank" rel="noreferrer"><strong>LinkedIn</strong><span>Connect with me ↗</span></a>
          <a className="contact-option" href={links.youtube} target="_blank" rel="noreferrer"><strong>YouTube</strong><span>Tech with Bhaiya ↗</span></a>
          <a className="contact-option" href={links.github} target="_blank" rel="noreferrer"><strong>GitHub</strong><span>bhaiyasingh45 ↗</span></a>
        </aside>
      </div>
    </section>
  );
}
