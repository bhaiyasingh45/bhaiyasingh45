import type { Metadata } from "next";
import Link from "next/link";
import { ArchitectureExplorer, DecisionHelper } from "./Explorers";
import { ArchitectureOverview, EnterpriseMap, ProviderPortability } from "./SystemVisuals";
import ViewCount from "../../components/ViewCount";
import styles from "./article.module.css";

const title = "MCP or direct tool calling? A visual guide for enterprise AI";
const description = "Building an enterprise agent application? Compare direct tools and MCP with interactive diagrams, an invoice workflow and a practical decision guide.";
const url = "https://www.bhaiyasingh.com/writing/mcp-vs-tool-calling";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, type: "article",
    publishedTime: "2026-11-29T00:00:00+04:00",
    modifiedTime: "2026-12-01T00:00:00+04:00",
    authors: ["Bhaiya Singh"],
  },
  twitter: { card: "summary", title, description },
};

const comparison = [
  ["Best starting fit", "One application owns the integration and runtime.", "Independent applications need a common interface, or a suitable server already exists."],
  ["Tool discovery", "Your application registers or loads tool definitions.", "The client can discover definitions through the MCP protocol."],
  ["Business logic", "Lives in a handler or reusable service you control.", "Lives behind server tools; it can call the very same service."],
  ["Reuse", "Share a library or internal service; adapt it for each runtime as needed.", "Compatible clients use the same protocol, with client-specific setup and testing."],
  ["Changing models", "Adapt provider-specific schemas and the call/result loop; business functions can stay shared.", "The server-side tool contract can stay stable. The host still needs model integration and compatibility testing."],
  ["Operations", "No MCP server to operate; existing services still need owners.", "A remote server adds deployment, access, compatibility and availability work."],
  ["Latency and cost", "Measure the actual handler and backend path.", "Measure discovery, payloads and transport too. MCP does not guarantee lower cost or latency."],
  ["Security", "Enforce caller identity, access and execution policy.", "Enforce those same controls plus the client/server trust boundary."],
];

