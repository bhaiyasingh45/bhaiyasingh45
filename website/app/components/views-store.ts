"use client";

import { useEffect, useSyncExternalStore } from "react";

// One shared client store for anonymous view counters (ADR 0021). Page views are recorded by
// ViewTracker; card counters request batched reads. Failures hide counters instead of guessing.
export type ViewState = {
  status: "loading" | "ready" | "unavailable";
  pages: Record<string, number>;
  opens: Record<string, number>;
  total: number | null;
  visitors: number | null;
};

const initial: ViewState = { status: "loading", pages: {}, opens: {}, total: null, visitors: null };
let state = initial;
const listeners = new Set<() => void>();

/**
 * Counters only grow, so merges keep the larger value. A cached read (CDN for up to 30 s, or the
 * browser cache in local development) can finish after a fresh POST and must not lower a count.
 */
const higher = (a: number | null | undefined, b: number) => Math.max(a ?? 0, b);
const mergeMax = (current: Record<string, number>, incoming: Record<string, number>) => {
  const merged = { ...current };
  for (const [key, value] of Object.entries(incoming)) merged[key] = higher(merged[key], value);
  return merged;
};

function update(patch: Partial<ViewState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useViewState() {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}

const pending = { paths: new Set<string>(), opens: new Set<string>() };
const requested = new Set<string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

async function flush() {
  flushTimer = null;
  const paths = [...pending.paths];
  const opens = [...pending.opens];
  pending.paths.clear();
  pending.opens.clear();
  const query = new URLSearchParams();
  if (paths.length) query.set("paths", paths.join(","));
  if (opens.length) query.set("opens", opens.join(","));
  try {
    const response = await fetch(`/api/views?${query}`);
    if (!response.ok) throw new Error();
    const body = await response.json() as { pages: Record<string, number>; opens: Record<string, number>; total: number; visitors: number };
    update({
      status: "ready",
      pages: mergeMax(state.pages, body.pages),
      opens: mergeMax(state.opens, body.opens),
      total: higher(state.total, body.total),
      visitors: higher(state.visitors, body.visitors),
    });
  } catch {
    if (state.status !== "ready") update({ status: "unavailable" });
  }
}

/** Ask for counts; repeated requests for the same keys are ignored. */
export function requestCounts(paths: string[] = [], opens: string[] = []) {
  for (const path of paths) if (!requested.has(`p:${path}`)) { requested.add(`p:${path}`); pending.paths.add(path); }
  for (const id of opens) if (!requested.has(`o:${id}`)) { requested.add(`o:${id}`); pending.opens.add(id); }
  if ((pending.paths.size || pending.opens.size) && !flushTimer) flushTimer = setTimeout(flush, 30);
}

/** Request site totals even when the page shows no per-item counters. */
export function requestTotals() {
  if (!requested.has("totals")) { requested.add("totals"); flushTimer ??= setTimeout(flush, 30); }
}

async function post(body: object) {
  const response = await fetch("/api/views", {
    method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error();
  return response.json();
}

export async function recordView(path: string) {
  try {
    const body = await post({ path }) as { count: number; total: number; visitors: number };
    requested.add(`p:${path}`);
    update({ status: "ready", pages: mergeMax(state.pages, { [path]: body.count }), total: higher(state.total, body.total), visitors: higher(state.visitors, body.visitors) });
  } catch {
    requestTotals();
  }
}

export async function recordOpen(id: string) {
  try {
    const body = await post({ open: id }) as { count: number };
    update({ opens: mergeMax(state.opens, { [id]: body.count }) });
  } catch { /* counting is best effort and never blocks navigation */ }
}

/** Subscribe a component to counts for the given keys. */
export function useCounts(paths: string[] = [], opens: string[] = []) {
  const key = `${paths.join(",")}|${opens.join(",")}`;
  useEffect(() => {
    const [p, o] = key.split("|").map((part) => part.split(",").filter(Boolean));
    requestCounts(p, o);
  }, [key]);
  return useViewState();
}
