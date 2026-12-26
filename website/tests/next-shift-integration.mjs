// Opt-in browser checks for /next-shift against a production build (npm run build first).
// Uses the same isolated tooling variables as test:navigation.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

if (!process.env.TEST_PLAYWRIGHT_MODULE || !process.env.TEST_CHROME_EXECUTABLE) throw new Error("Set TEST_PLAYWRIGHT_MODULE and TEST_CHROME_EXECUTABLE to isolated local test tooling.");
const { chromium } = await import(pathToFileURL(process.env.TEST_PLAYWRIGHT_MODULE).href);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const probe = net.createServer(); probe.listen(0, "127.0.0.1"); await once(probe, "listening");
const { port } = probe.address(); await new Promise((done) => probe.close(done));
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [`${root}/node_modules/next/dist/bin/next`, "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  cwd: root, stdio: "ignore", env: { ...process.env, UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", KV_REST_API_URL: "", KV_REST_API_TOKEN: "" },
});
let browser;

async function open(options, init) {
  const context = await browser.newContext(options);
  if (init) await context.addInitScript(init);
  const errors = [], requests = [];
  await context.route("**/*", (route) => (route.request().url().startsWith(base) || route.request().url().startsWith("blob:") || route.request().url().startsWith("data:") ? route.continue() : (requests.push(route.request().url()), route.abort())));
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => requests.push(request.url()));
  return { context, page, errors, requests };
}
const ready = (page) => page.waitForFunction(() => document.querySelector("#stage")?.dataset.ready === "true", null, { timeout: 60000 });
const split = (page) => page.getByRole("slider").getAttribute("aria-valuenow").then(Number);

