export type FeedItem = {
  title: string;
  url: string;
  image: string | null;
  date: string;
  category: string;
  summary: string;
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

const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const CATEGORIES: [string, RegExp][] = [
  ["Agentic AI", /agent|mcp|crew|langgraph|autogen|adk|multi-?agent/i],
  ["RAG", /\brag\b|retrieval|vector|knowledge graph|embedding/i],
  ["LLMs & GenAI", /llm|gpt|genai|generative|prompt|fine-?tun|lora|claude|gemini|openai/i],
  ["Cloud & Data", /azure|aws|databricks|cloud|data|sql/i],
  ["Machine Learning", /machine learning|\bml\b|model|neural|deep learning/i],
];

export function categorize(text: string): string {
  for (const [name, re] of CATEGORIES) if (re.test(text)) return name;
  return "Other";
}

async function fetchXml(url: string): Promise<string> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; site-feed-reader)" }, next: { revalidate: 3600 } });
    return res.ok ? await res.text() : "";
  } catch {
    return "";
  }
}

export async function getVideos(channelId: string): Promise<FeedItem[]> {
  const xml = await fetchXml(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const id = tag(e, "yt:videoId");
    const title = tag(e, "title");
    const summary = tag(e, "media:description");
    return {
      title,
      url: `https://www.youtube.com/watch?v=${id}`,
      image: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null,
      date: tag(e, "published"),
      category: categorize(`${title} ${summary}`),
      summary: summary.slice(0, 160),
    };
  }).filter((v) => v.title);
}

export async function getPosts(feedUrl: string): Promise<FeedItem[]> {
  const xml = await fetchXml(feedUrl);
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, e]) => {
    const html = tag(e, "content:encoded");
    const img = html.match(/<img[^>]+src="([^"]+)"/);
    const cats = tags(e, "category");
    const title = tag(e, "title");
    return {
      title,
      url: tag(e, "link").split("?")[0],
      image: img ? img[1] : null,
      date: tag(e, "pubDate"),
      category: cats[0] ? cats[0].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : categorize(title),
      summary: strip(html).slice(0, 160),
    };
  }).filter((p) => p.title);
}

export const formatDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" }) : "";
