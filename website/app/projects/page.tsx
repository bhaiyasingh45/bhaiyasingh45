import type { Metadata } from "next";
import { ProjectExplorer } from "../components/Explorers";
import { ArrowUpRightIcon } from "../components/Icons";
import { links } from "../lib/site";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">Open source & personal work</div>
      <h1 className="page-title">Projects &amp; <span className="text-accent">builds.</span></h1>
      <p className="page-intro">
        Applications, demos, and learning projects with committed source code.
        Explore the repositories for setup instructions and current limitations.
      </p>
      <ProjectExplorer />
      <div className="page-end-link">
        <a className="text-link" href={`${links.github}?tab=repositories`} target="_blank" rel="noreferrer">
          Explore all GitHub repositories <ArrowUpRightIcon size={15} />
        </a>
      </div>
    </section>
  );
}
