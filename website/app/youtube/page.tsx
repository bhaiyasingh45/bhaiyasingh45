import type { Metadata } from "next";
import { HeartIcon, PlayIcon, YouTubeIcon } from "../components/Icons";
import MediaCard from "../components/MediaCard";
import MediaGrid from "../components/MediaGrid";
import { getVideos } from "../lib/feed";
import { compactNumber } from "../lib/format";
import { links } from "../lib/site";

export const metadata: Metadata = {
  title: "YouTube",
  description: "Videos from the Tech with Bhaiya YouTube channel, grouped by topic.",
};
export const revalidate = 3600;

export default async function YouTubePage() {
  const videos = await getVideos(links.youtubeChannelId);
  // Feature the newest produced video: event live streams often carry only the channel photo
  // as their thumbnail (measured 2026-12-19), so they stay in the library instead.
  const longForm = videos.filter((video) => !video.isShort);
  const featured = longForm.find((video) => video.category !== "Events & Live") ?? longForm[0];
  const shorts = videos.filter((video) => video.isShort);
  const views = videos.reduce((sum, video) => sum + (video.views ?? 0), 0);
  const likes = videos.reduce((sum, video) => sum + (video.likes ?? 0), 0);

  return (
    <section className="section-wrap page-section">
      <div className="eyebrow">Tech with Bhaiya</div>
      <h1 className="page-title">Watch & <span className="text-accent">learn.</span></h1>
      <div className="page-head">
        <p className="page-intro">Videos on AI, agents, RAG and engineering, grouped by topic. Click any card to watch on YouTube.</p>
        <a className="button button-primary" href={links.youtube} target="_blank" rel="noreferrer"><YouTubeIcon size={18} /> Subscribe on YouTube</a>
      </div>

      {videos.length ? (
        <>
          {views > 0 && (
            <dl className="channel-stats" aria-label="Recent uploads">
              <div><dt>Recent uploads</dt><dd><PlayIcon size={15} /> {videos.length}</dd></div>
              <div><dt>Views</dt><dd>{compactNumber(views)}</dd></div>
              {likes > 0 && <div><dt>Likes</dt><dd><HeartIcon size={15} /> {compactNumber(likes)}</dd></div>}
              {shorts.length > 0 && <div><dt>Shorts</dt><dd>{shorts.length}</dd></div>}
            </dl>
          )}

          {featured && (
            <div className="feature-block">
              <h2 className="eyebrow featured-label">Featured video</h2>
              <MediaCard item={featured} cta="Watch now" variant="featured" />
            </div>
          )}

          {shorts.length > 0 && (
            <div className="feature-block">
              <h2 className="eyebrow featured-label">Shorts</h2>
              <div className="shorts-rail" role="list" aria-label="YouTube Shorts">
                {shorts.map((video) => <div role="listitem" key={video.id}><MediaCard item={video} cta="Watch" variant="short" summary={false} /></div>)}
              </div>
            </div>
          )}

          <h2 className="eyebrow featured-label library-label">Library</h2>
          <MediaGrid items={videos} cta="Watch" />
        </>
      ) : (
        <p className="empty-note">Videos are unavailable right now. Visit the channel directly.</p>
      )}
    </section>
  );
}
