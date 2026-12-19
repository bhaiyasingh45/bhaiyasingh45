"use client";

import { useState } from "react";
import { certifications } from "../lib/certifications";
import { projects } from "../lib/projects";
import CertCard from "./CertCard";
import ProjectCard, { projectParts } from "./ProjectCard";

function Chips({ label, options, value, onChange, total }: { label: string; options: [string, number][]; value: string; onChange: (v: string) => void; total: number }) {
  return (
    <div className="filter-row" role="group" aria-label={label}>
      <button type="button" className="filter-pill" aria-pressed={value === "All"} onClick={() => onChange("All")}>All <span>{total}</span></button>
      {options.map(([name, count]) => (
        <button key={name} type="button" className="filter-pill" aria-pressed={value === name} onClick={() => onChange(name)}>{name} <span>{count}</span></button>
      ))}
    </div>
  );
}

const tally = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts.entries()];
};

export function CertificationExplorer() {
  const [issuer, setIssuer] = useState("All");
  const shown = certifications.filter((c) => issuer === "All" || c.issuer === issuer);
  return (
    <>
      <Chips label="Filter by issuer" options={tally(certifications.map((c) => c.issuer))} value={issuer} onChange={setIssuer} total={certifications.length} />
      <div className="cert-grid">{shown.map((c) => <CertCard cert={c} key={c.name} />)}</div>
    </>
  );
}

export function ProjectExplorer() {
  const [stage, setStage] = useState("All");
  const stageOf = (category: string) => {
    const s = projectParts(category).stage;
    return s.charAt(0) + s.slice(1).toLowerCase();
  };
  const shown = projects.map((p, i) => ({ p, i })).filter(({ p }) => stage === "All" || stageOf(p.category) === stage);
  return (
    <>
      <Chips label="Filter by stage" options={tally(projects.map((p) => stageOf(p.category)))} value={stage} onChange={setStage} total={projects.length} />
      <div className="project-grid project-grid-3">{shown.map(({ p, i }) => <ProjectCard project={p} index={i} key={p.repo} />)}</div>
    </>
  );
}
