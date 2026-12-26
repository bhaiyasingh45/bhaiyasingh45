import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';

// Anonymous view counters (ADR 0021): validation happens before storage, automated
// clients are answered but never counted, and only `next dev` may fall back to memory.
const nativeFetch = global.fetch;
const nodeEnv = process.env.NODE_ENV;
const configKeys = ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'ENGAGEMENT_ADMIN_TOKEN'];
const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IP = '203.0.113.9';
const MEDIUM_ID = 'medium:2b2672ddbb33';
const mediumFeed = `<rss><channel><item><title>TOON vs JSON</title><link>https://bhaiyasingh45.medium.com/toon-2b2672ddbb33?source=rss</link>
<guid isPermaLink="false">https://medium.com/p/2b2672ddbb33</guid><pubDate>Mon, 18 May 2026 18:30:57 GMT</pubDate>
<content:encoded><![CDATA[<p>Benchmark.</p>]]></content:encoded></item></channel></rss>`;

beforeEach(() => {
  for (const key of configKeys) delete process.env[key];
  delete globalThis.__bsViews;
  global.fetch = nativeFetch;
});
afterEach(() => {
  if (nodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = nodeEnv;
});

function configureStorage() {
  process.env.UPSTASH_REDIS_REST_URL = 'https://storage.example.test';
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-placeholder';
}
function post(body, { userAgent = CHROME, ip = IP } = {}) {
  const headers = { origin: 'https://example.test', 'content-type': 'application/json', 'x-forwarded-for': ip };
  if (userAgent) headers['user-agent'] = userAgent;
  return new Request('https://example.test/api/views', { method: 'POST', headers, body: JSON.stringify(body) });
}
/** Fake Redis that records each command and answers by script; Medium feed requests get RSS. */
function fakeStorage(commands) {
  return async (url, options) => {
    if (String(url).includes('medium.com/feed')) return new Response(mediumFeed);
    const command = JSON.parse(options.body);
    commands.push(command);
    const script = command[0] === 'EVAL' ? command[1] : '';
    if (script.includes('PFADD')) return Response.json({ result: ['5', '42', 17] });
    if (script.includes('local pages')) return Response.json({ result: [command.slice(8, 8 + Number(command[7])).map(() => '5'), [], '42', 17] });
    if (script.includes("HGET', KEYS[2], ARGV[1]")) return Response.json({ result: '3' });
    return Response.json({ result: 1 });
  };
}
const recordCalls = (commands) => commands.filter((c) => c[0] === 'EVAL' && c[1].includes('PFADD'));

test('page views validate the path before storage and record with a dedupe window', async () => {
  configureStorage();
  const commands = [];
  global.fetch = fakeStorage(commands);
  const route = harness().load('api/views/route.ts');

  const unknown = await route.POST(post({ path: '/wp-login.php' }));
  assert.equal(unknown.status, 404);
  assert.equal(commands.length, 0, 'unknown paths must not reach storage');

  const response = await route.POST(post({ path: '/about/' }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { count: 5, total: 42, visitors: 17, recorded: true });
  const [record] = recordCalls(commands);
  assert.equal(record[2], 5);
  assert.match(record[3], /^views:seen:[0-9a-f]{32}:[0-9a-f]{16}$/);
  assert.deepEqual(record.slice(4, 8), ['views:pages', 'views:total', 'views:daily', 'views:visitors']);
  assert.equal(record[8], '/about', 'trailing slash is normalised');
  assert.equal(record[9], 1800);
  assert.match(record[10], /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!JSON.stringify(commands).includes(IP), 'the raw IP address is never sent to storage');
});

test('crawlers, previews and clients without a user agent are answered but never counted', async () => {
  configureStorage();
  const commands = [];
  global.fetch = fakeStorage(commands);
  const route = harness().load('api/views/route.ts');
  for (const userAgent of [null, 'Googlebot/2.1 (+http://www.google.com/bot.html)', 'Mozilla/5.0 HeadlessChrome/131.0', 'curl/8.7.1']) {
    const response = await route.POST(post({ path: '/writing/openai-skydive' }, { userAgent }));
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.recorded, false);
    assert.equal(data.count, 5);
  }
  assert.equal(recordCalls(commands).length, 0);
});

test('outbound opens accept only Medium posts in the current feed', async () => {
  configureStorage();
  const commands = [];
  global.fetch = fakeStorage(commands);
  const route = harness().load('api/views/route.ts');

  assert.equal((await route.POST(post({ open: 'medium:not-hex!' }))).status, 404);
  assert.equal((await route.POST(post({ open: 'medium:aaaaaaaaaaaa' }))).status, 404);
  assert.equal(commands.length, 0, 'invalid or unknown posts must not reach storage');

  const response = await route.POST(post({ open: MEDIUM_ID }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { count: 3, recorded: true });
  const open = commands.find((c) => c[0] === 'EVAL' && c[1].includes("HGET', KEYS[2], ARGV[1]"));
  assert.deepEqual(open.slice(4), ['views:opens', MEDIUM_ID, 1800]);
});

test('count reads drop unknown entries, cap the batch and allow a short shared cache', async () => {
  configureStorage();
  const commands = [];
  global.fetch = fakeStorage(commands);
  const route = harness().load('api/views/route.ts');
  const response = await route.GET(new Request(`https://example.test/api/views?paths=/about,/wp-admin,/about,/lab&opens=medium:zz,${MEDIUM_ID}`));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /s-maxage=30/);
  const read = commands.find((c) => c[0] === 'EVAL' && c[1].includes('local pages'));
  assert.deepEqual(read.slice(7), [2, '/about', '/lab', MEDIUM_ID]);
  const data = await response.json();
  assert.deepEqual(Object.keys(data.pages), ['/about', '/lab']);
});

test('production without storage fails closed instead of counting in memory', async () => {
  process.env.NODE_ENV = 'production';
  global.fetch = async () => assert.fail('Unconfigured storage must not be contacted');
  const route = harness().load('api/views/route.ts');
  assert.equal((await route.POST(post({ path: '/about' }))).status, 503);
  assert.equal((await route.GET(new Request('https://example.test/api/views?paths=/about'))).status, 503);
});

test('next dev without storage counts in memory and de-duplicates repeat views', async () => {
  process.env.NODE_ENV = 'development';
  global.fetch = async () => assert.fail('Memory mode must not call storage');
  const route = harness().load('api/views/route.ts');
  const first = await (await route.POST(post({ path: '/about' }))).json();
  const repeat = await (await route.POST(post({ path: '/about' }))).json();
  const other = await (await route.POST(post({ path: '/about' }, { userAgent: SAFARI, ip: '198.51.100.4' }))).json();
  assert.deepEqual([first.count, repeat.count, other.count], [1, 1, 2]);
  assert.equal(other.visitors, 2);
  const counts = await (await route.GET(new Request('https://example.test/api/views?paths=/about,/contact'))).json();
  assert.deepEqual(counts, { pages: { '/about': 2, '/contact': 0 }, opens: {}, total: 2, visitors: 2 });
});

test('owner summary adds view analytics beside the likes of every page', async () => {
  process.env.ENGAGEMENT_ADMIN_TOKEN = 'test-only-owner-token-at-least-32-characters';
  configureStorage();
  const commands = [];
  global.fetch = async (url, options) => {
    if (String(url).includes('medium.com/feed')) return new Response(mediumFeed);
    const command = JSON.parse(options.body);
    commands.push(command);
    if (command[0] === 'HGETALL' && command[1] === 'views:pages') return Response.json({ result: ['/about', '4', '/writing/openai-skydive', '9'] });
    if (command[0] === 'HGETALL' && command[1] === 'views:opens') return Response.json({ result: [MEDIUM_ID, '2'] });
    if (command[0] === 'GET') return Response.json({ result: '13' });
    if (command[0] === 'PFCOUNT') return Response.json({ result: 6 });
    if (command[0] === 'HMGET' && command[1] === 'views:daily') return Response.json({ result: command.slice(2).map(() => '1') });
    return Response.json({ result: ['2', '1'] });
  };
  const route = harness().load('api/engagement/route.ts');
  const response = await route.GET(new Request('https://example.test/api/engagement', { headers: { Authorization: `Bearer ${process.env.ENGAGEMENT_ADMIN_TOKEN}` } }));
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.deepEqual(data.pages.find((page) => page.path === '/about'), { path: '/about', title: 'About', like: 2, clarify: 1 });
  assert.equal(data.views.total, 13);
  assert.equal(data.views.visitors, 6);
  assert.equal(data.views.daily.length, 30);
  assert.deepEqual(data.views.pages[0], { path: '/writing/openai-skydive', title: 'OpenAI Skydive: from AI assistants to AI operators', count: 9 });
  assert.deepEqual(data.views.opens, [{ id: MEDIUM_ID, count: 2, title: 'TOON vs JSON', url: 'https://bhaiyasingh45.medium.com/toon-2b2672ddbb33' }]);
});
