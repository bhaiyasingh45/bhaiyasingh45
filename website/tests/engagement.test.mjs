import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';

const slug = 'mcp-vs-tool-calling';
const path = `/writing/${slug}`;
const read = (page) => new Request(`https://example.test/api/reactions?path=${page}`);
const nativeFetch = global.fetch;
const configKeys = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'ENGAGEMENT_ADMIN_TOKEN'];
beforeEach(() => {
  for (const key of configKeys) delete process.env[key];
  global.fetch = nativeFetch;
});
function submission(body, { origin = 'https://example.test', contentType = 'application/json', raw = false } = {}) {
  return new Request('https://example.test/api/contact', { method: 'POST', headers: { origin, 'content-type': contentType }, body: raw ? body : JSON.stringify(body) });
}
function configureStorage() {
  process.env.UPSTASH_REDIS_REST_URL = 'https://storage.example.test';
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-placeholder';
}
function configureEmail() {
  process.env.RESEND_API_KEY = 'test-placeholder';
  process.env.CONTACT_TO_EMAIL = 'owner@example.test';
}

test('rejects cross-origin, wrong content type, malformed and oversized submissions', async () => {
  const { readSubmission } = harness().load('lib/engagement.ts');
  for (const [request, status] of [
    [submission({}, { origin: 'https://other.test' }), 403],
    [submission({}, { contentType: 'text/plain' }), 415],
    [submission('broken', { raw: true }), 400],
    [submission(null), 400],
    [submission([]), 400],
    [submission('x'.repeat(24001), { raw: true }), 413],
  ]) await assert.rejects(readSubmission(request), (error) => error.status === status);
});

test('validates browser origin against HTTP Host when Next uses an internal URL', async () => {
  const { readSubmission } = harness().load('lib/engagement.ts');
  const request = (origin) => new Request('http://localhost:3100/api/contact', {
    method: 'POST', headers: { origin, host: '127.0.0.1:3100', 'content-type': 'application/json' },
    body: JSON.stringify({ message: 'A legitimate message' }),
  });
  assert.deepEqual(await readSubmission(request('http://127.0.0.1:3100')), { message: 'A legitimate message' });
  await assert.rejects(readSubmission(request('https://other.test')), (error) => error.status === 403);
  await assert.rejects(readSubmission(request('http://localhost:3100')), (error) => error.status === 403);
});

test('validates page and reaction before attempting storage', async () => {
  const route = harness().load('api/reactions/route.ts');
  for (const path of ['/unknown', '/engagement', '/writing/unknown', '']) {
    assert.equal((await route.GET(new Request(`https://example.test/api/reactions?path=${path}`))).status, 404);
    assert.equal((await route.POST(submission({ path, reaction: 'like' }))).status, 404);
  }
  assert.equal((await route.POST(submission({ path, reaction: 'invented' }))).status, 400);
  assert.equal((await route.POST(submission({ path: '/about', reaction: 'clarify' }))).status, 400, 'only articles can need clarification');
});

test('unconfigured reactions return unavailable, never fabricated counts', async () => {
  const route = harness().load('api/reactions/route.ts');
  const response = await route.GET(read(path));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal('counts' in await response.json(), false);
});

test('reading a page sets no cookie; votes saved as helpful are returned as likes', async () => {
  configureStorage();
  const h = harness();
  const commands = [];
  global.fetch = async (_url, options) => {
    assert.equal(options.cache, 'no-store');
    const command = JSON.parse(options.body);
    commands.push(command);
    return Response.json({ result: command[0] === 'EVAL' ? 1 : command[0] === 'HMGET' ? ['9', '2'] : 'helpful' });
  };
  const route = h.load('api/reactions/route.ts');
  assert.deepEqual(await (await route.GET(read(path))).json(), { counts: { like: 9, clarify: 2 }, selection: null });
  assert.equal(h.jar.size, 0);
  assert.ok(commands.some((c) => c[0] === 'HMGET' && c[1] === `engagement:article:${slug}:counts`), 'articles keep their first key');
  h.jar.set('bs-reader', { value: '11111111-1111-4111-8111-111111111111' });
  assert.equal((await (await route.GET(read(path))).json()).selection, 'like');
});

test('the first like sets a private first-party cookie, on any counted page', async () => {
  configureStorage();
  const h = harness();
  let update;
  global.fetch = async (_url, options) => {
    const command = JSON.parse(options.body);
    if (command[2] === 2) { update = command; return Response.json({ result: ['1', '0'] }); }
    return Response.json({ result: 1 });
  };
  const response = await h.load('api/reactions/route.ts').POST(submission({ path: '/next-shift/banking', reaction: 'like' }));
  assert.deepEqual(await response.json(), { counts: { like: 1, clarify: 0 }, selection: 'like' });
  const cookie = h.jar.get('bs-reader');
  assert.equal(cookie.options.httpOnly, true);
  assert.equal(cookie.options.sameSite, 'lax');
  assert.equal(cookie.options.maxAge, 15552000);
  assert.equal(update[3], 'engagement:page:/next-shift/banking:counts');
  assert.equal(update[4], `engagement:page:/next-shift/banking:reader:${cookie.value}`);
  assert.equal(update[5], 'helpful');
});

