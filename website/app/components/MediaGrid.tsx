"use client";

import { useState } from "react";
import type { FeedItem } from "../lib/feed";
import MediaCard from "./MediaCard";

type Segment = { key: string; label: string; test: (item: FeedItem) => boolean };

const FORMATS: Segment[] = [
  { key: "videos", label: "Videos", test: (item) => !item.isShort },
  { key: "shorts", label: "Shorts", test: (item) => Boolean(item.isShort) },
];
const SOURCES: Segment[] = [
  { key: "native", label: "On this site", test: (item) => item.source === "native" },
  { key: "medium", label: "Medium", test: (item) => item.source === "medium" },
];

/** A switch is only offered when the feed really mixes both kinds. */
const mixes = (items: FeedItem[], [a, b]: Segment[]) => items.some(a.test) && items.some(b.test);

/** Filterable grid: topic chips for every feed, plus a format (videos) or source (posts) switch. */
export default function MediaGrid({ items, cta }: { items: FeedItem[]; cta: string }) {
  const [topic, setTopic] = useState("All");
  const [segment, setSegment] = useState("all");
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.category, (counts.get(item.category) || 0) + 1);
  const topics = [...counts.entries()].sort((a, b) => (a[0] === "Other" ? 1 : b[0] === "Other" ? -1 : b[1] - a[1]));
  const switcher = mixes(items, FORMATS)
    ? { label: "Filter by format", all: "All formats", options: FORMATS }
    : mixes(items, SOURCES) ? { label: "Filter by source", all: "All sources", options: SOURCES } : null;
  const active = switcher?.options.find((option) => option.key === segment);

  const shown = items.filter((item) => (topic === "All" || item.category === topic) && (!active || active.test(item)));

  return (
    <>
      <div className="filter-bar">
        <div className="filter-row" role="group" aria-label="Filter by topic">
          <button type="button" aria-pressed={topic === "All"} className="filter-pill" onClick={() => setTopic("All")}>All <span>{items.length}</span></button>
          {topics.map(([name, count]) => (
            <button key={name} type="button" aria-pressed={topic === name} className="filter-pill" onClick={() => setTopic(name)}>{name} <span>{count}</span></button>
          ))}
        </div>
        {switcher && (
          <div className="segmented" role="group" aria-label={switcher.label}>
            <button type="button" aria-pressed={segment === "all"} onClick={() => setSegment("all")}>{switcher.all}</button>
            {switcher.options.map((option) => (
              <button key={option.key} type="button" aria-pressed={segment === option.key} onClick={() => setSegment(option.key)}>{option.label}</button>
            ))}
          </div>
        )}
      </div>
      <p className="filter-status" role="status">Showing {shown.length} of {items.length}</p>
      <div className="media-grid">
        {shown.map((item) => <MediaCard key={item.id} item={item} cta={cta} />)}
      </div>
      {!shown.length && <p className="empty-note">Nothing in this combination yet. Try another topic.</p>}
    </>
  );
}
