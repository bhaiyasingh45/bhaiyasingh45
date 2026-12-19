import Image from "next/image";
import Link from "next/link";
import type { FeedItem } from "../lib/feed";
import { compactNumber, formatDate } from "../lib/format";
import { ArrowRightIcon, ArrowUpRightIcon, EyeIcon, HeartIcon, PlayIcon } from "./Icons";
import ViewCount from "./ViewCount";

type Variant = "default" | "featured" | "short";

/** One card for videos, Medium posts and native articles, with live counters. */
export default function MediaCard({ item, cta, variant = "default", summary = true }: { item: FeedItem; cta: string; variant?: Variant; summary?: boolean }) {
  const internal = item.url.startsWith("/");
  const className = `media-card spot media-${variant}${item.isShort ? " is-short" : ""}`;
  const sizes = variant === "featured" ? "(max-width: 900px) 100vw, 640px" : variant === "short" ? "220px" : "(max-width: 760px) 100vw, 380px";

  const inner = (
    <>
      <div className="media-thumb">
        {item.image ? <Image src={item.image} alt="" fill sizes={sizes} /> : <span className="media-thumb-fallback">{item.category}</span>}
        {item.kind === "video" && <span className="play-badge" aria-hidden="true"><PlayIcon size={18} /></span>}
        {item.isShort && <span className="thumb-badge">SHORT</span>}
        {item.source === "native" && <span className="thumb-badge thumb-badge-native">ON THIS SITE</span>}
      </div>
      <div className="media-body">
        <div className="media-topline">
          <span className="media-tag">{item.category}</span>
          {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
        </div>
        <h3>{item.title}</h3>
        {summary && item.summary && <p>{item.summary}</p>}
        <div className="media-meta">
          {item.kind === "video" && item.views !== undefined && (
            <span className="view-count" title="YouTube views"><EyeIcon size={15} /><strong>{compactNumber(item.views)}</strong> views</span>
          )}
          {item.kind === "video" && !!item.likes && (
            <span className="view-count" title="YouTube likes"><HeartIcon size={14} /><strong>{compactNumber(item.likes)}</strong></span>
          )}
          {item.source === "native" && <ViewCount path={item.url} />}
          {item.source === "medium" && <ViewCount open={item.id} noun="open" />}
          <span className="media-cta">{cta} {internal ? <ArrowRightIcon size={14} /> : <ArrowUpRightIcon size={14} />}</span>
        </div>
      </div>
    </>
  );

  return internal ? (
    <Link className={className} href={item.url}>{inner}</Link>
  ) : (
    <a className={className} href={item.url} target="_blank" rel="noreferrer" data-open-id={item.source === "medium" ? item.id : undefined}>{inner}</a>
  );
}
