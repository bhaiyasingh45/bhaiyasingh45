// Examples identify overlapping capabilities, not equivalent products or company risk ratings.
// Official product pages checked 16 December 2026; keep links beside the examples.
export const exposures = [
  {
    id: "assistants", name: "Computer-use and browser agents", pressure: "Higher overlap",
    examples: [{ name: "Browser Use", url: "https://browser-use.com/" }, { name: "Skyvern", url: "https://www.skyvern.com/" }],
    impact: "AI carries out interface tasks. These examples focus on browsers; Skydive operates the desktop.",
  },
  {
    id: "automation", name: "RPA and desktop automation", pressure: "Higher overlap",
    examples: [{ name: "UiPath", url: "https://www.uipath.com/" }, { name: "Automation Anywhere", url: "https://www.automationanywhere.com/" }],
    impact: "Simple UI steps face pressure; enterprise orchestration, governance and recovery remain distinct strengths.",
  },
  {
    id: "voice", name: "Voice productivity", pressure: "Partial overlap",
    examples: [{ name: "Wispr Flow", url: "https://wisprflow.ai/" }, { name: "Superwhisper", url: "https://superwhisper.com/" }],
    impact: "Overlap in voice input. These products specialize in dictation, rather than full computer control.",
  },
  {
    id: "guidance", name: "Digital adoption and guidance", pressure: "Higher overlap",
    examples: [{ name: "WalkMe", url: "https://www.walkme.com/" }, { name: "Whatfix", url: "https://whatfix.com/" }],
    impact: "On-screen help overlaps. Managed onboarding, training content and adoption analytics go further.",
  },
  {
    id: "workflows", name: "Workflow automation", pressure: "Mixed exposure",
    examples: [{ name: "Zapier", url: "https://zapier.com/" }, { name: "Make", url: "https://www.make.com/" }],
    impact: "Some simple tasks may shift to desktop agents; event-driven integrations and unattended workflows remain valuable.",
  },
  {
    id: "productivity", name: "AI task and business assistants", pressure: "Mixed exposure",
    examples: [{ name: "Lindy", url: "https://www.lindy.ai/" }, { name: "Relevance AI", url: "https://relevanceai.com/" }],
    impact: "Task execution overlaps, but business-specific context, integrations and agent management differentiate these platforms.",
  },
  {
    id: "vertical", name: "Vertical and domain-specific AI", pressure: "More defensible",
    examples: [{ name: "Harvey (legal)", url: "https://www.harvey.ai/" }, { name: "Abridge (healthcare)", url: "https://www.abridge.com/" }],
    impact: "Specialist knowledge and domain workflows are harder to substitute with general interface control alone.",
  },
] as const;
