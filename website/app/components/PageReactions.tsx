"use client";

import { usePathname } from "next/navigation";
import LikeButton from "./LikeButton";
import { react, useLikes } from "./likes-store";
import ViewCount from "./ViewCount";

const messages = {
  "": "",
  saved: "Thank you, your choice is saved.",
  removed: "Your choice was removed.",
  failed: "That was not saved. Check your connection, then try again.",
} as const;

function Reactions({ path }: { path: string }) {
  const { status, counts, selection, message } = useLikes(path);
  const article = path.startsWith("/writing/");
  const available = status !== "unavailable";
  return (
    <aside className="page-reactions" aria-label="Views and likes for this page">
      <div>
        <p className="page-reactions-title">{available ? `Did you like this ${article ? "article" : "page"}?` : "Views of this page"}</p>
        {available && <p className="page-reactions-note" role="status">{messages[message] || "No sign-in needed. If you choose, one cookie remembers it on this browser for up to 180 days."}</p>}
      </div>
      <div className="page-reactions-actions">
        <ViewCount path={path} />
        <LikeButton path={path} />
        {article && available && (
          <button type="button" className="clarify-button" aria-pressed={selection === "clarify"} disabled={status === "loading"} onClick={() => react(path, "clarify")}>
            Needs clarification{counts.clarify > 0 && <strong>{counts.clarify}</strong>}
          </button>
        )}
      </div>
    </aside>
  );
}

/** The current page's own views and Like button, above the footer of every counted page. */
export default function PageReactions({ paths }: { paths: string[] }) {
  const path = usePathname();
  return paths.includes(path) ? <Reactions key={path} path={path} /> : null;
}
