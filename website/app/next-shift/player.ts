import { speaker, type Speaker } from "../lib/next-shift-narration";
import { allowMusic, setMusic } from "./music";
import type { Chapter } from "./program";

// Tells the story of one workplace from its introduction to its last task, like a video (ADR 0031).
// The position is one number across all chapters, so the timeline, the captions and the scene agree.
//
// Browsers refuse sound until the visitor has clicked, tapped or pressed a key on the site, and Chrome
// refuses even a muted start. Until then, and when a recording cannot be loaded, a timer moves the story
// on in silence. One audio element is reused, because Safari gives its permission to the element.

export type PlayerState = {
  chapters: Chapter[];
  index: number;
  /** The caption line being spoken, or -1. */
  line: number;
  paused: boolean;
  ended: boolean;
  /** The browser is waiting for the visitor's first action. */
  blocked: boolean;
  /** This chapter's recording did not load. */
  failed: boolean;
  /** The visitor's choices, kept until they leave the site. */
  sound: boolean;
  music: boolean;
  speed: number;
};
export const speeds = [0.75, 1, 1.25, 1.5, 2];

const first: PlayerState = { chapters: [], index: 0, line: -1, paused: false, ended: false, blocked: false, failed: false, sound: true, music: true, speed: 1 };
let state = first;
let audio: HTMLAudioElement | null = null;
/** Seconds into the chapter. */
let position = 0;
/** Set while the audio element still has to jump to `position`. */
let jump = false;
let held = false, visible = false;
/** The browser has let the voice play at least once, so the music may join. */
let granted = false;
/** A short breath between chapters, while the camera moves on. */
let startAt = 0;
let ticker: ReturnType<typeof setInterval> | null = null, last = 0;

const listeners = new Set<() => void>();
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const getState = () => state;
export const getFirstState = () => first;
const notify = () => listeners.forEach((listener) => listener());
function set(patch: Partial<PlayerState>) {
  if (Object.entries(patch).every(([key, value]) => state[key as keyof PlayerState] === value)) return;
  state = { ...state, ...patch };
  notify();
}

const chapter = (): Chapter | undefined => state.chapters[state.index];
const startOf = (index: number) => state.chapters.slice(0, index).reduce((sum, c) => sum + c.length, 0);
export const duration = () => startOf(state.chapters.length);
/** Seconds from the beginning of the story. */
export const time = () => startOf(state.index) + Math.min(position, chapter()?.length ?? 0);

const running = () => visible && !held && !state.paused && !state.ended && state.chapters.length > 0;
const silent = () => state.blocked || state.failed;

/** Makes the sound match the state. Safe to call at any time. */
function sync() {
  const run = running();
  if (audio) {
    audio.muted = !state.sound;
    audio.defaultPlaybackRate = audio.playbackRate = state.speed;
    if (!run || state.failed) audio.pause();
    else if (audio.paused && !state.blocked && performance.now() >= startAt) attempt();
  }
  setMusic(run && granted && state.sound && state.music);
  if (run && !ticker) { last = performance.now(); ticker = setInterval(tick, 100); }
  if (!run && ticker) { clearInterval(ticker); ticker = null; }
}

function attempt() {
  const node = audio!, source = node.src;
  if (jump && node.readyState > 0) { node.currentTime = position; jump = false; }
  node.play().then(() => { granted = true; set({ blocked: false }); sync(); }, (error: DOMException) => {
    if (error.name === "AbortError" || node.src !== source) return; // a newer choice replaced this one
    set(error.name === "NotAllowedError" ? { blocked: true } : { blocked: false, failed: true });
    sync();
  });
}

function tick() {
  const now = performance.now(), step = Math.min(0.5, (now - last) / 1000), current = chapter();
  last = now;
  if (!current || now < startAt) return;
  if (silent()) {
    position += step * state.speed;
    if (position >= current.length) { next(); return; }
  } else if (audio?.paused) sync(); // the breath between chapters is over
  else if (audio && !jump) position = audio.currentTime;
  findLine();
  notify();
}
function findLine() {
  set({ line: chapter()!.starts.findLastIndex((start) => position >= start - 0.05) });
}

function load(index: number, seconds: number) {
  position = seconds; jump = seconds > 0;
  set({ index, line: -1, ended: false, failed: false });
  const current = chapter();
  if (audio && current) audio.src = current.url;
}

