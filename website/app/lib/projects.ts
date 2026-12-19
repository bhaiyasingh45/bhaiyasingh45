// Curated from committed source trees and public READMEs on 2026-12-05.
// Evidence and exclusions: docs/adr/0009-verified-project-catalogue.md.
// Order showcases applications first, then learning projects. No live-demo claims.
export type ProjectIcon = "voice" | "chat" | "graph" | "search" | "layers" | "doc";

export const projects: { category: string; name: string; description: string; repo: string; icon: ProjectIcon; tags: string[] }[] = [
  {
    category: "VOICE AI · DEMO",
    name: "Sarvam Voice Booking",
    description: "A multilingual railway-booking demo with React, a server-side Sarvam speech proxy, and a full booking journey using mock train data.",
    repo: "IRCTC-Clone-Sarvam-AI",
    icon: "voice",
    tags: ["React", "Sarvam AI", "Voice"],
  },
  {
    category: "CONVERSATIONAL AI · PROTOTYPE",
    name: "Bhojpuri & Arabic Travel Guide",
    description: "A voice-guide prototype using Gemini Live, with a Python backend, destination switching for India and Abu Dhabi, and optional web search.",
    repo: "Bhojpuri-Guide-Gemini-Live-API",
    icon: "chat",
    tags: ["Gemini Live", "Python", "Voice"],
  },
  {
    category: "AGENT WORKFLOWS · APPLICATION",
    name: "Agentic Workflow Builder",
    description: "A visual agent-workflow application with a React Flow canvas, FastAPI backend, and LangGraph patterns for routing, parallel work, and evaluation.",
    repo: "Agentic-Workflow-App",
    icon: "graph",
    tags: ["LangGraph", "React Flow", "FastAPI"],
  },
  {
    category: "RETRIEVAL · APPLICATION",
    name: "Agentic RAG",
    description: "A RAG application with retrieval, reranking, query planning, streaming responses, and OpenSearch hybrid search behind a FastAPI backend.",
    repo: "Agentic-RAG",
    icon: "search",
    tags: ["RAG", "OpenSearch", "AWS Bedrock"],
  },
  {
    category: "AGENT FRAMEWORKS · LEARNING",
    name: "LangGraph Workflows",
    description: "Learning notebooks, study notes, and Python examples covering prompt chaining, routing, evaluator loops, subgraphs, and human-in-the-loop workflows.",
    repo: "LangGraph",
    icon: "layers",
    tags: ["LangGraph", "Python", "Notebooks"],
  },
  {
    category: "DOCUMENT AI · PROTOTYPE",
    name: "RAG Chatbot",
    description: "An early document-chatbot prototype with Python modules for parsing, chunking, embedding, and retrieval, plus notebook experiments.",
    repo: "RAG-Chatbot",
    icon: "doc",
    tags: ["Python", "Retrieval", "Document AI"],
  },
];

export function projectUrl(repo: string) {
  return `https://github.com/bhaiyasingh45/${repo}`;
}
