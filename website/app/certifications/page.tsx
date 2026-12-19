import type { Metadata } from "next";
import { CertificationExplorer } from "../components/Explorers";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Professional certifications and completed learning programs listed by Bhaiya Singh.",
};

export default function CertificationsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">Professional development</div>
      <h1 className="page-title">Certifications & <span className="text-accent">credentials.</span></h1>
      <p className="page-intro">
        Professional certifications across AI, machine learning, cloud and multi-agent systems.
        Open a card to verify the credential with its issuer.
      </p>
      <CertificationExplorer />
      <p className="certification-note">Note: the AWS Cloud Practitioner credential link will be added once the correct verification URL is available.</p>
    </section>
  );
}
