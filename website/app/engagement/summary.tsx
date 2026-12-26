"use client";

import Link from "next/link";
import { useState } from "react";

type Page = { path: string; title: string; like: number; clarify: number };
type Views = {
  total: number;
  visitors: number;
  daily: [string, number][];
  pages: { path: string; title: string | null; count: number }[];
  opens: { id: string; title: string | null; url: string | null; count: number }[];
};
type Summary = { pages: Page[]; views: Views | null };

const exact = (n: number) => n.toLocaleString("en-US");

/** Every page in one list, most viewed first. A page that has left the site keeps its views. */
function PagesTable({ pages, views }: Summary) {
  const counted = new Map(views?.pages.map((page) => [page.path, page.count]));
  const known = new Set(pages.map((page) => page.path));
  const rows = [
    ...pages.map((page) => ({ ...page, views: counted.get(page.path) ?? 0 })),
    ...(views?.pages ?? []).filter((page) => !known.has(page.path)).map((page) => ({ path: page.path, title: page.title ?? page.path, like: 0, clarify: 0, views: page.count })),
  ].sort((a, b) => b.views - a.views || b.like - a.like);
  return (
    <div className="feedback-table-wrap" role="region" aria-label="Views and likes by page" tabIndex={0}>
      <table className="feedback-table"><caption>Views and likes by page</caption>
        <thead><tr><th scope="col">Page</th><th scope="col">Views</th><th scope="col">Likes</th><th scope="col">Needs clarification</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.path}>
              <th scope="row"><Link href={row.path}>{row.title}</Link></th>
              <td>{views ? exact(row.views) : "–"}</td>
              <td>{exact(row.like)}</td>
              <td>{row.path.startsWith("/writing/") ? exact(row.clarify) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ViewsPanel({ views }: { views: Views }) {
  const opens = views.opens.reduce((sum, open) => sum + open.count, 0);
  const recent = views.daily.reduce((sum, [, count]) => sum + count, 0);
  const peak = Math.max(1, ...views.daily.map(([, count]) => count));
  const first = views.daily[0]?.[0];
  const last = views.daily[views.daily.length - 1]?.[0];
  return <>
    <div className="owner-stats">
      <div className="panel"><strong>{exact(views.total)}</strong><span>Page views</span></div>
      <div className="panel"><strong>{exact(views.visitors)}</strong><span>Visitors (approx.)</span></div>
      <div className="panel"><strong>{exact(recent)}</strong><span>Views, last {views.daily.length} days</span></div>
      <div className="panel"><strong>{exact(opens)}</strong><span>Medium opens</span></div>
    </div>
    <figure className="daily-figure">
      <div className="daily-bars" role="img" aria-label={`Daily page views from ${first} to ${last}: ${recent} in total, peak ${peak} in a day.`}>
        {views.daily.map(([day, count]) => (
          <span key={day} style={{ height: `${Math.max(2, (count / peak) * 100)}%` }} title={`${day}: ${count} views`} />
        ))}
      </div>
      <figcaption className="daily-caption">Daily page views, {first} to {last} (UTC days). Hover a bar for its count.</figcaption>
    </figure>
    <div className="feedback-table-wrap" role="region" aria-label="Medium posts opened from this site" tabIndex={0}>
      <table className="feedback-table"><caption>Medium posts opened from this site</caption>
        <thead><tr><th scope="col">Post</th><th scope="col">Opens</th></tr></thead>
        <tbody>
          {views.opens.length
            ? views.opens.map((open) => (
              <tr key={open.id}>
                <th scope="row">{open.url ? <a href={open.url} target="_blank" rel="noreferrer">{open.title}</a> : open.id}</th>
                <td>{exact(open.count)}</td>
              </tr>
            ))
            : <tr><td colSpan={2}>No Medium posts opened yet.</td></tr>}
        </tbody>
      </table>
    </div>
  </>;
}

export default function EngagementSummary() {
  const [data, setData] = useState<Summary | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function load(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const token = new FormData(form).get("token");
    form.reset();
    setPending(true);
    setError("");
    setData(null);
    try {
      const response = await fetch("/api/engagement", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "The dashboard could not be loaded.");
      setData({ pages: body.pages, views: body.views ?? null });
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The dashboard could not be loaded."); }
    finally { setPending(false); }
  }
  return <>
    <form className="contact-form owner-access" onSubmit={load}>
      <label>Owner access token<input type="password" name="token" required minLength={32} autoComplete="off" disabled={pending} /></label>
      <button className="button button-primary" disabled={pending}>{pending ? "Loading…" : "View dashboard"}</button>
      <p className="contact-privacy">The token is cleared after each request and is not saved in browser storage.</p>
      {error && <p className="form-err" role="alert">{error}</p>}
    </form>
    {data && <>
      {data.views
        ? <ViewsPanel views={data.views} />
        : <p className="form-err owner-note" role="status">View counts are unavailable: view storage is not configured or could not be reached.</p>}
      <PagesTable {...data} />
    </>}
  </>;
}
