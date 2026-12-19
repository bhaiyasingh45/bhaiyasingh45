import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harness } from './harness.mjs';

// Feed normalisation (ADR 0024). Fixtures mirror real entries measured on 2026-12-19.
const feed = () => harness().load('lib/feed.ts');

const youtube = `<feed>
<entry>
  <yt:videoId>IO26MtPLgw8</yt:videoId>
  <title>I Asked Claude Fable 5.2 to Build a Racing Game From Scratch #claude</title>
  <link rel="alternate" href="https://www.youtube.com/watch?v=IO26MtPLgw8"/>
  <published>2026-11-14T10:00:00+00:00</published>
  <media:group><media:title>ignored</media:title><media:description>A full game from one prompt.</media:description>
  <media:community><media:starRating count="16" average="5.00" min="1" max="5"/><media:statistics views="1489"/></media:community></media:group>
</entry>
<entry>
  <yt:videoId>shortVideo1</yt:videoId>
  <title>Dubai GITEX Global 2026 | Robot Boxing #gitexglobal</title>
  <link rel="alternate" href="https://www.youtube.com/shorts/shortVideo1"/>
  <published>2026-12-10T23:30:00+00:00</published>
  <media:group><media:description>Robots at GITEX.</media:description></media:group>
</entry>
</feed>`;

const medium = `<rss><channel>
<item>
  <title><![CDATA[✨ ’]]></title>
  <link>https://bhaiyasingh45.medium.com/nano-banana-pro-0123456789ab?source=rss-abc</link>
  <guid isPermaLink="false">https://medium.com/p/0123456789ab</guid>
  <category><![CDATA[generative-ai]]></category>
  <pubDate>Fri, 28 Nov 2025 05:14:33 GMT</pubDate>
  <content:encoded><![CDATA[<p>✨ Excited to share my latest deep dive into Google’s Nano Banana Pro! It is fast.</p><img src="https://cdn-images-1.medium.com/max/1024/cover.png"/>]]></content:encoded>
</item>
<item>
  <title><![CDATA[𝐁𝐮𝐢𝐥𝐝𝐢𝐧𝐠 RAG with SharePoint]]></title>
  <link>https://bhaiyasingh45.medium.com/rag-sharepoint-fedcba987654</link>
  <guid isPermaLink="false">https://medium.com/p/fedcba987654</guid>
  <pubDate>Thu, 06 Mar 2025 05:02:07 GMT</pubDate>
  <content:encoded><![CDATA[<p>Two approaches.</p>]]></content:encoded>
</item>
</channel></rss>`;

test('videos keep statistics, detect Shorts and show titles without trailing hashtags', () => {
  const [game, short] = feed().parseVideos(youtube);
  assert.equal(game.id, 'yt:IO26MtPLgw8');
  assert.equal(game.title, 'I Asked Claude Fable 5.2 to Build a Racing Game From Scratch');
  assert.equal(game.views, 1489);
  assert.equal(game.likes, 16);
  assert.equal(game.isShort, false);
  assert.equal(game.date, '2026-11-14T10:00:00.000Z');
  assert.equal(short.isShort, true);
  assert.equal(short.title, 'Dubai GITEX Global 2026 | Robot Boxing');
  assert.equal(short.category, 'Events & Live');
  assert.equal(short.views, undefined, 'missing statistics stay unknown, never zero');
});

test('hashtags are stripped only at the end and never empty a title', () => {
  const { stripHashtags } = feed();
  assert.equal(stripHashtags('What If AI Could Reverse Engineer ANY App? 🤯🔥 #shorts #reverseengineer'), 'What If AI Could Reverse Engineer ANY App? 🤯🔥');
  assert.equal(stripHashtags('Why #MCP matters for agents'), 'Why #MCP matters for agents');
  assert.equal(stripHashtags('#shorts'), '#shorts');
});

test('video topics follow the title first (old taxonomy put these in Cloud & Data / Other)', () => {
  const { categorizeVideo } = feed();
  assert.equal(categorizeVideo('Book a Train Ticket by Voice in 6 Indian Languages | IRCTC Prototype'), 'Voice AI');
  assert.equal(categorizeVideo('GITEX Global 2026 Live'), 'Events & Live');
  assert.equal(categorizeVideo('Claude Code Calls My Phone to Ask Architecture Questions'), 'Agentic AI');
  assert.equal(categorizeVideo('Cooking pasta'), 'Other');
});

test('Medium posts get readable titles, stable ids, clean links and ISO dates', () => {
  const [nano, rag] = feed().parsePosts(medium);
  assert.equal(nano.title, 'Excited to share my latest deep dive into Google’s Nano Banana Pro!');
  assert.equal(nano.id, 'medium:0123456789ab');
  assert.equal(nano.url, 'https://bhaiyasingh45.medium.com/nano-banana-pro-0123456789ab');
  assert.equal(nano.image, 'https://cdn-images-1.medium.com/max/1024/cover.png');
  assert.equal(nano.date, '2025-11-28T05:14:33.000Z');
  assert.equal(nano.category, 'LLMs & GenAI');
  assert.equal(rag.title, 'Building RAG with SharePoint', 'styled Unicode letters become plain text');
  assert.equal(rag.category, 'RAG & Data');
});

test('dates render in UTC so server and browser agree (React #418 on /youtube)', () => {
  const { formatDate, isoDate } = feed();
  assert.equal(formatDate('2026-12-10T23:30:00+00:00'), '10 Dec 2026');
  assert.equal(formatDate(''), '');
  assert.equal(isoDate('not a date'), '');
});

test('compact numbers are deterministic', () => {
  const { compactNumber } = feed();
  assert.deepEqual([999, 1000, 1489, 4321, 123456, 2_400_000].map(compactNumber), ['999', '1K', '1.5K', '4.3K', '123K', '2.4M']);
});
