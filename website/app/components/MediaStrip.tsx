import type { FeedItem } from "../lib/feed";
import MediaCard from "./MediaCard";

export default function MediaStrip({ items, cta }: { items: FeedItem[]; cta: string }) {
  if (!items.length) return <p className="empty-note">Nothing to show right now. Please check back soon.</p>;
  return <div className="media-grid">{items.map((item) => <MediaCard key={item.id} item={item} cta={cta} summary={false} />)}</div>;
}
