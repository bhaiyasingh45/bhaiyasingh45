import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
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
