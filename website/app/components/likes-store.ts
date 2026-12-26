"use client";

import { useEffect, useSyncExternalStore } from "react";

// Likes for one page, shared by every Like button on it (ADR 0030). A page whose likes cannot be
// read shows no button; a click that cannot be saved is taken back and says so.
export type Reaction = "like" | "clarify";
type Saved = { counts: Record<Reaction, number>; selection: Reaction | null };
export type PageLikes = Saved & { status: "loading" | "ready" | "unavailable"; saving: boolean; message: "" | "saved" | "removed" | "failed" };

const initial: PageLikes = { status: "loading", counts: { like: 0, clarify: 0 }, selection: null, saving: false, message: "" };
const pages = new Map<string, PageLikes>();
const requested = new Set<string>();
const listeners = new Set<() => void>();
const get = (path: string) => pages.get(path) ?? initial;

function update(path: string, patch: Partial<PageLikes>) {
  pages.set(path, { ...get(path), ...patch });
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

async function load(path: string) {
  requested.add(path);
  try {
    const response = await fetch(`/api/reactions?path=${encodeURIComponent(path)}`, { cache: "no-store" });
    if (!response.ok) throw new Error();
    update(path, { ...(await response.json() as Saved), status: "ready" });
  } catch {
    requested.delete(path); // the next visit to this page asks again
    update(path, { status: "unavailable" });
  }
}

/** Choosing the current reaction again removes it. */
export async function react(path: string, reaction: Reaction) {
  const before = get(path);
  if (before.status !== "ready" || before.saving) return;
  const selection = before.selection === reaction ? null : reaction;
  const counts = { ...before.counts };
  if (before.selection) counts[before.selection] = Math.max(0, counts[before.selection] - 1);
  if (selection) counts[selection] += 1;
  update(path, { counts, selection, saving: true, message: "" });
  try {
    const response = await fetch("/api/reactions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path, reaction: selection }),
    });
    if (!response.ok) throw new Error();
    update(path, { ...(await response.json() as Saved), saving: false, message: selection ? "saved" : "removed" });
  } catch {
    update(path, { counts: before.counts, selection: before.selection, saving: false, message: "failed" });
  }
}

export function useLikes(path: string) {
  useEffect(() => { if (!requested.has(path)) load(path); }, [path]);
  return useSyncExternalStore(subscribe, () => get(path), () => initial);
}