function next() {
  const { index, chapters } = state;
  if (index + 1 < chapters.length) { load(index + 1, 0); startAt = performance.now() + 350; }
  else { position = chapters[index].length; set({ ended: true, line: -1 }); }
  sync(); notify();
}

/** Opens a workplace at its beginning, or at one task. */
export function open(chapters: Chapter[], key: string | null) {
  state = { ...state, chapters };
  load(Math.max(0, key ? chapters.findIndex((c) => c.key === key) : 0), 0);
  startAt = 0;
  sync(); notify();
}

/** The visitor chose a moment on the timeline. A finished story starts again from there. */
export function seek(seconds: number) {
  const total = duration(), wanted = Math.min(Math.max(0, seconds), total);
  if (wanted >= total - 0.05) { load(state.chapters.length - 1, state.chapters.at(-1)?.length ?? 0); jump = false; set({ ended: true }); sync(); notify(); return; }
  let index = 0;
  while (startOf(index + 1) <= wanted) index++;
  const within = wanted - startOf(index);
  startAt = 0;
  if (index !== state.index || state.ended || state.failed) load(index, within);
  else {
    position = within;
    if (audio && audio.readyState > 0) audio.currentTime = within; else jump = true;
  }
  findLine();
  sync(); notify();
}

/** Opens one task and plays from it; null goes back to the introduction. */
export function choose(key: string | null) {
  const index = state.chapters.findIndex((c) => c.key === key);
  if (index < 0) return;
  state = { ...state, paused: false };
  seek(startOf(index));
}

export function togglePlay() {
  if (state.ended) { state = { ...state, paused: false }; seek(0); return; }
  set({ paused: !state.paused });
  sync();
}
export function setSpeed(speed: number) { set({ speed }); sync(); }
export function toggleMusic() { set({ music: !state.music }); sync(); }
export function toggleSound() {
  if (state.blocked) { set({ sound: true }); unlock(true); return; }
  set({ sound: !state.sound });
  sync();
}
/** Waits, for example until the scene of a linked task has loaded. */
export function hold(value: boolean) { if (held !== value) { held = value; sync(); } }

/** Call from a click, tap or key press. Turns the sound on; `again` tells the current chapter from its beginning. */
function unlock(again: boolean) {
  if (!audio || !state.blocked) return;
  if (again) position = 0;
  jump = true; startAt = 0;
  attempt(); // the first play() must happen inside the visitor's action
  if (!running()) audio.pause();
}

/** Connects the player to the page while the stage is on it. */
export function attach(stage: HTMLElement, calm: boolean) {
  const node = (audio ??= new Audio());
  let inView = true;
  state = { ...state, paused: calm };
  const look = () => { visible = inView && !document.hidden; sync(); };
  const onEnded = () => { if (running()) next(); };
  // Headphones or a media key can pause the sound: the story then waits too.
  const onPause = () => { if (node.paused && !node.ended && running() && !silent() && performance.now() >= startAt) { set({ paused: true }); sync(); } };
  const onError = () => { if (node.error && state.chapters.length) { set({ failed: true }); sync(); } };
  const onMetadata = () => { if (jump) { node.currentTime = position; jump = false; } };
  // Any first action brings the sound. An action on the player itself decides the position, so nothing is told again.
  const act = (event: Event) => {
    allowMusic();
    const target = event.target as Element | null;
    if (!target?.closest?.("[data-sound]")) unlock(!target?.closest?.("[data-player]"));
  };
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; look(); });
  observer.observe(stage);
  const heard = { ended: onEnded, pause: onPause, error: onError, loadedmetadata: onMetadata };
  for (const [name, handler] of Object.entries(heard)) node.addEventListener(name, handler);
  document.addEventListener("visibilitychange", look);
  for (const action of ["click", "keydown"]) document.addEventListener(action, act, true);
  look();
  return () => {
    observer.disconnect();
    for (const [name, handler] of Object.entries(heard)) node.removeEventListener(name, handler);
    document.removeEventListener("visibilitychange", look);
    for (const action of ["click", "keydown"]) document.removeEventListener(action, act, true);
    visible = false; sync();
    state = { ...state, chapters: [], index: 0, line: -1, ended: false };
  };
}

export type Line = { text: string; who: Speaker };
export function currentLine({ chapters, index, line }: PlayerState): Line | null {
  const lines = chapters[index]?.lines;
  return lines && line >= 0 ? { text: lines[line], who: speaker(line, lines.length) } : null;
}
