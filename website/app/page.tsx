import Image from "next/image";
import Link from "next/link";
import { RoleRotator } from "./components/Effects";
import {
  ArrowRightIcon, ArrowUpRightIcon, BrainIcon, DatabaseIcon, GitHubIcon, GraphIcon, HuggingFaceIcon,
  LinkedInIcon, SparkIcon, WaveIcon, YouTubeIcon,
} from "./components/Icons";
import MediaStrip from "./components/MediaStrip";
import NeuralCanvas from "./components/NeuralCanvas";
import ProjectCard from "./components/ProjectCard";
import Terminal from "./components/Terminal";
import { SiteStats } from "./components/ViewCount";
import { withLocalArticles } from "./lib/articles";
import { certifications } from "./lib/certifications";
import { getPosts, getVideos } from "./lib/feed";
import { compactNumber } from "./lib/format";
import { allTasks, industries } from "./lib/next-shift";
import { projects } from "./lib/projects";
import { focusTopics, links } from "./lib/site";
import nextShift from "./next-shift/next-shift.module.css";
import ShiftImages from "./next-shift/ShiftImages";

export const revalidate = 3600;

const focusAreas = [
  { icon: SparkIcon, title: "Generative AI", text: "LLM applications, prompt engineering, evaluation, and practical GenAI systems." },
  { icon: GraphIcon, title: "Agentic AI", text: "Tool use, orchestration, multi-agent workflows, and AI automation." },
  { icon: DatabaseIcon, title: "RAG & Knowledge", text: "Document intelligence, retrieval systems, vector search, and knowledge graphs." },
  { icon: BrainIcon, title: "Machine Learning", text: "Applied ML, optimization, forecasting, and data-driven solutions." },
];

const tickerItems = [
  "Generative AI", "Agentic AI", "RAG", "Model Context Protocol", "LangGraph", "Voice AI",
  "Fine-tuning", "LLM evaluation", "Azure AI", "AWS Bedrock", "Databricks", "Multi-agent systems",
];

/** The YouTube feed lists the latest 15 uploads, so a full feed means "at least 15". */
const FEED_VIDEO_LIMIT = 15;

/**
 * Newest first, one per topic before any topic repeats. Three same-day GITEX streams with
 * near-identical thumbnails otherwise filled the whole home strip (measured 2026-12-19).
 */