test('next dev without Redis keeps likes in memory, one per browser', async () => {
  const mode = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  try {
    global.fetch = async () => assert.fail('The development store must not contact any database');
    const h = harness();
    const route = h.load('api/reactions/route.ts');
    const vote = async (reaction) => (await route.POST(submission({ path: '/lab', reaction }))).json();
    assert.deepEqual(await vote('like'), { counts: { like: 1, clarify: 0 }, selection: 'like' });
    assert.equal((await vote('like')).counts.like, 1);
    h.jar.delete('bs-reader');
    assert.equal((await vote('like')).counts.like, 2);
    assert.deepEqual(await vote(null), { counts: { like: 1, clarify: 0 }, selection: null });
  } finally { if (mode === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = mode; }
});

test('Vercel KV REST names support reactions and shared rate limits directly', async () => {
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'kv-test-placeholder';
  const h = harness();
  let rateCount = 1;
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://kv.example.test');
    assert.equal(options.headers.Authorization, 'Bearer kv-test-placeholder');
    const parts = JSON.parse(options.body);
    return Response.json({ result: parts[0] === 'EVAL' ? rateCount : parts[0] === 'HMGET' ? ['3', '1'] : null });
  };
  const response = await h.load('api/reactions/route.ts').GET(read(path));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).counts, { like: 3, clarify: 1 });
  rateCount = 6;
  await assert.rejects(h.load('lib/engagement.ts').limit(submission({}), 'message', 5, 600), (error) => error.status === 429);
});

test('explicit Upstash configuration takes precedence over generated KV names', async () => {
  configureStorage();
  process.env.KV_REST_API_URL = 'https://other.example.test';
  process.env.KV_REST_API_TOKEN = 'other-test-placeholder';
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://storage.example.test');
    assert.equal(options.headers.Authorization, 'Bearer test-placeholder');
    return Response.json({ result: 'OK' });
  };
  assert.equal(await harness().load('lib/engagement.ts').redis(['GET', 'test']), 'OK');
});

test('partial pairs fail closed instead of mixing credentials or using local limits', async () => {
  const { redis, limit } = harness().load('lib/engagement.ts');
  global.fetch = async () => assert.fail('Incomplete configuration must not contact any database');
  process.env.KV_REST_API_TOKEN = 'kv-test-placeholder';
  await assert.rejects(redis(['GET', 'test']), (error) => error.status === 503);
  await assert.rejects(limit(submission({}), 'message', 5, 600), (error) => error.status === 503);
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.UPSTASH_REDIS_REST_URL = 'https://explicit.example.test';
  await assert.rejects(redis(['GET', 'test']), (error) => error.status === 503);
});

test('reaction write uses the same browser identity and an atomic expiring update', async () => {
  configureStorage();
  const h = harness();
  const id = '11111111-1111-4111-8111-111111111111';
  h.jar.set('bs-reader', { value: id });
  let update;
  global.fetch = async (_url, options) => {
    const command = JSON.parse(options.body);
    if (command[2] === 2) { update = command; return Response.json({ result: ['0', '1'] }); }
    return Response.json({ result: 1 });
  };
  const response = await h.load('api/reactions/route.ts').POST(submission({ path, reaction: 'clarify' }));
  assert.equal(response.status, 200);
  assert.equal(update[0], 'EVAL');
  assert.equal(update[4], `engagement:article:${slug}:reader:${id}`);
  assert.equal(update[5], 'clarify');
  assert.equal(update[6], 15552000);
});

test('distributed write limit rejects excess requests before recording a vote', async () => {
  configureStorage();
  const h = harness();
  let calls = 0;
  global.fetch = async () => { calls++; return Response.json({ result: 31 }); };
  const response = await h.load('api/reactions/route.ts').POST(submission({ path, reaction: 'like' }));
  assert.equal(response.status, 429);
  assert.equal(calls, 1);
  assert.equal(h.jar.size, 0);
});

test('storage failures return a sanitized error', async () => {
  configureStorage();
  global.fetch = async () => Response.json({ error: 'private provider diagnostic' });
  const response = await harness().load('api/reactions/route.ts').GET(read(path));
  assert.equal(response.status, 503);
  assert.doesNotMatch(JSON.stringify(await response.json()), /private provider/);
});

test('message endpoint is disabled even when email and Redis are configured', async () => {
  configureEmail();
  configureStorage();
  const h = harness();
  global.fetch = async () => assert.fail('Disabled messaging must not call providers');
  const route = h.load('api/contact/route.ts');
  for (const request of [submission({ message: 'A private question', email: 'reader@example.test' }), submission('invalid', { raw: true })]) {
    const response = await route.POST(request);
    assert.equal(response.status, 410);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match((await response.json()).error, /disabled/);
  }
  assert.equal(h.sent.length, 0);
});

test('owner summary requires a strong configured bearer token before reading data', async () => {
  const h = harness();
  const route = h.load('api/engagement/route.ts');
  assert.equal((await route.GET(new Request('https://example.test/api/engagement'))).status, 503);
  process.env.ENGAGEMENT_ADMIN_TOKEN = 'test-only-owner-token-at-least-32-characters';
  assert.equal((await route.GET(new Request('https://example.test/api/engagement'))).status, 401);
  configureStorage();
  global.fetch = async () => Response.json({ result: ['2', '1'] });
  const response = await route.GET(new Request('https://example.test/api/engagement', { headers: { Authorization: `Bearer ${process.env.ENGAGEMENT_ADMIN_TOKEN}` } }));
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.pages.length, new Set(data.pages.map((page) => page.path)).size);
  for (const expected of ['/', '/next-shift', '/next-shift/banking', path]) assert.ok(data.pages.some((page) => page.path === expected), expected);
  assert.equal(data.pages[0].like, 2);
  assert.deepEqual(Object.keys(data.pages[0]).sort(), ['clarify', 'like', 'path', 'title']);
});
