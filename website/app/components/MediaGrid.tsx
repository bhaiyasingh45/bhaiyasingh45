"use client";

import Image from "next/image";
import { useState } from "react";
import type { FeedItem } from "../lib/feed";
import { formatDate } from "../lib/feed";

export default function MediaGrid({ items, cta }: { items: FeedItem[]; cta: string }) {
  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const [active, setActive] = useState("All");
  const shown = active === "All" ? items : items.filter((i) => i.category === active);

  return (
    <>
      <div className="filter-row" role="tablist" aria-label="Filter by category">
        {categories.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={c === active}
            className={c === active ? "filter-pill active" : "filter-pill"} onClick={() => setActive(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="media-grid">
        {shown.map((item) => (
          <a className="media-card" key={item.url} href={item.url}
            target={item.url.startsWith("/") ? undefined : "_blank"}
            rel={item.url.startsWith("/") ? undefined : "noreferrer"}>
            <div className="media-thumb">
              {item.image ? (
                <Image src={item.image} alt="" fill sizes="(max-width: 760px) 100vw, 360px" />
              ) : (
                <span className="media-thumb-fallback">{item.category}</span>
              )}
            </div>
            <div className="media-body">
              <span className="media-tag">{item.category}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <span className="media-meta">{formatDate(item.date)} · {cta} {item.url.startsWith("/") ? "→" : "↗"}</span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