try {
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base)).ok) break; } catch { /* starting */ } await new Promise((done) => setTimeout(done, 100)); }
  browser = await chromium.launch({ headless: true, executablePath: process.env.TEST_CHROME_EXECUTABLE, args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--autoplay-policy=document-user-activation-required"] });

  const desktop = async () => {
    const { context, page, errors, requests } = await open({ viewport: { width: 1440, height: 900 } }, () => {
      const Original = window.Audio; window.testAudio = [];
      window.Audio = function (...rest) { const node = new Original(...rest); window.testAudio.push(node); return node; };
    });
    await page.goto(`${base}/next-shift`); await ready(page);
    assert.equal(await page.locator("h1").count(), 1);

    // Keyboard and pointer both move the divider.
    await page.getByRole("slider").focus(); await page.keyboard.press("Home"); assert.equal(await split(page), 0);
    await page.keyboard.press("End"); assert.equal(await split(page), 100);
    await page.keyboard.press("PageDown"); assert.equal(await split(page), 90);
    await page.mouse.move(1296, 300); await page.mouse.down(); await page.mouse.move(432, 300, { steps: 6 }); await page.mouse.up();
    assert.ok(Math.abs((await split(page)) - 30) <= 1, `divider at ${await split(page)}`);

    // Switching faster than scenes build used to throw on every frame.
    const places = page.getByRole("navigation", { name: "Workplaces" });
    const place = places.getByRole("button", { name: /^Workplace:/ });
    for (const name of ["Banking", "Farming", "Retail", "Energy"]) { await place.click(); await places.getByRole("link", { name, exact: true }).click(); await page.waitForTimeout(120); }
    await page.waitForURL(`${base}/next-shift/energy`); await ready(page);
    assert.equal(await page.locator("h1").innerText(), "Energy");

    // One task opens side by side and can be linked to.
    const taskPicker = page.getByRole("button", { name: /^Task:/ });
    await taskPicker.click(); await page.getByRole("button", { name: "Inspect the substation", exact: true }).click();
    assert.equal(await taskPicker.getAttribute("aria-label"), "Task: Inspect the substation");
    assert.equal(await page.locator("#stage").getAttribute("data-mode"), "split");
    assert.equal(new URL(page.url()).hash, "#substation");
    await page.reload(); await ready(page);
    await page.getByRole("button", { name: "Task: Inspect the substation" }).waitFor();

    // The controls leave the scene clear; the words open and close on request; Escape closes a list.
    const covered = () => page.locator("#stage-details").evaluate((node) => { const box = node.parentElement.getBoundingClientRect(); return box.height; });
    assert.ok((await covered()) <= 48, `controls take ${await covered()} px`);
    await page.getByRole("button", { name: "Details", exact: true }).click(); assert.ok(await page.locator("#stage-details").isVisible());
    await page.getByRole("button", { name: "Hide details" }).click(); assert.ok(!(await page.locator("#stage-details").isVisible()));
    await place.click(); assert.ok(await places.getByRole("link", { name: "Retail", exact: true }).isVisible());
    await page.keyboard.press("Escape"); assert.ok(!(await places.getByRole("link", { name: "Retail", exact: true }).isVisible()));
    assert.ok(await place.evaluate((node) => node === document.activeElement), "focus returns to the button");
    await page.getByRole("button", { name: "Full screen" }).click(); await page.waitForFunction(() => document.fullscreenElement?.id === "stage");
    await page.getByRole("button", { name: "Leave full screen" }).click(); await page.waitForFunction(() => !document.fullscreenElement);

    // The index opens a task in another workplace, on the stage.
    await page.goto(`${base}/next-shift`); await ready(page);
    await page.getByRole("link", { name: "Carry totes" }).click();
    await page.waitForURL(/\/next-shift\/warehouse/); await ready(page);
    await page.getByRole("button", { name: "Task: Carry totes" }).waitFor();
    await page.waitForFunction(() => window.scrollY < 80, null, { timeout: 5000 });

    // Links from far down another page must land on the scene, not on the text below it.
    const atTop = async (from) => { await ready(page); await page.waitForTimeout(1200); const y = await page.evaluate(() => scrollY); assert.ok(y <= 1, `${from} landed ${y} px down`); }; // after the smooth scroll
    await page.goto(base); const teaser = page.getByRole("link", { name: "Explore the 3D workplaces" });
    await teaser.scrollIntoViewIfNeeded(); assert.ok(await page.evaluate(() => scrollY > 300));
    await teaser.click(); await page.waitForURL(`${base}/next-shift`); await atTop("the home teaser");
    await page.goto(`${base}/next-shift/banking`); await ready(page);
    await page.getByRole("link", { name: "Next: Retail" }).click(); await page.waitForURL(/\/retail$/); await atTop("the next-industry link");
    await page.getByRole("link", { name: "All nine workplaces" }).click(); await page.waitForURL(`${base}/next-shift`); await atTop("the all-workplaces link");

    // The voice starts by itself after a click on this site; captions, divider and pause follow it.
    await page.goto(`${base}/projects`); await page.locator('.main-nav a[href="/next-shift"]').click(); await page.waitForURL(`${base}/next-shift`);
    const sound = () => page.evaluate(() => { const node = window.testAudio.at(-1); return { paused: node.paused, time: node.currentTime, src: node.src }; });
    await page.waitForFunction(() => window.testAudio.at(-1)?.currentTime > 0.3, null, { timeout: 8000 });
    await ready(page);
    await page.getByRole("link", { name: "Next workplace: Warehouse" }).click(); await page.getByText("In a warehouse, people walk the aisles").waitFor({ timeout: 8000 });
    await place.click(); await places.getByRole("link", { name: "Farming", exact: true }).click(); await ready(page);
    await page.getByText("On a farm, a farmer drives every pass").waitFor({ timeout: 8000 });
    await page.waitForFunction(() => Number(document.querySelector("#stage [role=slider]").getAttribute("aria-valuenow")) >= 68, null, { timeout: 6000 });
    await page.getByRole("button", { name: "Pause" }).click(); assert.ok((await sound()).paused);
    await page.getByRole("button", { name: "Play", exact: true }).click(); await page.waitForFunction(() => !window.testAudio.at(-1).paused);
    await page.getByRole("button", { name: /^Task:/ }).click(); await page.getByRole("button", { name: "Till the soil", exact: true }).last().click();
    await page.getByText("The farmer sits in this seat").waitFor({ timeout: 8000 }); assert.match((await sound()).src, /farming-tractor\.mp3/);
    // A tour waits for the end of the words, then moves on.
    await page.getByRole("button", { name: "Play tour" }).click(); await page.waitForTimeout(1500);
    assert.match((await sound()).src, /farming-tractor/);
    await page.evaluate(() => { const node = window.testAudio.at(-1); node.currentTime = node.duration - 0.3; });
    await page.getByText("A worker walks the rows with a tank").waitFor({ timeout: 8000 });
    await page.getByRole("button", { name: "Turn the voice off" }).click(); assert.ok((await sound()).paused);
    await page.getByRole("link", { name: /^Next workplace/ }).click(); await ready(page); await page.waitForTimeout(400);
    assert.ok((await sound()).paused, "the voice stays off once turned off");

    // Leaving frees the renderer; coming back starts a new one.
    await page.locator('.main-nav a[href="/projects"]').click(); await page.waitForURL(`${base}/projects`);
    assert.equal(await page.locator("#stage").count(), 0);
    await page.goBack(); await ready(page);
    assert.equal(await page.locator("#stage canvas").count(), 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(requests.filter((url) => /^https?:/.test(url) && !url.startsWith(base)), [], "no third-party requests");
    await context.close(); console.log("PASS desktop: divider, fast switching, pickers, details, full screen, deep links, index links, landing on the scene, voice and captions, leave and return, no third-party requests");
  };
  const phone = async () => {
    const { context, page, errors, requests } = await open({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    await page.goto(`${base}/next-shift/construction`);
    const start = page.getByRole("button", { name: /Start the 3D scene/ }); await start.waitFor();
    assert.ok(!requests.some((url) => url.includes("robots.json")), "phones must not download models unasked");
    await page.getByRole("slider").focus(); await page.keyboard.press("PageUp"); assert.equal(await split(page), 60);
    await start.tap(); await ready(page);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    assert.equal(await split(page), 60, "the 3D scene keeps the visitor's divider position");
    // Both lists must open on top of everything near them.
    for (const [button, item] of [[/^Workplace:/, "Energy"], [/^Task:/, "Lay blocks"]]) {
      await page.getByRole("button", { name: button }).tap();
      const onTop = await page.locator("#stage nav a, #stage button").filter({ hasText: item, visible: true }).last().evaluate((node) => { const b = node.getBoundingClientRect(); return node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); });
      assert.ok(onTop, `${item} is covered or off screen`); await page.keyboard.press("Escape");
    }
    assert.deepEqual(errors, []);
    await context.close(); console.log("PASS phone: stills first, 3D on request, no sideways scroll");
  };
  const firstVisit = async () => {
    // Arriving from another site: the browser holds the sound back until the first click.
    const { context, page, errors } = await open({ viewport: { width: 1440, height: 900 } }, () => {
      const Original = window.Audio; window.testAudio = [];
      window.Audio = function (...rest) { const node = new Original(...rest); window.testAudio.push(node); return node; };
    });
    await page.goto(`${base}/next-shift`);
    await page.waitForTimeout(2500); // Playwright's own queries count as a visitor's action, so let the page try first
    await page.getByText("Click or tap anywhere to hear the voice").waitFor({ timeout: 8000 });
    await page.getByText("Look around almost any workplace").waitFor({ timeout: 8000 });
    assert.equal(await page.evaluate(() => window.testAudio[0].paused), true);
    await ready(page); await page.waitForTimeout(1500);
    await page.mouse.click(720, 300);
    await page.waitForFunction(() => { const [node] = window.testAudio; return !node.paused && node.currentTime > 0 && node.currentTime < 3; }, null, { timeout: 5000 });
    assert.equal(await page.getByText("Click or tap anywhere to hear the voice").count(), 0);
    assert.deepEqual(errors, []); await context.close(); console.log("PASS first visit: captions start, first click brings the voice from its beginning");
  };
  const fallbacks = async () => {
    const none = await open({ viewport: { width: 1280, height: 800 } }, () => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return type.startsWith("webgl") ? null : original.call(this, type, ...rest); };
    });
    await none.page.goto(`${base}/next-shift/retail`);
    await none.page.getByText("This browser cannot draw the 3D scene").waitFor({ timeout: 20000 });
    await none.page.getByRole("slider").focus(); await none.page.keyboard.press("PageUp"); assert.equal(await split(none.page), 60);
    await none.context.close(); console.log("PASS no WebGL: message, stills and divider");

    const calm = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    await calm.page.goto(`${base}/next-shift/healthcare`); await ready(calm.page);
    await calm.page.getByRole("button", { name: "Play", exact: true }).waitFor();
    assert.equal(await split(calm.page), 50); await calm.context.close(); console.log("PASS reduced motion: starts paused, divider still");

    const plain = await open({ javaScriptEnabled: false });
    await plain.page.goto(`${base}/next-shift`);
    assert.equal(await plain.page.getByRole("heading", { level: 3 }).filter({ hasText: "Lay blocks" }).count(), 1);
    await plain.context.close(); console.log("PASS no JavaScript: full task index");
  };
  await desktop(); await firstVisit(); await phone(); await fallbacks();
} finally {
  await browser?.close(); server.kill("SIGTERM"); if (server.exitCode === null) await once(server, "exit");
}