function pickAcrossTopics<T extends { category: string; date: string }>(items: T[], count: number): T[] {
  const picked: T[] = [];
  const topics = new Set<string>();
  for (const item of items) {
    if (picked.length < count && !topics.has(item.category)) { topics.add(item.category); picked.push(item); }
  }
  for (const item of items) if (picked.length < count && !picked.includes(item)) picked.push(item);
  return picked.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export default async function HomePage() {
  const [videos, mediumPosts] = await Promise.all([getVideos(links.youtubeChannelId), getPosts(links.mediumFeed)]);
  const posts = withLocalArticles(mediumPosts);
  const longForm = videos.filter((video) => !video.isShort);
  const latestVideos = pickAcrossTopics(longForm.length >= 3 ? longForm : videos, 3);
  const recentViews = videos.reduce((sum, video) => sum + (video.views ?? 0), 0);
  const issuers = [...new Set(certifications.map((cert) => cert.issuer))];
  const lite = (items: typeof posts) => items.slice(0, 5).map(({ id, title, url }) => ({ id, title, url }));

  const stats = [
    { value: String(projects.length), label: "Open-source builds" },
    { value: String(certifications.length), label: "Certifications" },
    videos.length > 0 && { value: videos.length >= FEED_VIDEO_LIMIT ? `${FEED_VIDEO_LIMIT}+` : String(videos.length), label: "YouTube videos" },
    recentViews > 0 && { value: compactNumber(recentViews), label: "Views on recent videos" },
    posts.length > 0 && { value: String(posts.length), label: "Articles" },
  ].filter((stat): stat is { value: string; label: string } => Boolean(stat));

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <NeuralCanvas />
        <div className="section-wrap hero-inner">
          <div className="hero-copy">
            <div className="status-pill"><span className="status-dot" aria-hidden="true" /> Lead AI Engineer @ Nagarro · Dubai</div>
            <h1 id="hero-title"><span className="hello">Hi, I’m</span><span className="name">Bhaiya Singh.</span></h1>
            <p className="hero-statement">I build practical <span className="text-accent">AI-powered systems.</span></p>
            <p className="hero-focus">
              <span className="sr-only">Focus areas: {focusTopics.join(", ")}.</span>
              <span className="prompt" aria-hidden="true">~/focus $</span>
              <RoleRotator items={focusTopics} />
            </p>
            <p className="hero-intro">
              I work across Generative AI, Agentic AI, machine learning, and data
              platforms — turning ideas and experiments into useful applications.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/projects">Explore my projects <ArrowRightIcon size={17} /></Link>
              <Link className="button button-secondary" href="/youtube"><YouTubeIcon size={17} /> Watch the videos</Link>
            </div>
            <div className="social-row">
              <a className="brand-linkedin" href={links.linkedin} target="_blank" rel="noreferrer"><LinkedInIcon size={16} /> LinkedIn</a>
              <a href={links.github} target="_blank" rel="noreferrer"><GitHubIcon size={16} /> GitHub</a>
              <a className="brand-youtube" href={links.youtube} target="_blank" rel="noreferrer"><YouTubeIcon size={16} /> YouTube</a>
              <a href={links.huggingface} target="_blank" rel="noreferrer"><HuggingFaceIcon size={16} /> Hugging Face</a>
            </div>
          </div>
          <div className="hero-visual">
            <span className="holo-ring holo-ring-1" aria-hidden="true" />
            <span className="holo-ring holo-ring-2" aria-hidden="true" />
            <span className="holo-ring holo-ring-3" aria-hidden="true" />
            <div className="portrait">
              <Image src="/bhaiya.png" alt="Portrait of Bhaiya Singh" width={460} height={460} sizes="(max-width: 900px) 250px, 300px" priority />
            </div>
            <span className="orbit-chip chip-1" aria-hidden="true"><SparkIcon size={14} /> GEN AI</span>
            <span className="orbit-chip chip-2" aria-hidden="true"><GraphIcon size={14} /> AGENTIC AI</span>
            <span className="orbit-chip chip-3" aria-hidden="true"><DatabaseIcon size={14} /> RAG</span>
            <span className="orbit-chip chip-4" aria-hidden="true"><WaveIcon size={14} /> VOICE AI</span>
            <div className="hero-hud"><SiteStats variant="hero" /></div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((item, index) => <span key={index}>{item}</span>)}
        </div>
      </div>

      <section className="stats-band" aria-label="At a glance">
        <dl className="section-wrap stats-band-inner">
          {stats.map((stat) => (
            <div className="stat" key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="reveal section-wrap section-block">
        <div className={nextShift.teaser}>
          <div>
            <h2 className="display-2">The Next Shift</h2>
            <p className="section-copy">
              {allTasks.length} tasks people repeat by hand, in {industries.length} workplaces. Drag a line through each 3D scene to
              see how robots could do the same work, and what should stay with people.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/next-shift">Explore the 3D workplaces <ArrowRightIcon size={17} /></Link>
            </div>
          </div>
          <Link className={nextShift.teaserView} href="/next-shift" tabIndex={-1} aria-hidden="true">
            <ShiftImages slug="manufacturing" name="Manufacturing" sizes="(max-width: 900px) 100vw, 720px" />
            <span className={`${nextShift.tag} ${nextShift.tagDay}`}>Day shift: people</span>
            <span className={`${nextShift.tag} ${nextShift.tagNext}`}>Next shift: robots</span>
          </Link>
        </div>
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">What I work on</div>
            <h2>Turning complex ideas into <span className="text-accent">useful solutions.</span></h2>
          </div>
          <Link className="text-link" href="/about">About my work <ArrowUpRightIcon size={15} /></Link>
        </div>
        <div className="focus-grid">
          {focusAreas.map((area, index) => (
            <article className="focus-card spot" key={area.title}>
              <span className="focus-icon"><area.icon size={22} /></span>
              <h3>{area.title}</h3>
              <p>{area.text}</p>
              <span className="card-index">{String(index + 1).padStart(2, "0")} / {String(focusAreas.length).padStart(2, "0")}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="reveal section-wrap section-block terminal-section">
        <div className="terminal-copy">
          <div className="eyebrow">Interactive shell</div>
          <h2 className="display-2">Explore this site <span className="text-accent">from a terminal.</span></h2>
          <p>Prefer a keyboard? This shell knows my projects, videos, posts and certifications. Type a command or tap one below the prompt.</p>
          <ul>
            <li><code>whoami</code> a quick introduction</li>
            <li><code>projects</code> builds with code on GitHub</li>
            <li><code>cd blog</code> jump to any page</li>
            <li><code>sudo hire-me</code> try it</li>
          </ul>
          <p className="terminal-hint">Or press <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> anywhere to search everything.</p>
        </div>
        <Terminal videos={lite(videos)} posts={lite(posts)} />
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Selected work</div>
            <h2>Projects & <span className="text-accent">experiments.</span></h2>
          </div>
          <Link className="text-link" href="/projects">View all projects <ArrowUpRightIcon size={15} /></Link>
        </div>
        <div className="project-grid">
          {projects.slice(0, 4).map((project, index) => <ProjectCard project={project} index={index} key={project.repo} />)}
        </div>
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Watch & learn</div>
            <h2>Latest on <span className="text-accent">YouTube.</span></h2>
          </div>
          <Link className="text-link" href="/youtube">All videos <ArrowUpRightIcon size={15} /></Link>
        </div>
        <MediaStrip items={latestVideos} cta="Watch" />
      </section>

      <section className="reveal section-wrap section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Notes & explainers</div>
            <h2>From the <span className="text-accent">blog.</span></h2>
          </div>
          <Link className="text-link" href="/writing">All posts <ArrowUpRightIcon size={15} /></Link>
        </div>
        <MediaStrip items={posts.slice(0, 3)} cta="Read" />
      </section>

      <section className="reveal section-wrap section-block cert-showcase">
        <div>
          <div className="eyebrow">Verified credentials</div>
          <h2 className="display-2">Certified across <span className="text-accent">cloud and AI.</span></h2>
          <p className="section-copy">
            {issuers.join(", ")}, with a public verification link wherever the issuer provides one.
          </p>
          <ul className="issuer-list">{issuers.map((issuer) => <li key={issuer}>{issuer}</li>)}</ul>
          <Link className="text-link" href="/certifications">View all credentials <ArrowUpRightIcon size={15} /></Link>
        </div>
        <div className="cert-wall">
          {certifications.map((cert) => (
            <div className="cert-tile" key={cert.name}>
              <Image src={cert.image} alt={cert.name} width={225} height={225} sizes="140px" />
            </div>
          ))}
          <Link className="cert-tile cert-tile-more" href="/certifications">
            <strong>{certifications.length}</strong> credentials <ArrowRightIcon size={15} />
          </Link>
        </div>
      </section>

      <section className="reveal section-wrap section-block">
        <div className="cta-panel">
          <div className="eyebrow">Let’s connect</div>
          <h2 className="display-2">Have an interesting idea or project?</h2>
          <p>I’m always glad to connect with people building useful things with AI. LinkedIn is the quickest way to reach me.</p>
          <div className="hero-actions">
            <a className="button button-primary" href={links.linkedin} target="_blank" rel="noreferrer"><LinkedInIcon size={17} /> Connect on LinkedIn</a>
            <Link className="button button-secondary" href="/contact">All ways to connect <ArrowRightIcon size={17} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
