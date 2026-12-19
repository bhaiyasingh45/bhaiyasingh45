import Image from "next/image";
import type { Certification } from "../lib/certifications";
import { ArrowUpRightIcon } from "./Icons";

export default function CertCard({ cert }: { cert: Certification }) {
  const inner = (
    <>
      <div className="cert-plate"><Image src={cert.image} alt={`${cert.name} badge`} width={200} height={200} /></div>
      <div className="cert-body">
        <span className="cert-issuer"><i aria-hidden="true" />{cert.issuer}</span>
        <h3>{cert.name}</h3>
        <p>{cert.description}</p>
        <span className={cert.href ? "cert-verify" : "cert-verify is-pending"}>
          {cert.href ? <>Verify credential <ArrowUpRightIcon size={14} /></> : "Verification link pending"}
        </span>
      </div>
    </>
  );
  return cert.href ? (
    <a className="cert-card spot" href={cert.href} target="_blank" rel="noreferrer">{inner}</a>
  ) : (
    <div className="cert-card spot">{inner}</div>
  );
}
