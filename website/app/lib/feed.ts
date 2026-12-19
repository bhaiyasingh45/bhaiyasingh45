export type FeedItem = {
  /** Stable id: `yt:<videoId>`, `medium:<postId>` or `local:<slug>`. */
  id: string;
  kind: "video" | "post";
  source: "youtube" | "medium" | "native";
  title: string;
  url: string;
  image: string | null;
  date: string;
  category: string;
  summary: string;
  /** YouTube Shorts are portrait videos published under /shorts/. */
  isShort?: boolean;
  /** Public YouTube statistics from the channel RSS feed (refreshed hourly). */
  views?: number;
  likes?: number;
};

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]).trim() : "";
};

const tags = (xml: string, name: string) =>
  [...xml.matchAll(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "g"))].map((m) => decode(m[1]).trim());

const attr = (xml: string, name: string, attribute: string) => {
  const m = xml.match(new RegExp(`<${name}\\b[^>]*\\b${attribute}="([^"]*)"`));
  return m ? decode(m[1]) : "";
};

/** A missing statistic stays unknown: Number("") is 0, which would show "0 views". */
const count = (value: string) => (/^\d+$/.test(value) ? Number(value) : undefined);

const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// NFKC turns "mathematical bold" letters (used for emphasis on social posts) back into plain text.
export const cleanText = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim();

const LETTER = new RegExp("\\p{L}", "gu");
const LEADING_SYMBOLS = new RegExp("^[^\\p{L}\\p{N}]+", "u");

/**
 * Medium drops styled Unicode letters from RSS titles, which left a card titled "✨ ’…".
 * When a title has fewer than four letters, use the first sentence of the post instead.
 */
export function readableTitle(title: string, text: string): string {
  const cleaned = cleanText(title);
  if ((cleaned.match(LETTER) || []).length >= 4) return cleaned;
  const body = cleanText(text).replace(LEADING_SYMBOLS, "");
  const sentence = body.match(/^(.{12,110}?[.!?])(\s|$)/)?.[1] ?? body.slice(0, 90);
  return sentence.trim() || cleaned;
}

/** Medium sends RFC 2822 dates and YouTube RFC 3339; store ISO so <time dateTime> is valid. */
export function isoDate(value: string): string {
  const time = Date.parse(value);
  return Number.isNaN(time) ? "" : new Date(time).toISOString();
}

const TRAILING_HASHTAGS = new RegExp("(\\s+#[\\p{L}\\p{N}_]+)+\\s*$", "u");

/** "… From Scratch #claude" → "… From Scratch". Hashtags still feed topic detection. */
export const stripHashtags = (title: string) => title.replace(TRAILING_HASHTAGS, "").trim() || title;

type Rule = [string, RegExp];

// Ordered: the first match wins. Titles are tested before descriptions and tags.
const VIDEO_TOPICS: Rule[] = [
  ["Events & Live", /gitex|\blive\b|expo|summit|conference|etisalat/i],
  ["Voice AI", /voice|speech|sarvam|bhojpuri/i],
  ["Agentic AI", /agent|claude code|codex|harness|\bmcp\b|reverse.?engineer|crew|langgraph|autogen|\ba2a\b/i],
  ["LLMs & GenAI", /llm|gpt|genai|generative|claude|gemini|openai|chatgpt|omni|fable|image|prompt|fine.?tun/i],
  ["RAG & Data", /\brag\b|retrieval|vector|databricks|data/i],
];

const POST_TOPICS: Rule[] = [
  ["AI Security", /prompt.?injection|security|hacking|threat/i],
  ["Certifications", /certif|\bexam\b/i],
  ["AI Engineering", /context.?engineering|prompt.?engineering|agent.?skills|harness|six pillars/i],
  ["Agentic AI", /agentic|multi.?agent|\bagents?\b|\bmcp\b|tool.?calling|crewai|langgraph|autogen|operator|skydive/i],
  ["LLMs & GenAI", /fine.?tun|gemma|gpt|\bllms?\b|large.?language|genai|generative|image.?generat|nano.?banana|gemini|claude|openai/i],
  ["RAG & Data", /\brag\b|retrieval|sharepoint|vector|knowledge.?graph|databricks|\bdata\b/i],
  ["Machine Learning", /optimi[sz]ation|ant.?colony|forecast|machine.?learning|\bml\b|reinforcement/i],
];

export const videoTopics = [...VIDEO_TOPICS.map(([name]) => name), "Other"];
export const postTopics = [...POST_TOPICS.map(([name]) => name), "Other"];

function classify(rules: Rule[], primary: string, secondary: string): string {
  for (const text of [primary, secondary]) {
    for (const [name, re] of rules) if (re.test(text)) return name;
  }
  return "Other";
}

export const categorizeVideo = (title: string, description = "") => classify(VIDEO_TOPICS, title, description);
export const categorizePost = (title: string, tagText = "") => classify(POST_TOPICS, title, tagText);

async function fetchXml(url: string): Promise<string> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; site-feed-reader)" }, next: { revalidate: 3600 } });
    return res.ok ? await res.text() : "";
  } catch {
    return "";
  }
}

export function parseVideos(xml: string): FeedItem[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]): FeedItem => {
    const id = tag(e, "yt:videoId");
    const rawTitle = cleanText(tag(e, "title"));
    const title = stripHashtags(rawTitle);
    const summary = cleanText(tag(e, "media:description"));
    const link = attr(e, "link", "href");
    const views = count(attr(e, "media:statistics", "views"));
    const likes = count(attr(e, "media:starRating", "count"));
    return {
      id: `yt:${id}`,
      kind: "video",
      source: "youtube",
      title,
      url: `https://www.youtube.com/watch?v=${id}`,
      image: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null,
      date: isoDate(tag(e, "published")),
      category: categorizeVideo(rawTitle, summary),
      summary: summary.slice(0, 160),
      isShort: link.includes("/shorts/"),
      views,
      likes,
    };
  }).filter((v) => v.title && v.id !== "yt:");
}

export function parsePosts(xml: string): FeedItem[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, e]): FeedItem => {
    const html = tag(e, "content:encoded");
    const img = html.match(/<img[^>]+src="([^"]+)"/);
    const text = cleanText(strip(html));
    const title = readableTitle(tag(e, "title"), text);
    const url = tag(e, "link").split("?")[0];
    const postId = (tag(e, "guid").match(/\/p\/([0-9a-f]{6,20})/) || url.match(/([0-9a-f]{8,20})$/) || [])[1] || "";
    return {
      id: `medium:${postId}`,
      kind: "post",
      source: "medium",
      title,
      url,
      image: img ? img[1] : null,
      date: isoDate(tag(e, "pubDate")),
      category: categorizePost(title, tags(e, "category").join(" ").replace(/-/g, " ")),
      summary: text.slice(0, 160),
    };
  }).filter((p) => p.title && p.id !== "medium:");
}

export async function getVideos(channelId: string): Promise<FeedItem[]> {
  return parseVideos(await fetchXml(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`));
}

export async function getPosts(feedUrl: string): Promise<FeedItem[]> {
  return parsePosts(await fetchXml(feedUrl));
}

export { compactNumber, formatDate } from "./format";
