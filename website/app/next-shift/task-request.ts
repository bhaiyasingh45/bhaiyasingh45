// Lets a link lower on the page (or on another /next-shift page) ask the stage for one task.
const EVENT = "next-shift-task";
export type TaskRequest = { slug: string; key: string };
let pending: TaskRequest | null = null;

export function requestTask(request: TaskRequest) {
  pending = request;
  window.dispatchEvent(new Event(EVENT));
}
export function takeRequest(slug: string): string | null {
  if (pending?.slug === slug) { const { key } = pending; pending = null; return key; }
  return null;
}
export function onTaskRequest(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
