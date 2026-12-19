"use client";

import { compactNumber } from "../lib/format";
import { EyeIcon, UsersIcon } from "./Icons";
import { requestTotals, useCounts, useViewState } from "./views-store";
import { useEffect } from "react";

type Props = { path?: string; open?: string; noun?: string; className?: string };

/** "1 view", "2 views": every counter noun here takes a plain -s plural. */
const plural = (value: number, noun: string) => (value === 1 ? noun : `${noun}s`);

/**
 * Eye-icon counter for one page (path) or one outbound Medium post (open id). A zero hides the
 * counter: a row of "0 opens" on cards says nothing useful, and the owner dashboard keeps every total.
 */
export default function ViewCount({ path, open, noun = "view", className = "view-count" }: Props) {
  const state = useCounts(path ? [path] : [], open ? [open] : []);
  if (state.status === "unavailable") return null;
  const value = path ? state.pages[path] : open ? state.opens[open] : undefined;
  if (value === 0) return null;
  const title = open ? "Times this post was opened from this site" : "Anonymous page views";
  return (
    <span className={className} title={title}>
      <EyeIcon size={15} />
      {value === undefined ? <span className="count-pending" aria-label="Loading views">···</span> : <><strong>{compactNumber(value)}</strong> {plural(value, noun)}</>}
    </span>
  );
}

/** Site-wide totals: page views and approximate unique visitors. */
export function SiteStats({ variant = "inline" }: { variant?: "inline" | "hero" }) {
  const state = useViewState();
  useEffect(() => { requestTotals(); }, []);
  if (state.status === "unavailable") return null;
  const total = state.total;
  const visitors = state.visitors;
  return (
    <div className={`site-stats site-stats-${variant}`} aria-live="polite">
      <span title="Anonymous page views across the site"><EyeIcon size={15} /> <strong>{total === null ? "···" : compactNumber(total)}</strong> {plural(total ?? 0, "view")}</span>
      <span title="Approximate unique visitors"><UsersIcon size={15} /> <strong>{visitors === null ? "···" : compactNumber(visitors)}</strong> {plural(visitors ?? 0, "visitor")}</span>
    </div>
  );
}
