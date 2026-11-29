import Image from "next/image";
import type { Certification } from "../lib/certifications";

export default function CertCard({ cert }: { cert: Certification }) {
  const inner = (
    <>
      <div className="cert-image"><Image src={cert.image} alt={`${cert.name} badge`} width={200} height={200} /></div>
      <div className="cert-body">
        <span className="media-tag">{cert.category}</span>
        <h3>{cert.name}</h3>
        <p>{cert.description}</p>
        <span className="card-link">{cert.href ? "View credential ↗" : "Credential link to be added"}</span>
      </div>
    </>
  );
  return cert.href ? (
    <a className="cert-card" href={cert.href} target="_blank" rel="noreferrer">{inner}</a>
  ) : (
    <div className="cert-card">{inner}</div>
  );
}
