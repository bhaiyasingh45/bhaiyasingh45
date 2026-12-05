import type { Metadata } from "next";
import { projects, projectUrl } from "../lib/projects";

export const metadata: Metadata = { title: "Projects" };


export default function ProjectsPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">OPEN SOURCE & PERSONAL WORK</div>
      <h1 className="page-title">Projects &amp; <span className="text-accent">builds.</span></h1>
      <p className="page-intro">
        Applications, demos, and learning projects with committed source code.
        Explore the repositories for setup instructions and current limitations.
      </p>
      <div className="project-list">
        {projects.map((project, index) => (
          <article className="project-row" key={project.repo}>
            <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="project-detail">
              <div className="eyebrow">{project.category}</div>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
              <div className="tag-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
            <a className="round-arrow" href={projectUrl(project.repo)} target="_blank" rel="noreferrer" aria-label={"Open " + project.name + " repository"}>↗</a>
          </article>
        ))}
      </div>
      <div className="page-end-link">
        <a className="text-link" href="https://github.com/bhaiyasingh45?tab=repositories" target="_blank" rel="noreferrer">Explore all GitHub repositories <span>↗</span></a>
      </div>
    </section>
  );
}
