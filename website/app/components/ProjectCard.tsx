import { projectUrl, type ProjectIcon, projects } from "../lib/projects";
import { ArrowUpRightIcon, ChatIcon, DatabaseIcon, DocIcon, GraphIcon, LayersIcon, WaveIcon } from "./Icons";

const glyphs: Record<ProjectIcon, (p: { size?: number }) => React.ReactNode> = {
  voice: WaveIcon, chat: ChatIcon, graph: GraphIcon, search: DatabaseIcon, layers: LayersIcon, doc: DocIcon,
};

export type Project = (typeof projects)[number];

export const projectParts = (category: string) => {
  const [domain, stage = ""] = category.split(" · ");
  return { domain, stage };
};

/** Generated cover art: no external images, tinted per project domain, theme-aware. */
export function ProjectCover({ icon, index, stage }: { icon: ProjectIcon; index: number; stage: string }) {
  const Glyph = glyphs[icon];
  return (
    <div className={`project-cover cover-${icon}`} aria-hidden="true">
      <span className="cover-grid" />
      <span className="cover-orbit"><Glyph size={40} /></span>
      <span className="cover-index">{String(index + 1).padStart(2, "0")}</span>
      <span className="cover-stage">{stage}</span>
    </div>
  );
}

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { domain, stage } = projectParts(project.category);
  return (
    <article className="project-card spot">
      <ProjectCover icon={project.icon} index={index} stage={stage} />
      <div className="project-body">
        <span className="project-domain">{domain}</span>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <div className="tag-row">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        <a className="card-link stretched" href={projectUrl(project.repo)} target="_blank" rel="noreferrer" aria-label={`${project.name} on GitHub`}>
          View code <ArrowUpRightIcon size={14} />
        </a>
      </div>
    </article>
  );
}
