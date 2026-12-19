import type { Metadata } from "next";
import { ArrowUpRightIcon } from "../components/Icons";
import MediaCard from "../components/MediaCard";
import MediaGrid from "../components/MediaGrid";
import { withLocalArticles } from "../lib/articles";
import { getPosts } from "../lib/feed";
import { links } from "../lib/site";

export const metadata: Metadata = { title: "Blog", description: "Articles on AI engineering, LLMs, agents and RAG." };
export const revalidate = 3600;

export default async function WritingPage() {
  const posts = withLocalArticles(await getPosts(links.mediumFeed));
  const featured = posts.find((post) => post.source === "native");
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">Notes, ideas & explainers</div>
      <h1 className="page-title">Blog & <span className="text-accent">articles.</span></h1>
      <div className="page-head">
        <p className="page-intro">What I’m trying, what works, and what I learn. Interactive articles live on this site; the rest link to Medium.</p>
        <a className="button button-secondary" href={links.medium} target="_blank" rel="noreferrer">All posts on Medium <ArrowUpRightIcon size={16} /></a>
      </div>
      {featured && (
        <div className="feature-block">
          <h2 className="eyebrow featured-label">Featured article</h2>
          <MediaCard item={featured} cta="Read the article" variant="featured" />
        </div>
      )}
      <h2 className="eyebrow featured-label library-label">All writing</h2>
      {posts.length ? <MediaGrid items={posts} cta="Read" /> : <p className="empty-note">Posts are unavailable right now. Visit Medium directly.</p>}
    </section>
  );
}
