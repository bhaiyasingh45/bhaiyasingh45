import type { Metadata } from "next";
import { YouTubeIcon } from "../components/Icons";
import MediaGrid from "../components/MediaGrid";
import { getVideos } from "../lib/feed";
import { links } from "../lib/site";

export const metadata: Metadata = {
  title: "YouTube",
  description: "Videos from the Tech with Bhaiya YouTube channel, grouped by topic.",
};
export const revalidate = 3600;

export default async function YouTubePage() {
  const videos = await getVideos(links.youtubeChannelId);
  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">TECH WITH BHAIYA</div>
      <h1 className="page-title">Watch & <span className="text-accent">learn.</span></h1>
      <p className="page-intro">Videos on AI, agents, RAG and engineering, grouped by topic. Click any card to watch on YouTube.</p>
      <a className="button button-primary yt-cta" href={links.youtube} target="_blank" rel="noreferrer"><YouTubeIcon size={18} /> Subscribe on YouTube</a>
      {videos.length ? <MediaGrid items={videos} cta="Watch" /> : <p className="empty-note">Videos are unavailable right now. Visit the channel directly.</p>}
    </section>
  );
}
