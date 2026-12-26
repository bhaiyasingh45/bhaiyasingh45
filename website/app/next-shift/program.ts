import { findIndustry } from "../lib/next-shift";
import { narration } from "../lib/next-shift-narration";
import cues from "../lib/next-shift-voice.json";

/** hash: the words. version: the sound file, so that a new recording is not hidden by an old cached one. */
type Cue = { hash: string; version?: string; speaker?: string; starts: number[]; length: number };
/** key is the task on the stage; null shows the whole workplace. starts and length are in seconds. */
export type Chapter = { name: string; key: string | null; title: string; lines: string[]; starts: number[]; length: number; url: string };

function chapter(place: string, key: string | null, title: string): Chapter {
  const name = `${place}-${key ?? "intro"}`, cue = (cues as Record<string, Cue>)[name];
  return { name, key, title, lines: narration[place][key ?? "intro"], starts: cue.starts, length: cue.length, url: `/next-shift/voice/${name}.mp3?v=${cue.version ?? cue.hash}` };
}

/** Everything the voice tells about one workplace, in order. The main page welcomes first, then opens the first workplace. */
export function programFor(slug: string, onHub: boolean): Chapter[] {
  const { name, tasks } = findIndustry(slug)!;
  return [
    ...(onHub ? [chapter("hub", null, "Welcome")] : []),
    chapter(slug, null, `${name}: introduction`),
    ...tasks.map((task) => chapter(slug, task.key, task.title)),
  ];
}
