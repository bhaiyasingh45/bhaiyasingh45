import Image from "next/image";
import type { FeedItem } from "../lib/feed";
import { formatDate } from "../lib/feed";

export default function MediaStrip({ items, cta }: { items: FeedItem[]; cta: string }) {
  if (!items.length) return <p className="empty-note">Nothing to show right now. Please check back soon.</p>;
  return (
    <div className="media-grid">
      {items.map((item) => (
        <a className="media-card" key={item.url} href={item.url}
          target={item.url.startsWith("/") ? undefined : "_blank"}
          rel={item.url.startsWith("/") ? undefined : "noreferrer"}>
          <div className="media-thumb">
            {item.image ? <Image src={item.image} alt="" fill sizes="(max-width: 760px) 100vw, 360px" /> : <span className="media-thumb-fallback">{item.category}</span>}
          </div>
          <div className="media-body">
            <span className="media-tag">{item.category}</span>
            <h3>{item.title}</h3>
            <span className="media-meta">{formatDate(item.date)} · {cta} {item.url.startsWith("/") ? "→" : "↗"}</span>
          </div>
        </a>
      ))}
    </div>
  );
}
