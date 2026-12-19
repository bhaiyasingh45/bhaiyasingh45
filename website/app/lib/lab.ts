// Verified on 2026-12-19 against each repository's committed tree and README.
// Removed: "MCP" (repository returns 404) and "LoRA-Fine-Tuning" (README only), per ADR 0009/0025.
export type Experiment = {
  name: string;
  kind: string;
  detail: string;
  repo: string;
  tags: string[];
  related?: { label: string; href: string };
  live?: string;
};

export const experiments: Experiment[] = [
  {
    name: "Ticket Booking MCP Server",
    kind: "MCP SERVER",
    detail: "A FastMCP server that lets Claude search trains, book tickets, check PNR status and cancel bookings against a local SQLite database.",
    repo: "Ticket-Booking-MCP",
    tags: ["MCP", "FastMCP", "SQLite"],
    related: { label: "Read: MCP or direct tool calling?", href: "/writing/mcp-vs-tool-calling" },
  },
  {
    name: "FunctionGemma Router",
    kind: "FINE-TUNING",
    detail: "Supervised fine-tuning of the 270M-parameter FunctionGemma model to route support requests to technical, billing or product agents.",
    repo: "FunctionGemma-Finetuning",
    tags: ["FunctionGemma", "Fine-tuning", "Notebook"],
    related: { label: "Read the write-up", href: "https://bhaiyasingh45.medium.com/fine-tuning-google-functiongemma-270m-for-reliable-multi-agent-routing-bb27d5892e2e" },
  },
  {
    name: "TOON vs JSON Benchmark",
    kind: "BENCHMARK",
    detail: "A reproducible benchmark comparing TOON and JSON payloads between 35 analytics agents and a response agent, tracking tokens, cost, latency and judged accuracy.",
    repo: "JSON-vs-TOON",
    tags: ["LangChain", "AWS Bedrock", "Streamlit"],
    related: { label: "Read the write-up", href: "https://bhaiyasingh45.medium.com/i-cut-my-llm-token-usage-in-half-by-switching-from-json-to-toon-and-what-this-means-for-enterprise-2b2672ddbb33" },
  },
  {
    name: "Redline Horizon",
    kind: "PLAYABLE",
    detail: "An endless highway racing game in HTML, CSS and JavaScript, built from a prompt with Claude and published on GitHub Pages.",
    repo: "redline-horizon-game",
    tags: ["HTML5", "JavaScript", "Game"],
    live: "https://bhaiyasingh45.github.io/redline-horizon-game/",
    related: { label: "Watch the build", href: "https://www.youtube.com/watch?v=IO26MtPLgw8" },
  },
  {
    name: "A2A Agent Protocol",
    kind: "PROTOCOL",
    detail: "Hands-on Agent2Agent (A2A) protocol learning repo with Python examples for task and message models and an agent-to-agent exchange.",
    repo: "A2A-Agent-Protocol",
    tags: ["A2A", "Python", "Multi-agent"],
  },
  {
    name: "LangChain Deep Agents",
    kind: "STUDY + APP",
    detail: "A study guide plus a working backend and AWS Bedrock / Azure AI Foundry quickstart notebooks for LangChain Deep Agents: planning, file systems, subagents and memory.",
    repo: "LangChain-DeepAgent",
    tags: ["Deep Agents", "LangChain", "Subagents"],
  },
];

export const repoUrl = (repo: string) => `https://github.com/bhaiyasingh45/${repo}`;
