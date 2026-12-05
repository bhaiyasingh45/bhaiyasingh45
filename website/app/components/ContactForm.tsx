"use client";

import { useId, useState } from "react";
import { links } from "../lib/site";

export default function ContactForm({ article, chooseKind = false }: { article?: string; chooseKind?: boolean }) {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [wantsReply, setWantsReply] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...(article ? { article } : {}) }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Your message could not be sent. Please try again.");
      setWantsReply(Boolean(data.email));
      form.reset();
      setStatus("sent");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your message could not be sent. Please try again.");
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} aria-label={article ? "Private article question" : "Private message"} aria-busy={status === "sending"}>
      {chooseKind ? <label>What’s on your mind?
        <select name="kind" defaultValue="question" disabled={status === "sending"}>
          <option value="question">A question</option>
          <option value="collaboration">A collaboration</option>
          <option value="project">A project enquiry</option>
        </select>
      </label> : <input type="hidden" name="kind" value="question" />}
      <label>Name (optional)<input name="name" maxLength={100} autoComplete="name" disabled={status === "sending"} /></label>
      <label>Email (optional, for a reply)<input name="email" type="email" maxLength={200} autoComplete="email" aria-describedby={`${id}-privacy`} disabled={status === "sending"} /></label>
      <label>{article && !chooseKind ? "Your question" : "Message"}<textarea name="message" required minLength={10} maxLength={5000} rows={4} disabled={status === "sending"} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp-field" />
      <p className="contact-privacy" id={`${id}-privacy`}>Messages go privately to my email inbox. Your email is used to reply, and isn’t added to a mailing list. Without an email, I can read your message but can’t reply.</p>
      <button className="button button-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : article && !chooseKind ? "Send question" : "Send message"}
      </button>
      {status === "sent" && <p className="form-ok" role="status">{wantsReply ? "Thanks! Your message was sent. I’ll reply by email when I can." : "Thanks! Your message was sent. No reply email was provided."}</p>}
      {status === "error" && <p className="form-err" role="alert">{error} <a href={links.linkedin} target="_blank" rel="noreferrer">Message me on LinkedIn</a>.</p>}
    </form>
  );
}
