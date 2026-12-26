import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";
import { harness } from "./harness.mjs";

const root = new URL("..", import.meta.url);
const { industries, allTasks, sceneId, posterPath, tasksByReadiness } = harness().load("lib/next-shift.ts");
const engine = (await Promise.all(["counter", "indoor", "outdoor"].map((f) => readFile(new URL(`app/next-shift/engine/scenes-${f}.js`, root), "utf8")))).join("\n");

test("every industry has a scene, its people and both stills", async () => {
  assert.equal(industries.length, 9);
  for (const { slug } of industries) {
    const id = sceneId(slug);
    assert.match(engine, new RegExp(`export function ${id}\\(`), `${id} scene`);
    assert.match(engine, new RegExp(`${id}\\.cast = `), `${id} cast`);
    for (const side of ["day", "next", "both"]) await access(new URL(`public${posterPath(slug, side)}`, root));
  }
});

test("every task has a camera spot in its scene", () => {
  for (const { slug, tasks } of industries) {
    const scene = engine.split(`export function ${sceneId(slug)}(`)[1].split("\nexport function ")[0];
    const spots = scene.split("spots: {").at(-1);
    for (const { key } of tasks) assert.match(spots, new RegExp(`\\b${key}: \\[`), `${slug}/${key}`);
  }
});

test("claims carry sources unless they are labelled as our projection", () => {
  for (const task of allTasks) {
    if (task.readiness !== "projection") assert.ok(task.sources.length > 0, `${task.industry.slug}/${task.key} needs a source`);
    for (const source of task.sources) assert.ok(source.href.startsWith("https://"), source.href);
  }
  assert.equal(["daily", "early", "projection"].flatMap(tasksByReadiness).length, allTasks.length);
});

test("every character used by a scene ships with its licence file", async () => {
  const files = new Set(await readdir(new URL("public/next-shift/people/", root)));
  for (const [, name] of engine.matchAll(/'((?:Business|Construction|Female|Male|Gardener|Medical|Security|Wood)_[A-Za-z_]+\d\d)'/g)) assert.ok(files.has(`${name}.json`), name);
  const licences = await readFile(new URL("public/next-shift/licenses.txt", root), "utf8");
  for (const owner of ["Microsoft", "Unitree Robotics", "ROS Industrial Consortium", "Clearpath Robotics"]) assert.ok(licences.includes(owner), owner);
});

test("every workplace and task has a recording that matches its words", async () => {
  const { narration } = harness().load("lib/next-shift-narration.ts");
  const cues = JSON.parse(await readFile(new URL("app/lib/next-shift-voice.json", root), "utf8"));
  assert.deepEqual(Object.keys(narration).sort(), ["hub", ...industries.map((i) => i.slug)].sort());
  for (const { slug, tasks } of industries) assert.deepEqual(Object.keys(narration[slug]).sort(), ["intro", ...tasks.map((t) => t.key)].sort(), slug);
  const names = [];
  for (const [place, clips] of Object.entries(narration)) for (const [key, lines] of Object.entries(clips)) {
    const name = `${place}-${key}`, cue = cues[name]; names.push(name);
    assert.equal(cue?.hash, createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 10), `record ${name} again: scripts/voiceover/README.md`);
    assert.equal(cue.starts.length, lines.length, name);
    assert.ok([...cue.starts, cue.length].every((time, i, list) => i === 0 || time > list[i - 1]), `${name} timings`);
    await access(new URL(`public/next-shift/voice/${name}.mp3`, root));
  }
  assert.deepEqual(Object.keys(cues).sort(), names.sort());
});

test("the voice names every projection as our own picture", () => {
  const { narration } = harness().load("lib/next-shift-narration.ts");
  for (const task of tasksByReadiness("projection")) assert.match(narration[task.industry.slug][task.key].join(" "), /our (own )?picture of the future/, task.key);
});

test("each workplace tells its introduction and then every task, and the music loop is complete", async () => {
  const { programFor } = harness().load("next-shift/program.ts");
  for (const { slug, tasks } of industries) {
    const story = programFor(slug, false);
    assert.deepEqual(story.map((c) => c.key), [null, ...tasks.map((t) => t.key)]);
    for (const c of story) {
      assert.equal(c.starts.length, c.lines.length, c.name);
      assert.ok(c.starts.every((start, i) => start < (c.starts[i + 1] ?? c.length)), c.name);
    }
  }
  assert.equal(programFor("manufacturing", true)[0].name, "hub-intro");
  assert.equal(programFor("manufacturing", true).length, 5);
  assert.ok((await stat(new URL("public/next-shift/music.mp3", root))).size > 300_000);
});
