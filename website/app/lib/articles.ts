import type { FeedItem } from "./feed";

export const localArticles: FeedItem[] = [
  {
    title: "OpenAI Skydive: what changes when AI can operate your computer?",
    url: "/writing/openai-skydive",
    image: "/articles/skydive/official-launch.png",
    date: "2026-12-15",
    category: "Agentic AI",
    summary: "Features, access and limitations of OpenAI’s new computer-use interface, with an interactive startup exposure map and a practical industry response.",
  },
  {
    title: "The Six Pillars of AI Engineering: Prompt, Context, Memory, Harness, Graph & Inference",
    url: "/writing/six-pillars-of-ai-engineering",
    image: "/articles/six-pillars-of-ai-engineering.svg",
    date: "2026-12-03",
    category: "AI Engineering",
    summary: "A beginner-friendly guide to six overlapping engineering disciplines, with ten diagrams and a travel assistant example from prompt to production.",
  },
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
