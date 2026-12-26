"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { narration, speaker, type Speaker } from "../lib/next-shift-narration";
import cues from "../lib/next-shift-voice.json";

/** hash: the words. version: the sound file, so that a new recording is not hidden by an old cached one. */
type Cue = { hash: string; version?: string; speaker?: string; starts: number[]; length: number };
const all = cues as Record<string, Cue>;
const find = (place: string, key: string) => ({ name: `${place}-${key}`, lines: narration[place]?.[key] ?? [], cue: all[`${place}-${key}`] });
export type Line = { text: string; who: Speaker };

/**
 * Plays the narration of one clip and reports the line being spoken. Browsers refuse sound until the
 * visitor has clicked, tapped or pressed a key on the site, Chrome even refuses a muted start. Until
 * then a timer moves the captions and the divider, and the first such action starts the clip aloud.
 * One audio element is reused, because Safari gives its permission to the element.
 */
export function useVoice({ place, clip, on, waiting, paused, onFail }: { place: string; clip: string; on: boolean; waiting: boolean; paused: boolean; onFail: () => void }) {
  const { name, cue, lines } = find(place, clip);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mayPlay = useRef(true);
  const fail = useRef(onFail);
  const [blocked, setBlocked] = useState(false);
  const [heard, setHeard] = useState({ name: "", index: -1, done: false });
  const active = on && !waiting && !!cue;
  const url = cue ? `/next-shift/voice/${name}.mp3?v=${cue.version ?? cue.hash}` : "";

  useEffect(() => { fail.current = onFail; });

  const play = useCallback(() => {
    audio.current?.play().then(() => setBlocked(false), (error: DOMException) => {
      if (error.name === "NotAllowedError") setBlocked(true);
      else if (error.name !== "AbortError") fail.current();
    });
  }, []);

  /** Call from a click, tap or key press: turns the sound on and tells the clip from its beginning. */
  const unlock = useCallback(() => {
    const node = (audio.current ??= new Audio());
    if (!node.src) node.src = url;
    node.currentTime = 0;
    play();
    if (waiting || !mayPlay.current) node.pause();
  }, [url, play, waiting]);

  useEffect(() => {
    if (!active) return;
    const node = (audio.current ??= new Audio());
    const follow = () => {
      const index = cue.starts.findLastIndex((start) => node.currentTime >= start - 0.05);
      setHeard((old) => (old.name === name && old.index === index && !old.done ? old : { name, index, done: false }));
    };
    const finish = () => setHeard({ name, index: -1, done: true });
    node.src = url;
    node.addEventListener("timeupdate", follow); node.addEventListener("ended", finish);
    play();
    return () => { node.removeEventListener("timeupdate", follow); node.removeEventListener("ended", finish); node.pause(); setHeard({ name: "", index: -1, done: false }); };
  }, [active, name, url, cue, play]);

  // Pause with the scene, and when the visitor switches tab or scrolls the scene out of view.
  useEffect(() => {
    if (!active) return;
    let inView = true;
    const update = () => {
      const node = audio.current;
      mayPlay.current = !paused && !document.hidden && inView;
      if (!node || node.ended) return;
      if (!mayPlay.current) node.pause(); else if (node.paused) play();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    const stage = document.getElementById("stage");
    if (stage) observer.observe(stage);
    document.addEventListener("visibilitychange", update); update();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [active, paused, name, play]);

  useEffect(() => {
    if (!active || !blocked) return;
    let time = 0, last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      if (mayPlay.current) time += (now - last) / 1000;
      last = now;
      const done = time >= cue.length, index = done ? -1 : cue.starts.findLastIndex((start) => time >= start);
      setHeard((old) => (old.name === name && old.index === index && old.done === done ? old : { name, index, done }));
      if (done) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [active, blocked, name, cue]);

  // The first action anywhere on the page brings the sound. The sound button answers for itself.
  useEffect(() => {
    if (!on || !blocked) return;
    const act = (event: Event) => { if (!(event.target as Element | null)?.closest?.("[data-sound]")) unlock(); };
    const actions = ["click", "keydown"];
    for (const action of actions) document.addEventListener(action, act, true);
    return () => { for (const action of actions) document.removeEventListener(action, act, true); };
  }, [on, blocked, unlock]);

  const current = active && heard.name === name;
  const line: Line | null = current && heard.index >= 0 ? { text: lines[heard.index], who: speaker(heard.index, lines.length) } : null;
  return { line, done: current && heard.done, blocked: on && blocked, unlock };
}
