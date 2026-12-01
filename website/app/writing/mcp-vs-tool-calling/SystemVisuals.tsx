"use client";

import { useId, useState } from "react";
import styles from "./visuals.module.css";

const capabilities = [
  { agent: "Finance", tool: "Invoice tools", server: "Finance MCP", system: "ERP", api: "Invoice API", task: "Check an invoice", request: "get_invoice_status", result: "The ERP returns the invoice state. The finance server returns a tool result through its MCP client to the host, which gives it to the finance agent. Another application can reuse that same server.", },
  { agent: "Customer", tool: "Account tools", server: "Customer MCP", system: "CRM", api: "Account API", task: "Look up an account", request: "get_account_context", result: "The CRM returns the permitted customer information. The customer server returns it through its MCP client to the host and customer agent. The host coordinates any next step.", },
  { agent: "Operations", tool: "Task tools", server: "Workflow MCP", system: "Ticketing", api: "Task API", task: "Create a follow-up", request: "create_follow_up", result: "After the host applies its approval policy, the workflow server validates access and creates a task through the ticketing API. Its reference returns through the MCP client to the operations agent.", },
];

function Box({ x, y, width, label, detail, kind = "tool", active = false, height = 70 }: {
  x: number; y: number; width: number; label: string; detail?: string;
  kind?: "host" | "agent" | "tool" | "system"; active?: boolean; height?: number;
}) {
  return (
    <g className={`${styles.node} ${styles[kind]} ${active ? styles.activeNode : ""}`}>
      <rect x={x} y={y} width={width} height={height} rx={9} />
      <text x={x + width / 2} y={y + (detail ? height / 2 - 3 : height / 2 + 5)} textAnchor="middle" className={styles.nodeLabel}>{label}</text>
      {detail && <text x={x + width / 2} y={y + height / 2 + 19} textAnchor="middle" className={styles.nodeDetail}>{detail}</text>}
    </g>
  );
}

export function ArchitectureOverview() {
  return (
    <section className={styles.overview} aria-labelledby="overview-title">
      <h2 id="overview-title">See the choice at a glance</h2>
      <div className={styles.comparison}>
        <figure>
          <h3>Direct tools</h3>
          <p>A useful start for one application you own.</p>
          <div className={styles.miniDiagram}>
            <div className={styles.miniHost}>
              <strong>One AI application</strong>
              <div className={styles.miniAgents}>{["Finance", "Customer", "Operations"].map((label) => <span key={label}>{label}<small>agent</small></span>)}</div>
              <div className={styles.downArrow} aria-hidden="true">↓</div>
              <div className={styles.miniTool}>Tool handlers + shared business services</div>
            </div>
            <div className={styles.downArrow} aria-hidden="true">↓</div>
            <div className={styles.miniSystems}>{["ERP API", "CRM API", "Ticketing API"].map((label) => <span key={label}>{label}</span>)}</div>
          </div>
          <figcaption>Your runtime owns tool registration and dispatch.</figcaption>
        </figure>
        <figure>
          <h3>Tools through MCP</h3>
          <p>Evaluate when independent apps need shared tools.</p>
          <div className={styles.miniDiagram}>
            <div className={styles.miniApps}><span>Agent application<small>Its MCP client</small></span><span>Another AI app<small>Its MCP client</small></span></div>
            <div className={styles.mergingArrows} aria-hidden="true">↘<span />↙</div>
            <div className={`${styles.miniTool} ${styles.sharedTool}`}>Shared MCP server tools<small>Discover and invoke capabilities</small></div>
            <div className={styles.downArrow} aria-hidden="true">↓</div>
            <div className={styles.miniSystems}>{["ERP API", "CRM API", "Ticketing API"].map((label) => <span key={label}>{label}</span>)}</div>
          </div>
          <figcaption>A common protocol lets compatible hosts reuse tools.</figcaption>
        </figure>
      </div>
      <p className={styles.qualification}>Direct tools can also share services. MCP standardizes the client/server interface; the existing APIs still do the work. A ready-made MCP server can be useful even for one app.</p>
    </section>
  );
}

