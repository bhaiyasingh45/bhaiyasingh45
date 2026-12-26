"use client";

import { compactNumber } from "../lib/format";
import { HeartIcon } from "./Icons";
import { react, useLikes } from "./likes-store";

/** A heart with the page's like count. Hidden when likes cannot be read. */
export default function LikeButton({ path, className = "like-button" }: { path: string; className?: string }) {
  const { status, counts, selection, message } = useLikes(path);
  if (status === "unavailable") return null;
  const liked = selection === "like";
  return (
    <button type="button" className={className} data-like="" aria-pressed={liked} disabled={status === "loading"} title={liked ? "Remove your like" : "Like this page"} onClick={() => react(path, "like")}>
      <HeartIcon size={17} />
      {message === "failed" ? "Try again" : <>{liked ? "Liked" : "Like"}{counts.like > 0 && <strong>{compactNumber(counts.like)}</strong>}</>}
    </button>
  );
}
