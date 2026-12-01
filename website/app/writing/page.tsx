import type { Metadata } from "next";
import MediaGrid from "../components/MediaGrid";
import { getPosts } from "../lib/feed";
import { links } from "../lib/site";
import { withLocalArticles } from "../lib/articles";

export const metadata: Metadata = { title: "Blog", description: "Articles on AI engineering, LLMs, agents and RAG." };
export const revalidate = 3600;

export default async function WritingPage() {
  const posts = withLocalArticles(await getPosts(links.mediumFeed));
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">NOTES, IDEAS & EXPLAINERS</div>
      <h1 className="page-title">Blog & <span className="text-accent">articles.</span></h1>
      <p className="page-intro">What I’m trying, what works, and what I learn. Click a card to read the full post.</p>
      <a className="button button-secondary yt-cta" href={links.medium} target="_blank" rel="noreferrer">All posts on Medium ↗</a>
      {posts.length ? <MediaGrid items={posts} cta="Read" /> : <p className="empty-note">Posts are unavailable right now. Visit Medium directly.</p>}
    </section>
  );
}
