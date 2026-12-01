import type { FeedItem } from "./feed";

export const localArticles: FeedItem[] = [
  {
    title: "MCP or direct tool calling? A visual guide for enterprise AI",
    url: "/writing/mcp-vs-tool-calling",
    image: "/articles/mcp-vs-tool-calling.svg",
    date: "2026-11-29",
    category: "Agentic AI",
    summary: "Starting an enterprise agent project? Follow one business request through both architectures, then choose the integration your team actually needs.",
  },
];

export function withLocalArticles(posts: FeedItem[]): FeedItem[] {
  return [...localArticles, ...posts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