export function EnterpriseMap() {
  const [selected, setSelected] = useState(0);
  const instance = useId();
  const capability = capabilities[selected];
  const linkClass = (index: number) => `${styles.route} ${index === selected ? styles.highlight : ""}`;

  return (
    <div className={styles.map}>
      <div className={styles.taskButtons} role="group" aria-label="Highlight a business task in the system map">
        {capabilities.map((item, index) => <button key={item.request} type="button" aria-pressed={selected === index} aria-controls="enterprise-route-detail" onClick={() => setSelected(index)}>{item.task}</button>)}
      </div>
      <figure className={styles.topology}>
        <svg className={styles.desktopMap} viewBox="0 0 1000 530" role="img" aria-labelledby={`${instance}-desktop-title ${instance}-desktop-desc`}>
          <title id={`${instance}-desktop-title`}>Multiple agents connect to enterprise systems through MCP</title>
          <desc id={`${instance}-desktop-desc`}>One host application coordinates finance, customer and operations agents. Its MCP clients connect to finance, customer and workflow MCP servers, which call ERP, CRM and ticketing APIs. A second procurement application reuses the finance server. Highlighted task: {capability.task}.</desc>
          <defs><marker id={`${instance}-desktop-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke" /></marker></defs>
          <rect x="16" y="104" width="354" height="397" rx="16" className={styles.hostBoundary} />
          <text x="38" y="133" className={styles.groupLabel}>One AI application (host)</text>
          <text x="38" y="155" className={styles.mapLabel}>Coordinator manages the workflow</text>
          <text x="440" y="151" className={styles.groupLabel}>MCP servers</text>
          <text x="785" y="151" className={styles.groupLabel}>Existing systems</text>
          {capabilities.map((item, i) => {
            const y = 177 + i * 110;
            return <g key={item.request}>
              <path d={`M228 ${y + 35} H260 M346 ${y + 35} H438 M675 ${y + 35} H783`} className={linkClass(i)} markerEnd={`url(#${instance}-desktop-arrow)`} />
              <Box x={38} y={y} width={190} label={`${item.agent} agent`} detail="Proposes a tool call" kind="agent" active={i === selected} />
              <Box x={260} y={y} width={86} label="MCP" detail="client" kind="host" active={i === selected} />
              <Box x={440} y={y} width={235} label={item.server} detail={item.tool} active={i === selected} />
              <Box x={785} y={y} width={195} label={item.system} detail={item.api} kind="system" active={i === selected} />
            </g>;
          })}
          <text x="381" y="194" className={styles.edgeLabel}>MCP</text>
          <text x="709" y="194" className={styles.edgeLabel}>API</text>
          <path d="M760 53 H650 V175" className={`${styles.reuseLink} ${selected === 0 ? styles.highlight : ""}`} markerEnd={`url(#${instance}-desktop-arrow)`} />
          <Box x={760} y={16} width={220} height={74} label="Procurement app" detail="Its own MCP client" kind="host" />
          <text x="666" y="117" className={styles.edgeLabel}>Reuses the invoice tool</text>
        </svg>
        <svg className={styles.mobileMap} viewBox="0 0 400 795" role="img" aria-labelledby={`${instance}-mobile-title ${instance}-mobile-desc`}>
          <title id={`${instance}-mobile-title`}>Agents, MCP tools and enterprise systems</title>
          <desc id={`${instance}-mobile-desc`}>Read from top to bottom: finance, customer and operations agents in one host use its MCP clients. Finance, customer and workflow MCP servers call ERP, CRM and ticketing APIs respectively. A second procurement app also connects to the finance server. Highlighted task: {capability.task}.</desc>
          <defs><marker id={`${instance}-mobile-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke" /></marker></defs>
          <rect x="15" y="15" width="370" height="239" rx="14" className={styles.hostBoundary} />
          <text x="30" y="43" className={styles.groupLabel}>One AI application (host)</text>
          {capabilities.map((item, i) => <g key={item.request}>
            <path d={`M${83 + i * 117} 142 V178 M${83 + i * 117} 238 V329 M${83 + i * 117} 419 V509`} className={linkClass(i)} markerEnd={`url(#${instance}-mobile-arrow)`} />
            <Box x={27 + i * 117} y={72} width={112} label={item.agent} detail="agent" kind="agent" active={i === selected} />
          </g>)}
          <Box x={27} y={178} width={346} height={60} label="MCP clients inside the host" detail="Coordinator manages the workflow" kind="host" />
          <rect x="24" y="282" width="350" height="32" fill="white" />
          <text x="30" y="304" className={styles.groupLabel}>MCP server tools</text>
          <rect x="24" y="463" width="350" height="32" fill="white" />
          <text x="30" y="485" className={styles.groupLabel}>Existing systems and APIs</text>
          {capabilities.map((item, i) => <g key={item.request}>
            <Box x={27 + i * 117} y={331} width={112} height={88} label={item.agent} detail={item.tool} active={i === selected} />
            <Box x={27 + i * 117} y={511} width={112} height={78} label={item.system} detail={item.api} kind="system" active={i === selected} />
          </g>)}
          <path d="M70 697 H8 V375 H25" className={`${styles.reuseLink} ${selected === 0 ? styles.highlight : ""}`} markerEnd={`url(#${instance}-mobile-arrow)`} />
          <Box x={70} y={661} width={280} height={74} label="Procurement application" detail="Its own MCP client" kind="host" />
        </svg>
        <figcaption><span className={styles.legendLine} /> Selected request path <span className={styles.legendDashed} /> Reuse by another application. Results return along the same connections.</figcaption>
      </figure>
      <div id="enterprise-route-detail" className={styles.routeDetail} role="status" aria-live="polite" aria-atomic="true">
        <strong>{capability.task}</strong>
        <p>{capability.agent} agent → host’s MCP client → {capability.server} server → {capability.system} API.</p>
        <code>{capability.request}</code>
        <p>{capability.result}</p>
      </div>
      <p className={styles.qualification}>Illustrative grouping: one server per domain is optional. A server can expose several systems, and several agents can share the host’s clients. Access checks belong at the server and business service. This map makes no live calls.</p>
    </div>
  );
}

export function ProviderPortability() {
  return (
    <figure className={styles.portability}>
      <div className={styles.providers}>
        <div><strong>OpenAI API</strong><span>Tool definitions and results</span></div>
        <div><strong>Claude API</strong><span>Tool definitions and results</span></div>
        <div><strong>Gemini API</strong><span>Tool definitions and results</span></div>
      </div>
      <div className={styles.adapterLayer}><span>Provider adapter or agent framework</span><small>Translates schemas, calls, results and streaming</small></div>
      <div className={styles.portabilityRoutes}>
        <div><strong>Direct route</strong><span>Shared tool handler</span></div>
        <div><strong>MCP route</strong><span>MCP client → MCP server tool</span></div>
      </div>
      <div className={styles.sharedCapability}><strong>One reusable business function</strong><code>get_invoice_status(invoice_id)</code><span>Validation, authorization and the ERP integration</span></div>
      <figcaption>Changing providers can change the adapter. It does not inherently require rewriting the business function. MCP standardizes the tool connection on its side of that boundary.</figcaption>
    </figure>
  );
}
