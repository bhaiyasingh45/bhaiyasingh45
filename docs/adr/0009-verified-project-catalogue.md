# ADR 0009: One verified project catalogue

Date: 2026-12-05

## Context
Home and Projects had independent arrays, including placeholders. A read-only GitHub API audit fetched all 75 public repository entries, recursive committed trees for ten candidates, and public READMEs for the six selected projects. Repository size alone is unreliable: SQL-MCP-Server reports size 3 but contains only README.md. The three excluded repositories have committed READMEs; they are not repositories with no commits.

## Decision
Use `website/app/lib/projects.ts` for both pages: home renders the first four entries, Projects all six. Showcase applications/demos first, learning projects afterwards. Descriptions reflect public source and READMEs, not runtime testing or claimed deployed demos. Do not modify or delete any GitHub repositories.

| Included repository | Committed files | Evidence |
| --- | ---: | --- |
| [IRCTC-Clone-Sarvam-AI](https://github.com/bhaiyasingh45/IRCTC-Clone-Sarvam-AI) | 85 | React voice/booking screens and server proxy; README identifies mock trains and a demo |
| [Bhojpuri-Guide-Gemini-Live-API](https://github.com/bhaiyasingh45/Bhojpuri-Guide-Gemini-Live-API) | 25 | server.py, static/index.html, tests; README describes India/Abu Dhabi voice regions |
| [Agentic-Workflow-App](https://github.com/bhaiyasingh45/Agentic-Workflow-App) | 95 | React Flow UI, FastAPI routers and LangGraph engine modules |
| [Agentic-RAG](https://github.com/bhaiyasingh45/Agentic-RAG) | 76 | FastAPI routes, planning/retrieval/reranking agents and UI; README describes OpenSearch |
| [LangGraph](https://github.com/bhaiyasingh45/LangGraph) | 17 | Workflow notebooks, notes and Python example; labelled learning work |
| [RAG-Chatbot](https://github.com/bhaiyasingh45/RAG-Chatbot) | 13 | Python parsing/chunking/embedding/retrieval modules and notebooks; README still says Coming Soon, so labelled early prototype |

| Removed listing | Committed contents | Git tree SHA returned by audit |
| --- | --- | --- |
| SQL-MCP-Server | README.md only | 76b463b48983b4852b2b060f5f0537449fdebe57 |
| Knowledge-Graph-RAG | README.md only | 70b2217897720c31f14ebffb21eb537a216e3295 |
| Reasoning-Model-From-Scratch | README.md only | 0ae371cb972d95f9eb27fc9848258b95ad889faa |

The hashes above identify Git trees, not commits. The warehouse-route demo and personal profile/site were also inspected but not needed for this selection. No credential files were opened, and no applications were executed.

## Alternatives
A live list filtered by repository size would repeat the SQL placeholder mistake and add API availability/rate limits to rendering. Duplicated static arrays would drift again. Deleting repositories is unnecessary for a website cleanup.

## Consequences
The site stays server rendered without runtime GitHub requests. Catalogue order controls home selection. Recheck committed implementation files and descriptions before adding or restoring an entry; preserve the measured exclusion evidence so placeholders are not accidentally reintroduced.
