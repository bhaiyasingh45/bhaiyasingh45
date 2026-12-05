"use client";

import Link from "next/link";
import { useState } from "react";

type Article = { title: string; url: string; helpful: number; clarify: number };

export default function EngagementSummary() {
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function load(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const token = new FormData(form).get("token");
    form.reset();
    setPending(true);
    setError("");
    setArticles(null);
    try {
      const response = await fetch("/api/engagement", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Feedback could not be loaded.");
      setArticles(body.articles);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Feedback could not be loaded."); }
    finally { setPending(false); }
  }
  return <>
    <form className="contact-form owner-access" onSubmit={load}>
      <label>Owner access token<input type="password" name="token" required minLength={32} autoComplete="off" disabled={pending} /></label>
      <button className="button button-primary" disabled={pending}>{pending ? "Loading…" : "View feedback"}</button>
      <p className="contact-privacy">The token is cleared after each request and is not saved in browser storage.</p>
      {error && <p className="form-err" role="alert">{error}</p>}
    </form>
    {articles && <div className="feedback-table-wrap" role="region" aria-label="Article feedback" tabIndex={0}>
      <table className="feedback-table"><caption>Saved article reactions</caption>
        <thead><tr><th scope="col">Article</th><th scope="col">Helpful</th><th scope="col">Needs clarification</th></tr></thead>
        <tbody>{articles.map((article) => <tr key={article.url}><th scope="row"><Link href={article.url}>{article.title}</Link></th><td>{article.helpful}</td><td>{article.clarify}</td></tr>)}</tbody>
      </table>
    </div>}
  </>;
}
