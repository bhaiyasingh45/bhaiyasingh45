export const siteUrl = "https://www.bhaiyasingh.com";
export const links = {
  youtube: "https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw",
  youtubeChannelId: "UCqNDrttqajD59JbHwVVmaUw",
  linkedin: "https://www.linkedin.com/in/bhaiyasingh45/",
  github: "https://github.com/bhaiyasingh45",
  huggingface: "https://huggingface.co/bhaiyasingh45",
  medium: "https://medium.com/@bhaiyasingh45",
  mediumFeed: "https://medium.com/feed/@bhaiyasingh45",
};

export const profile = {
  name: "Bhaiya Singh",
  role: "Lead AI Engineer",
  company: "Nagarro",
  location: "Dubai",
  tagline: "I build practical AI-powered systems.",
};

/** Primary navigation, shared by the header, footer, command palette and terminal. */
export const navigation = [
  { href: "/", label: "Home", command: "home" },
  { href: "/about", label: "About", command: "about" },
  { href: "/projects", label: "Projects", command: "projects" },
  { href: "/next-shift", label: "Next Shift", command: "next-shift" },
  { href: "/certifications", label: "Certifications", command: "certifications" },
  { href: "/youtube", label: "YouTube", command: "youtube" },
  { href: "/writing", label: "Blog", command: "blog" },
  { href: "/lab", label: "AI Lab", command: "lab" },
  { href: "/contact", label: "Contact", command: "contact" },
] as const;

export const socials = [
  { key: "linkedin", label: "LinkedIn", href: links.linkedin },
  { key: "github", label: "GitHub", href: links.github },
  { key: "youtube", label: "YouTube", href: links.youtube },
  { key: "huggingface", label: "Hugging Face", href: links.huggingface },
  { key: "medium", label: "Medium", href: links.medium },
] as const;

/** Topics rotated in the hero and listed by the terminal's `stack` command. */
export const focusTopics = ["agentic systems", "RAG pipelines", "voice AI", "MCP tooling", "LLM evaluation"];

/**
 * Tools grouped by job, shown on About and by the terminal's `stack` command. Every entry is
 * backed by a listed project, lab repository, certification or video.
 */
export const toolbox = [
  { area: "LLMs & GenAI", tools: ["Claude", "GPT", "Gemini", "FunctionGemma fine-tuning"] },
  { area: "Agents", tools: ["LangGraph", "CrewAI", "MCP", "A2A", "Deep Agents"] },
  { area: "Retrieval", tools: ["RAG", "OpenSearch hybrid search", "Reranking"] },
  { area: "Voice", tools: ["Gemini Live", "Sarvam AI"] },
  { area: "Cloud & data", tools: ["Azure", "AWS Bedrock", "Databricks"] },
  { area: "Apps", tools: ["Python", "FastAPI", "React", "Streamlit"] },
];