export default function ArticlePage() {
  return (
    <article className={styles.article}>
      <Link href="/writing" className={styles.back}>← All articles</Link>
      <header className={styles.header}>
        <span className={styles.category}>Agentic AI / Architecture</span>
        <h1>MCP or direct tool calling?</h1>
        <p className={styles.lead}>A visual guide for teams connecting enterprise AI agents to the systems they already run.</p>
        <div className={styles.byline}>
          <span>By Bhaiya Singh</span><time dateTime="2026-11-29">29 November 2026</time><span>Updated 1 December 2026</span><ViewCount path="/writing/mcp-vs-tool-calling" />
        </div>
      </header>

      <aside className={styles.takeaway} aria-label="The starting recommendation">
        <strong>Start with the consumer of your integration.</strong>
        <p>For one application you own, direct tools are often enough. When several independent applications need the same capabilities, evaluate MCP. If a suitable MCP server already exists, evaluate reusing it before building another integration.</p>
      </aside>

      <ArchitectureOverview />

      <nav className={styles.contents} aria-label="Article contents">
        <a href="#three-layers">The three layers</a>
        <a href="#system-map">Agents and systems</a>
        <a href="#request-path">Follow a request</a>
        <a href="#enterprise-example">Enterprise example</a>
        <a href="#model-portability">Changing models</a>
        <a href="#comparison">Compare the choices</a>
        <a href="#decision">Choose a starting point</a>
        <a href="#production">Build for production</a>
      </nav>

      <section id="three-layers" className={styles.section}>
        <h2>First, separate the API, the tool and MCP</h2>
        <div className={styles.prose}>
          <p>Your company already has an ERP, a CRM, an HR platform and a ticketing system. Now you are building an assistant to automate work across them. Should you call their APIs through tools, or build an MCP server?</p>
          <p>The terms describe different layers. <strong>An API provides system access. A tool gives the agent a named capability. MCP provides a standard interface for exposing capabilities to compatible AI applications.</strong> An MCP tool can call the same API as a direct tool. The protocol does not replace that API. See the <a href="https://modelcontextprotocol.io/docs/learn/architecture">official MCP architecture overview</a>.</p>
        </div>
        <dl className={styles.terms}>
          <div><dt>API</dt><dd>The enterprise system’s interface.<br /><code>GET /invoices/INV-1042</code></dd></div>
          <div><dt>Tool</dt><dd>The capability described to the model.<br /><code>get_invoice_status(invoice_id)</code></dd></div>
          <div><dt>MCP</dt><dd>The client/server interface used to discover and invoke tools.<br /><code>tools/list → tools/call</code></dd></div>
        </dl>
        <div className={styles.prose}>
          <p>In direct function calling, the model proposes a function name and structured arguments; your application executes the handler and returns its result. The model itself does not make that business API call. <a href="https://developers.openai.com/api/docs/guides/function-calling">OpenAI’s function-calling guide</a> shows this execution loop.</p>
          <p>With MCP, the host application uses an MCP client to reach a server. That server exposes tools and executes their implementations. This guide focuses on tools; MCP also supports resources and prompts. <a href="https://modelcontextprotocol.io/docs/learn/architecture">See the protocol’s participants and primitives</a>.</p>
        </div>
      </section>

      <section id="system-map" className={styles.section}>
        <h2>How multiple agents reach multiple systems</h2>
        <p className={styles.prose}>The host coordinates three agents. Its MCP clients connect them to tools for finance, customer context and task creation. Select a task to follow its path. The procurement application shows why a shared interface can become useful beyond this one host.</p>
        <EnterpriseMap />
        <p className={`${styles.prose} ${styles.smallNote}`}>The host creates an MCP client for each connected server; the model works through the host. See the <a href="https://modelcontextprotocol.io/docs/learn/architecture">official MCP architecture</a>. Server groupings here are an illustrative design choice.</p>
      </section>

      <section id="request-path" className={styles.section}>
        <h2>Same request. Two integration routes.</h2>
        <p className={styles.prose}>Keep the business task fixed and change how the application reaches it. Switch routes, then select each step to follow the request and result.</p>
        <ArchitectureExplorer />
        <p className={`${styles.prose} ${styles.smallNote}`}>Protocol details: <a href="https://modelcontextprotocol.io/specification/latest/server/tools">MCP tool discovery and invocation</a>. The direct execution loop follows the function-calling guide linked above. Some providers can manage the MCP client for you; see <a href="https://developers.openai.com/api/docs/guides/tools-connectors-mcp">OpenAI’s remote MCP integration</a>.</p>
      </section>

      <section id="enterprise-example" className={styles.section}>
        <h2>Picture an invoice operations assistant</h2>
        <div className={styles.prose}>
          <p>A finance employee asks: “Why is this invoice blocked, and can you create a follow-up task?” Your application has a finance agent, a customer-context agent and a workflow coordinator. This is an illustrative design, not a report of a deployed customer system.</p>
        </div>
        <ol className={styles.workflow}>
          <li><h3>Read the invoice</h3><p>A finance capability checks the ERP for the invoice state and blocking reason.</p></li>
          <li><h3>Read customer context</h3><p>A CRM capability retrieves the relevant account owner and open dispute.</p></li>
          <li><h3>Create a follow-up</h3><p>After the required confirmation, a ticketing capability creates one task and returns its reference.</p></li>
        </ol>
        <div className={styles.prose}>
          <p><strong>One application, one owning team:</strong> start with narrow tools such as <code>get_invoice_status</code>, <code>get_account_context</code> and <code>create_follow_up</code>. The agents can share these handlers or a common internal service. Three agents do not require three MCP servers.</p>
          <p><strong>Several independent consumers:</strong> later, a procurement assistant, a support portal and a desktop AI client all need those invoice capabilities. Now a shared MCP interface may be useful. Before building it, check whether the system vendor or your platform team already provides a suitable server.</p>
          <p>The coordinator still owns task order, approvals and recovery. MCP is an integration protocol; it does not decide which agent acts next or make a workflow durable. That orchestration remains an application design responsibility.</p>
        </div>
      </section>

      <section id="model-portability" className={styles.section}>
        <h2>What if you change the model?</h2>
        <div className={styles.prose}>
          <p>You start with one provider, then want another model for cost, quality or deployment reasons. <strong>Direct tool calling can become tightly coupled when provider-specific request and response handling is mixed into your business code.</strong> A provider change can then ripple through every tool integration.</p>
          <p>The provider API formats are not identical. For example, the <a href="https://developers.openai.com/api/docs/guides/function-calling">OpenAI Responses API</a> defines function arguments with <code>parameters</code> and accepts <code>function_call_output</code> results. <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Claude’s Messages API</a> uses <code>input_schema</code>, <code>tool_use</code> and <code>tool_result</code>. <a href="https://ai.google.dev/gemini-api/docs/function-calling">Gemini also has its own function-calling API and SDK flow</a>. These are examples of integration differences, not complete request payloads.</p>
          <p><strong>You do not inherently need a different business function for every model.</strong> Keep <code>get_invoice_status</code> independent of the provider. Translate definitions, call arguments and results in an adapter or a framework that supports the providers you need. Models within one provider may share the same API; verify tool support and behavior for each model you choose.</p>
        </div>
        <ProviderPortability />
        <div className={styles.prose}>
          <p>With MCP, compatible hosts can use the same server-side tool definitions and execution interface. The host or its framework still bridges those tools to its model. MCP does not make a model support unsupported schemas, guarantee identical tool choices, or remove provider-specific streaming and result handling. Its scope is the client/server protocol, as described in the <a href="https://modelcontextprotocol.io/docs/learn/architecture">MCP architecture overview</a>.</p>
          <p>My recommendation: use a provider adapter when your main problem is changing models inside one application. Evaluate MCP when you also need a reusable tool connection across independent hosts. Both approaches can keep the business function shared; both need evaluation when the model changes.</p>
        </div>
      </section>

      <section id="comparison" className={styles.section}>
        <h2>What changes when you introduce MCP?</h2>
        <p className={styles.prose}>These are design tradeoffs, not performance measurements. Direct tools can be reusable and centrally governed too; MCP offers a standard protocol at the integration boundary.</p>
        <div className={styles.tableWrap} role="region" aria-label="Integration comparison table, scroll horizontally on small screens" tabIndex={0}>
          <table className={styles.table}>
            <caption>Direct tools and tools exposed through MCP</caption>
            <thead><tr><th scope="col">Consideration</th><th scope="col">Direct tool calling</th><th scope="col">Tools through MCP</th></tr></thead>
            <tbody>{comparison.map(([label, direct, mcp]) => <tr key={label}><th scope="row">{label}</th><td>{direct}</td><td>{mcp}</td></tr>)}</tbody>
          </table>
        </div>
        <div className={styles.prose}>
          <p>An existing API is a reason to reuse the system’s business logic; it does not settle the choice of agent interface. Likewise, many backend applications do not automatically justify MCP. Ask how many independently maintained consumers need a common capability.</p>
          <p>There are exceptions to either default. A single app may benefit from a ready-made MCP server. Several apps may already share a stable internal SDK. Choose based on the integration work you can actually remove and the service ownership you can support.</p>
        </div>
      </section>

      <section id="decision" className={styles.section}>
        <h2>Where should your project start?</h2>
        <p className={styles.prose}>Use three questions to make the initial tradeoff explicit. A “no” on system access takes priority; a protocol adapter cannot create missing access to the underlying application.</p>
        <DecisionHelper />
      </section>

      <section className={styles.section}>
        <h2>Keep the business capability reusable</h2>
        <div className={styles.prose}>
          <p>My implementation recommendation is to keep the adapter thin. Put invoice rules, identity checks and data mapping in one service. A direct tool handler and an MCP tool can both call that service. You can start small without duplicating the business logic when another client arrives.</p>
        </div>
        <figure className={styles.reuse}>
          <div className={styles.adapters}><span>Direct tool handler</span><span>MCP tool adapter</span></div>
          <p aria-hidden="true">↓</p>
          <div className={styles.sharedService}><strong>Shared invoice capability</strong><span>Authorization · Validation · Business rules · API mapping</span></div>
          <p aria-hidden="true">↓</p>
          <figcaption>Existing ERP API</figcaption>
        </figure>
        <div className={styles.prose}>
          <p>Expose business actions people recognize. Prefer <code>get_invoice_status</code> to a generic <code>call_any_api</code> tool. A small, well-described contract is easier to evaluate and constrain than an unrestricted gateway over every endpoint.</p>
          <p>If the system has no supported API, investigate its SDK, events, approved exports or UI automation with its owner. MCP can wrap an implementation, including automation, but it cannot make a brittle implementation reliable by itself.</p>
        </div>
      </section>

      <section id="production" className={styles.section}>
        <h2>Make the production responsibilities explicit</h2>
        <div className={styles.prose}>
          <p>The following is the review I would run before releasing either design:</p>
          <ul>
            <li><strong>Identity and access:</strong> carry a trusted caller identity and enforce tenant and record permissions in the service. A model-supplied customer ID is input, not proof of access.</li>
            <li><strong>Writes and retries:</strong> separate reading an invoice from creating a task. Decide which actions need confirmation, make retried writes idempotent and define how partial failures are reconciled.</li>
            <li><strong>Tool contracts:</strong> validate arguments, bound result sizes, return useful errors and test forbidden operations as well as successful ones. Tool output is untrusted data.</li>
            <li><strong>Operations:</strong> set timeouts, trace calls across adapters and services, and assign owners. Measure representative latency, success rate and total workflow cost before claiming either route is faster or cheaper.</li>
          </ul>
          <p>For MCP, review the additional boundary between the client and server. The protocol defines authorization for HTTP transports, but you must implement and configure it. It does not supply your invoice-level permission policy. <a href="https://modelcontextprotocol.io/specification/latest/basic/authorization">See MCP authorization</a>.</p>
          <p>Do not blindly pass client tokens through to downstream APIs. Validate token audience and use the appropriate downstream authorization flow. Review server trust and tool access against the <a href="https://modelcontextprotocol.io/specification/latest/basic/security_best_practices">official MCP security guidance</a>.</p>
          <p>For a new enterprise project, I would implement one useful capability, validate the full workflow and keep its business logic reusable. Introduce MCP when its common interface solves a concrete consumer need, with a team ready to own it.</p>
        </div>
      </section>

      <section className={`${styles.section} ${styles.references}`} aria-labelledby="references-heading">
        <h2 id="references-heading">Sources and further reading</h2>
        <p>Original references checked on 29 November 2026; provider differences and architecture checked on 1 December 2026. The architecture recommendations and enterprise scenario are the author’s guidance; no benchmark results are implied.</p>
        <ul>
          <li><a href="https://modelcontextprotocol.io/docs/learn/architecture">MCP architecture overview</a>: hosts, clients, servers and protocol scope.</li>
          <li><a href="https://modelcontextprotocol.io/specification/latest/server/tools">MCP tools specification</a>: discovery, schemas and invocation.</li>
          <li><a href="https://developers.openai.com/api/docs/guides/function-calling">OpenAI function calling</a>: the model/application execution loop.</li>
          <li><a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Claude tool use</a> and <a href="https://ai.google.dev/gemini-api/docs/function-calling">Gemini function calling</a>: provider-specific tool definitions and execution flows.</li>
          <li><a href="https://developers.openai.com/api/docs/guides/tools-connectors-mcp">OpenAI MCP servers</a>: an example of provider-managed remote tool access.</li>
          <li><a href="https://modelcontextprotocol.io/specification/latest/basic/authorization">MCP authorization</a> and <a href="https://modelcontextprotocol.io/specification/latest/basic/security_best_practices">security best practices</a>: transport authorization and trust boundaries.</li>
        </ul>
      </section>
    </article>
  );
}
