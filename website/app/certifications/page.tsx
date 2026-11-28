import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Professional certifications and completed learning programs listed by Bhaiya Singh.",
};

const credentials = [
  {
    category: "DATABRICKS",
    name: "Databricks Certified Generative AI Engineer Associate",
    issuer: "Databricks",
    description: "Professional certification in building and deploying generative AI solutions.",
    href: "https://credentials.databricks.com/27e3f1fc-432c-4ffe-b0a6-46601051f4d8#acc.Vcuf8avp",
  },
  {
    category: "DATABRICKS",
    name: "Databricks Certified Machine Learning Associate",
    issuer: "Databricks",
    description: "Certification covering machine learning workflows on Databricks.",
    href: "https://credentials.databricks.com/2c63a8c6-229d-431b-8894-da349420c73d",
  },
  {
    category: "MICROSOFT AZURE",
    name: "Microsoft Certified: Azure Data Scientist Associate (DP-100)",
    issuer: "Microsoft",
    description: "Credential for designing and implementing data science solutions on Azure.",
    href: "https://www.credly.com/badges/c9f533e8-6c77-4876-b841-457fd7032bec/public_url",
  },
  {
    category: "MICROSOFT AZURE",
    name: "Microsoft Certified: Azure AI Fundamentals (AI-900)",
    issuer: "Microsoft",
    description: "Foundational knowledge of Azure AI services and capabilities.",
    href: "https://www.credly.com/badges/068e934e-def2-43d4-8dba-8f208da9470a/public_url",
  },
  {
    category: "MICROSOFT AZURE",
    name: "Microsoft Certified: Azure Fundamentals (AZ-900)",
    issuer: "Microsoft",
    description: "Core understanding of Azure cloud services and solutions.",
    href: "https://www.credly.com/badges/b253c4c8-b41c-42eb-9a35-095121cccfec/public_url",
  },
  {
    category: "AWS",
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    description: "Foundational knowledge of the AWS Cloud platform.",
    href: null,
  },
  {
    category: "DEEPLEARNING.AI",
    name: "Multi AI Agent Systems with CrewAI",
    issuer: "DeepLearning.AI",
    description: "Completed a learning program focused on building multi-agent systems.",
    href: "https://learn.deeplearning.ai/accomplishments/ce306b37-ba98-4dd5-bf95-f0c83ef13e6c?usp=sharing",
  },
];

export default function CertificationsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">PROFESSIONAL DEVELOPMENT</div>
      <h1 className="page-title">Certifications & <span className="text-accent">credentials.</span></h1>
      <p className="page-intro">
        A selection of professional certifications and completed learning programs
        across AI, machine learning, cloud, and multi-agent systems.
      </p>
      <div className="certification-grid">
        {credentials.map((item, index) => (
          <article className="certification-card" key={item.name}>
            <div className="certification-card-top">
              <span className="certification-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="certification-category">{item.category}</span>
            </div>
            <div className="certification-seal">✓</div>
            <h2>{item.name}</h2>
            <p className="certification-issuer">{item.issuer}</p>
            <p className="certification-description">{item.description}</p>
            {item.href ? (
              <a className="card-link" href={item.href} target="_blank" rel="noreferrer">View credential <span>↗</span></a>
            ) : (
              <span className="credential-pending">Credential link to be added</span>
            )}
          </article>
        ))}
      </div>
      <p className="certification-note">
        Note: The AWS Cloud Practitioner entry is listed in my GitHub profile README.
        Its current badge URL matches the Azure Fundamentals URL, so I have left its
        credential link disabled until the correct AWS link is added.
      </p>
    </section>
  );
}
