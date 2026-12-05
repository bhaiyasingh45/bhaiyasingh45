"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { localArticles } from "../lib/articles";
import styles from "./engagement.module.css";

type Reaction = "helpful" | "clarify";
type State = { counts: Record<Reaction, number>; selection: Reaction | null };

function ArticleFeedback({ slug }: { slug: string }) {
  const [data, setData] = useState<State | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/reactions?article=${encodeURIComponent(slug)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Reactions could not be loaded.");
        setData(body);
      })
      .catch((reason: Error) => { if (!controller.signal.aborted) setError(reason.message); });
    return () => controller.abort();
  }, [slug]);

  async function react(reaction: Reaction) {
    if (saving || !data) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/reactions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article: slug, reaction: data.selection === reaction ? null : reaction }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Your reaction could not be saved.");
      setData(body);
      setNotice(body.selection ? "Thanks, your feedback is saved." : "Your reaction was removed.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Please try again later."); }
    finally { setSaving(false); }
  }

  return (
    <section className={styles.feedback} aria-labelledby="reader-feedback-title">
      <h2 id="reader-feedback-title">Was this useful?</h2>
      <p>Your feedback helps shape what I write next.</p>
      <div className={styles.reactions} aria-label="Article reactions" aria-busy={saving}>
        {([ ["helpful", "Helpful"], ["clarify", "Needs clarification"] ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={data?.selection === value} disabled={!data || saving} onClick={() => react(value)}>
            {label} <span aria-label={`${data?.counts[value] ?? "Unknown"} reactions`}>{data?.counts[value] ?? "…"}</span>
          </button>
        ))}
      </div>
      <p className={styles.note}>No sign-in needed. A first-party cookie remembers your reaction on this browser for up to 180 days. Select it again to remove it.</p>
      <p className={styles.status} role="status">{error || notice || (!data ? "Loading reactions…" : "")}</p>
    </section>
  );
}

export default function ArticleEngagement() {
  const pathname = usePathname();
  const article = localArticles.find((entry) => entry.url === pathname);
  return article ? <ArticleFeedback key={article.url} slug={article.url.split("/").pop()!} /> : null;
}
