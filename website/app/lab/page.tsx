import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon, FlaskIcon, GitHubIcon, PlayIcon } from "../components/Icons";
import { experiments, repoUrl } from "../lib/lab";
import { links } from "../lib/site";

export const metadata: Metadata = {
  title: "AI Lab",
  description: "Experiments with committed code: MCP servers, fine-tuning, benchmarks, protocols and a playable game.",
};

export default function LabPage() {
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">The experimental corner</div>
      <h1 className="page-title">Welcome to the <span className="text-accent">AI Lab.</span></h1>
      <p className="page-intro">
        Not every experiment becomes a product. This is where I document prototypes,
        technical spikes, new tools, and ideas I want to understand by building.
      </p>
      <div className="experiment-grid">
        {experiments.map((item, index) => (
          <article className="experiment-card spot" key={item.repo}>
            <div className="experiment-top">
              <span>EXP-{String(index + 1).padStart(2, "0")}</span>
              <span className={item.live ? "kind-badge is-live" : "kind-badge"}>{item.live ? `${item.kind} · LIVE` : item.kind}</span>
            </div>
            <h2>{item.name}</h2>
            <p>{item.detail}</p>
            <div className="tag-row">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            <div className="experiment-links">
              <a href={repoUrl(item.repo)} target="_blank" rel="noreferrer"><GitHubIcon size={15} /> View code</a>
              {item.live && <a href={item.live} target="_blank" rel="noreferrer"><PlayIcon size={13} /> Play it</a>}
              {item.related && (
                item.related.href.startsWith("/")
                  ? <Link href={item.related.href}>{item.related.label} <ArrowUpRightIcon size={14} /></Link>
                  : <a href={item.related.href} target="_blank" rel="noreferrer">{item.related.label} <ArrowUpRightIcon size={14} /></a>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="lab-note">
        <FlaskIcon size={22} />
        <p>
          Every experiment here has committed, runnable code. More will appear as I publish them;{" "}
          <a className="text-link" href={`${links.github}?tab=repositories`} target="_blank" rel="noreferrer">follow along on GitHub <ArrowUpRightIcon size={14} /></a>
        </p>
      </div>
    </section>
  );
}
