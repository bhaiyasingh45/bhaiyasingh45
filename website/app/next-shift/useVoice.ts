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
 * Plays the narration of one clip and reports the line being spoken. One audio element is reused
 * for the whole visit: Safari lets later clips play only on an element that a tap has started.
 */
export function useVoice({ place, clip, on, waiting, paused, onFail }: { place: string; clip: string; on: boolean; waiting: boolean; paused: boolean; onFail: () => void }) {
  const { name, cue, lines } = find(place, clip);
  const audio = useRef<HTMLAudioElement | null>(null);
  const fail = useRef(onFail);
  const [heard, setHeard] = useState({ name: "", index: -1, done: false });
  const active = on && !waiting && !!cue;
  const url = cue ? `/next-shift/voice/${name}.mp3?v=${cue.version ?? cue.hash}` : "";

  useEffect(() => { fail.current = onFail; });

  const play = useCallback(() => {
    audio.current?.play().catch((error: DOMException) => { if (error.name !== "AbortError") fail.current(); });
  }, []);
  /** Call from the click itself, so that the browser allows sound. */
  const unlock = useCallback(() => {
    audio.current ??= new Audio();
    const node = audio.current;
    node.src = url;
    // While the scene loads this only wins permission; the narration starts with the scene.
    node.muted = waiting;
    play();
  }, [url, play, waiting]);

  useEffect(() => {
    if (!active) return;
    const node = (audio.current ??= new Audio());
    const follow = () => {
      const index = cue.starts.findLastIndex((start) => node.currentTime >= start - 0.05);
      setHeard((old) => (old.name === name && old.index === index && !old.done ? old : { name, index, done: false }));
    };
    const finish = () => setHeard({ name, index: -1, done: true });
    node.src = url; node.muted = false;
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
      if (!node || node.ended) return;
      if (paused || document.hidden || !inView) node.pause(); else if (node.paused) play();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    const stage = document.getElementById("stage");
    if (stage) observer.observe(stage);
    document.addEventListener("visibilitychange", update); update();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [active, paused, name, play]);

  const current = active && heard.name === name;
  const line: Line | null = current && heard.index >= 0 ? { text: lines[heard.index], who: speaker(heard.index, lines.length) } : null;
  return { line, done: current && heard.done, unlock };
}
