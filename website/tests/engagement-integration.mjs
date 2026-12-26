import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';

// Opt-in integration check: requires a disposable empty Redis on loopback.
// Never read runtime configuration files or use a real mail provider.
// An HTTP bridge forwards the app's real REST commands and Lua to real Redis.
const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const redisPort = Number(process.env.TEST_REDIS_PORT || 16379);
const restToken = 'integration-only-not-a-secret';
const ownerToken = 'integration-only-owner-token-not-a-secret';
const pending = Symbol('pending');

function parse(buffer, offset = 0) {
  const end = buffer.indexOf('\r\n', offset);
  if (end < 0) return pending;
  const type = String.fromCharCode(buffer[offset]);
  const line = buffer.toString('utf8', offset + 1, end);
  let next = end + 2;
  if (type === '+') return { value: line, next };
  if (type === '-') throw new Error(`Local Redis error: ${line}`);
  if (type === ':') return { value: Number(line), next };
  const count = Number(line);
  if (count === -1) return { value: null, next };
  if (type === '$') {
    if (buffer.length < next + count + 2) return pending;
    return { value: buffer.toString('utf8', next, next + count), next: next + count + 2 };
  }
  if (type === '*') {
    const value = [];
    for (let i = 0; i < count; i++) {
      const item = parse(buffer, next);
      if (item === pending) return pending;
      value.push(item.value);
      next = item.next;
    }
    return { value, next };
  }
  throw new Error('Unexpected local Redis protocol response');
}

function command(parts) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: redisPort });
    let buffer = Buffer.alloc(0);
    socket.setTimeout(5000, () => socket.destroy(new Error('Local Redis timed out')));
    socket.on('error', reject);
    socket.on('connect', () => socket.write(`*${parts.length}\r\n${parts.map((part) => {
      const value = String(part);
      return `$${Buffer.byteLength(value)}\r\n${value}\r\n`;
    }).join('')}`));
    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      try {
        const result = parse(buffer);
        if (result !== pending) { socket.end(); resolve(result.value); }
      } catch (error) { socket.destroy(); reject(error); }
    });
  });
}

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
}

