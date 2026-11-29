import type { Metadata } from "next";
import CertCard from "../components/CertCard";
import { certifications } from "../lib/certifications";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Professional certifications and completed learning programs listed by Bhaiya Singh.",
};

export default function CertificationsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">PROFESSIONAL DEVELOPMENT</div>
      <h1 className="page-title">Certifications & <span className="text-accent">credentials.</span></h1>
      <p className="page-intro">Professional certifications across AI, machine learning, cloud and multi-agent systems. Click a card to verify the credential.</p>
      <div className="cert-grid">{certifications.map((c) => <CertCard cert={c} key={c.name} />)}</div>
      <p className="certification-note">Note: the AWS Cloud Practitioner credential link will be added once the correct verification URL is available.</p>
    </section>
  );
}
