# ADR 0025: A verified AI Lab catalogue

Date: 2026-12-19

## Context
The AI Lab page listed four experiments in page source. On 2026-12-19, "MCP & Tooling" linked to `github.com/bhaiyasingh45/MCP`, which returned 404. "Fine-tuning" linked to `LoRA-Fine-Tuning`, which contains only a README, the same placeholder pattern ADR 0009 removed from Projects. "Agentic Workflows" duplicated a Projects entry.

## Decision
Move the catalogue to `app/lib/lab.ts` and list only repositories whose committed tree was checked on 2026-12-19 to contain implementation files:

| Experiment | Repository | Extra link |
| --- | --- | --- |
| Ticket Booking MCP Server | Ticket-Booking-MCP | Native article on MCP vs direct tool calling |
| FunctionGemma Router | FunctionGemma-Finetuning | Medium write-up |
| TOON vs JSON Benchmark | JSON-vs-TOON | Medium write-up |
| Redline Horizon (playable) | redline-horizon-game | Live GitHub Pages build (HTTP 200) and the build video |
| A2A Agent Protocol | A2A-Agent-Protocol | — |
| LangChain Deep Agents | LangChain-DeepAgent | — |

Excluded after inspection: MCP (404), LoRA-Fine-Tuning (README only), ChatGPT-Slash-Image-Commands and Google-Gemini-Omni-Avatar-Guide (no code), Spec-Driven-Development-SDD (no code), Browser-Agents (a single 1 KB script without a README), Gmail-MCP-Server (code but no README to describe it from), and Agentic-Workflow-App (already in Projects).

## Alternatives
- **Fetch repositories live from the GitHub API**: adds rate limits and API availability to rendering, and repository size does not prove there is code (ADR 0009).

## Consequences
- The page, the terminal's `lab` command and the command palette all read `lab.ts`.
- Verify committed implementation files before adding an entry; no repository was modified or deleted.