assert.equal(await command(['DBSIZE']), 0, 'Use a new disposable empty Redis instance; this test never deletes existing data.');
const bridge = http.createServer(async (request, response) => {
  response.setHeader('Content-Type', 'application/json');
  if (request.headers.authorization !== `Bearer ${restToken}`) {
    response.writeHead(401).end(JSON.stringify({ error: 'Test bridge access denied' }));
    return;
  }
  try {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const parts = JSON.parse(Buffer.concat(chunks).toString());
    assert.ok(['EVAL', 'HMGET', 'GET', 'HGETALL', 'PFCOUNT'].includes(parts[0]));
    response.end(JSON.stringify({ result: await command(parts) }));
  } catch { response.writeHead(500).end(JSON.stringify({ error: 'Local test bridge failed' })); }
});
const bridgePort = await listen(bridge);
const portProbe = net.createServer();
const appPort = await listen(portProbe);
await new Promise((resolve) => portProbe.close(resolve));
const base = `http://127.0.0.1:${appPort}`;
const child = spawn(process.execPath, [path.join(website, 'node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(appPort)], {
  cwd: website, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, NODE_ENV: 'production', UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${bridgePort}`, UPSTASH_REDIS_REST_TOKEN: restToken,
    ENGAGEMENT_ADMIN_TOKEN: ownerToken, RESEND_API_KEY: '', CONTACT_TO_EMAIL: '', CONTACT_FROM_EMAIL: '', NEXT_TELEMETRY_DISABLED: '1' },
});
// Drain output without printing any app runtime configuration.
child.stdout.resume();
child.stderr.resume();
const slug = 'mcp-vs-tool-calling';
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error('Local Next server exited before tests');
    try { ready = (await fetch(`${base}/api/reactions?path=/not-a-page`)).status === 404; } catch { /* still starting */ }
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Local Next server did not start');
  const read = async (cookie, page = `/writing/${slug}`) => {
    const response = await fetch(`${base}/api/reactions?path=${page}`, { headers: cookie ? { cookie } : {} });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('set-cookie'), null, 'reading a page sets no cookie');
    return response.json();
  };
  const vote = async (cookie, reaction, page = `/writing/${slug}`) => {
    const response = await fetch(`${base}/api/reactions`, { method: 'POST', headers: { origin: base, 'Content-Type': 'application/json', ...(cookie && { cookie }) }, body: JSON.stringify({ path: page, reaction }) });
    assert.equal(response.status, 200);
    return { ...(await response.json()), cookie: response.headers.get('set-cookie')?.split(';')[0] || cookie };
  };
  // A vote saved by the earlier release: the page must show it as a like.
  const early = '22222222-2222-4222-8222-222222222222';
  await command(['HSET', `engagement:article:${slug}:counts`, 'helpful', 1]);
  await command(['SET', `engagement:article:${slug}:reader:${early}`, 'helpful', 'EX', 600]);
  assert.deepEqual(await read(), { counts: { like: 1, clarify: 0 }, selection: null });
  assert.deepEqual(await read(`bs-reader=${early}`), { counts: { like: 1, clarify: 0 }, selection: 'like' });
  assert.deepEqual((await vote(`bs-reader=${early}`, null)).counts, { like: 0, clarify: 0 });

  const first = await vote(null, 'like');
  assert.match(first.cookie, /^bs-reader=/);
  assert.deepEqual(first.counts, { like: 1, clarify: 0 });
  assert.deepEqual((await vote(first.cookie, 'like')).counts, { like: 1, clarify: 0 });
  assert.deepEqual((await vote(first.cookie, 'clarify')).counts, { like: 0, clarify: 1 });
  assert.deepEqual((await vote(first.cookie, null)).counts, { like: 0, clarify: 0 });
  assert.deepEqual((await vote(first.cookie, null)).counts, { like: 0, clarify: 0 });
  const concurrent = await Promise.all(Array.from({ length: 16 }, () => vote(first.cookie, 'like')));
  for (const result of concurrent) assert.deepEqual(result.counts, { like: 1, clarify: 0 });
  const second = await vote(null, 'like');
  assert.notEqual(second.cookie, first.cookie);
  assert.deepEqual(second.counts, { like: 2, clarify: 0 });
  assert.deepEqual(await read(first.cookie), { counts: { like: 2, clarify: 0 }, selection: 'like' });
  // Each page has its own count; one browser can like many pages.
  assert.deepEqual((await vote(first.cookie, 'like', '/next-shift/banking')).counts, { like: 1, clarify: 0 });
  assert.deepEqual(await read(first.cookie, '/next-shift'), { counts: { like: 0, clarify: 0 }, selection: null });
  const unauthenticated = await fetch(`${base}/api/engagement`);
  assert.equal(unauthenticated.status, 401);
  const summary = await fetch(`${base}/api/engagement`, { headers: { Authorization: `Bearer ${ownerToken}` } });
  assert.equal(summary.status, 200);
  const { pages: ownerPages } = await summary.json();
  const row = (page) => ownerPages.find(({ path: p }) => p === page);
  assert.equal(row(`/writing/${slug}`).like, 2);
  assert.equal(row(`/writing/${slug}`).clarify, 0);
  assert.equal(row('/next-shift/banking').like, 1);
  console.log('PASS: actual Redis Lua — retry, switch/remove, 16 concurrent duplicate writes, independent browsers, likes per page, votes from the earlier release, no cookie on reading and protected owner totals');

  // Anonymous view counters against the real Lua scripts (ADR 0021).
  const chrome = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
  const view = async (agent, ip) => {
    const response = await fetch(`${base}/api/views`, { method: 'POST', headers: { origin: base, 'Content-Type': 'application/json', 'User-Agent': agent, 'X-Forwarded-For': ip }, body: JSON.stringify({ path: '/about' }) });
    assert.equal(response.status, 200);
    return response.json();
  };
  assert.deepEqual(await view(chrome, '198.51.100.1'), { count: 1, total: 1, visitors: 1, recorded: true });
  assert.deepEqual(await view(chrome, '198.51.100.1'), { count: 1, total: 1, visitors: 1, recorded: true }, 'a repeat view inside 30 minutes is not counted');
  assert.deepEqual(await view(`${chrome} Edg/131.0`, '198.51.100.2'), { count: 2, total: 2, visitors: 2, recorded: true });
  assert.equal((await view('Googlebot/2.1 (+http://www.google.com/bot.html)', '198.51.100.3')).recorded, false);
  assert.deepEqual(await (await fetch(`${base}/api/views?paths=/about,/lab,/not-a-page`)).json(), { pages: { '/about': 2, '/lab': 0 }, opens: {}, total: 2, visitors: 2 });
  const ownerViews = (await (await fetch(`${base}/api/engagement`, { headers: { Authorization: `Bearer ${ownerToken}` } })).json()).views;
  assert.equal(ownerViews.total, 2);
  assert.equal(ownerViews.visitors, 2);
  assert.deepEqual(ownerViews.pages, [{ path: '/about', title: 'About', count: 2 }]);
  assert.equal(ownerViews.daily.at(-1)[1], 2);
  console.log('PASS: view counters — real Lua dedupe, visitor HyperLogLog, bot exclusion, batched reads and owner totals');

  if (process.env.TEST_PLAYWRIGHT_MODULE) {
    const { chromium } = await import(pathToFileURL(process.env.TEST_PLAYWRIGHT_MODULE).href);
    browser = await chromium.launch({ headless: true, executablePath: process.env.TEST_CHROME_EXECUTABLE });
    const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
    // Keep browser QA local and avoid analytics/feed/image network requests.
    await context.route('**/*', (route) => route.request().url().startsWith(`${base}/`) ? route.continue() : route.abort());
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(`${base}/writing/${slug}`);
    const bar = page.getByRole('complementary', { name: 'Views and likes for this page' });
    const like = bar.locator('[data-like]');
    await page.waitForFunction(() => document.querySelector('.page-reactions [data-like]')?.disabled === false);
    assert.equal(await like.innerText().then((text) => text.replace(/\s+/g, ' ')), 'Like 2');
    assert.deepEqual(await context.cookies(), [], 'opening a page sets no cookie');
    await like.click();
    await page.getByRole('status').filter({ hasText: 'Thank you, your choice is saved.' }).waitFor();
    assert.equal(await like.getAttribute('aria-pressed'), 'true');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('.page-reactions [data-like]')?.getAttribute('aria-pressed') === 'true');
    await bar.getByRole('button', { name: /Needs clarification/ }).click();
    await page.waitForFunction(() => document.querySelector('.page-reactions .clarify-button')?.getAttribute('aria-pressed') === 'true' && document.querySelector('.page-reactions [data-like]').getAttribute('aria-pressed') === 'false');
    // The Next Shift shows the same like beside the scene and at the end of the page.
    await page.goto(`${base}/next-shift/banking`);
    await page.waitForFunction(() => document.querySelector('#stage [data-like]')?.disabled === false);
    await page.locator('#stage [data-like]').click();
    await page.waitForFunction(() => { const all = [...document.querySelectorAll('[data-like]')]; return all.length === 2 && all.every((node) => node.getAttribute('aria-pressed') === 'true' && /Liked\s*2/.test(node.innerText)); });
    // A like that cannot be saved is taken back and says so.
    await page.route('**/api/reactions', (route) => route.fulfill({ status: 503, body: '{}' }));
    await page.locator('.page-reactions [data-like]').click();
    await page.getByRole('status').filter({ hasText: 'That was not saved.' }).waitFor();
    assert.equal(await page.locator('.page-reactions [data-like]').getAttribute('aria-pressed'), 'true');
    await page.unroute('**/api/reactions');
    // Every page has one bar; the owner dashboard and unknown pages have none.
    for (const [url, bars] of [['/', 1], ['/about', 1], ['/projects', 1], ['/certifications', 1], ['/youtube', 1], ['/writing', 1], ['/lab', 1], ['/contact', 1], ['/engagement', 0], ['/not-a-page', 0]]) {
      await page.goto(`${base}${url}`);
      assert.equal(await page.locator('.page-reactions').count(), bars, url);
    }
    await page.goto(`${base}/writing/${slug}`);
    assert.equal(await page.getByRole('button', { name: 'Message Bhaiya' }).count(), 0);
    assert.equal(await page.locator('form').count(), 0);
    assert.equal(await bar.locator('details').count(), 0);
    await page.goto(`${base}/contact`);
    assert.equal(await page.locator('form').count(), 0);
    assert.equal(await page.getByRole('link', { name: /Connect on LinkedIn/ }).count(), 1);
    const disabledMessage = await fetch(`${base}/api/contact`, { method: 'POST' });
    assert.equal(disabledMessage.status, 410);
    await page.goto(`${base}/engagement`);
    await page.getByLabel('Owner access token').fill(ownerToken);
    await page.getByRole('button', { name: 'View dashboard' }).click();
    await page.getByRole('table', { name: 'Views and likes by page' }).waitFor();
    assert.equal(await page.getByLabel('Owner access token').inputValue(), '');

    const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await mobile.route('**/*', (route) => route.request().url().startsWith(`${base}/`) ? route.continue() : route.abort());
    const phone = await mobile.newPage();
    phone.on('pageerror', (error) => pageErrors.push(error.message));
    await phone.goto(`${base}/writing/six-pillars-of-ai-engineering`);
    await phone.getByText('Did you like this article?').scrollIntoViewIfNeeded();
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Article must not overflow the mobile viewport');
    assert.equal(await phone.getByRole('button', { name: 'Message Bhaiya' }).count(), 0);
    assert.equal(await phone.locator('form').count(), 0);
    await mkdir('/tmp/bhaiya-engagement-qa/screenshots', { recursive: true });
    await phone.screenshot({ path: '/tmp/bhaiya-engagement-qa/screenshots/mobile-feedback.png', animations: 'disabled' });
    await page.goto(`${base}/projects`);
    assert.equal(await page.locator('.project-card').count(), 6);
    await page.screenshot({ path: '/tmp/bhaiya-engagement-qa/screenshots/desktop-projects.png', fullPage: true, animations: 'disabled' });
    assert.deepEqual(pageErrors, [], 'No browser runtime errors');
    console.log('PASS: isolated Chrome — real likes/reload, clarification voting, both Next Shift buttons, a failed save, one bar on every page, hidden message/question forms, disabled contact API, external contact links, owner access, six projects and 375px mobile layout');
  }
} finally {
  await browser?.close();
  child.kill('SIGTERM');
  if (child.exitCode === null) await once(child, 'exit');
  bridge.closeAllConnections();
  await new Promise((resolve) => bridge.close(resolve));
}
