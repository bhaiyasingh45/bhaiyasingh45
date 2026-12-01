"use client";

import { useState } from "react";
import { recommendIntegration, type DecisionAnswers } from "./decision";
import styles from "./article.module.css";

const paths = {
  direct: {
    label: "Direct tool calling",
    nodes: [
      ["AI application", "Model proposes a tool call"],
      ["Your runtime", "Validates and runs the handler"],
      ["Invoice service", "Enforces business rules"],
      ["ERP API", "Returns invoice data"],
    ],
    steps: [
      ["Define", "Your application supplies get_invoice_status and its input schema to the model. The handler is code you own."],
      ["Choose", "For “Check invoice INV-1042”, the model proposes get_invoice_status with invoice_id: INV-1042. A proposal is not permission to execute."],
      ["Execute", "Your runtime validates the arguments and caller identity. The handler invokes the invoice service, which checks access and calls the ERP API."],
      ["Return", "Your application sends the tool result back to the model, which explains the invoice status to the user."],
    ],
    note: "The application owns tool registration and dispatch. The handler may call a remote service; “direct” does not mean everything runs in one process.",
  },
  mcp: {
    label: "Tools through MCP",
    nodes: [
      ["AI application", "Model proposes a tool call"],
      ["MCP client", "Lives in the host application"],
      ["MCP server", "Exposes and executes the tool"],
      ["Invoice service", "Enforces business rules"],
      ["ERP API", "Returns invoice data"],
    ],
    steps: [
      ["Discover", "The host’s MCP client lists the permitted tools with tools/list. The host makes relevant definitions available to the model; discovery is not repeated for every invoice."],
      ["Choose", "The model proposes the same get_invoice_status call with invoice_id: INV-1042. The host applies its execution policy."],
      ["Invoke", "The MCP client sends tools/call to the configured server. In this illustration, the client-to-server boundary uses remote HTTP."],
      ["Execute", "The server validates the caller and arguments, then invokes the same invoice service. That service still checks access before calling the ERP API."],
      ["Return", "The server returns the result through the MCP client. The host provides it to the model to explain to the user."],
    ],
    note: "MCP standardizes discovery and invocation between client and server. The invoice service and ERP API still do the business work. Local MCP servers are also possible.",
  },
};

export function ArchitectureExplorer() {
  const [route, setRoute] = useState<keyof typeof paths>("direct");
  const [step, setStep] = useState(0);
  const path = paths[route];

  return (
    <div className={styles.explorer}>
      <fieldset className={styles.routePicker}>
        <legend>Choose the integration route</legend>
        {(["direct", "mcp"] as const).map((value) => (
          <label key={value} className={route === value ? styles.selectedRoute : ""}>
            <input type="radio" name="integration-route" value={value} checked={route === value}
              onChange={() => { setRoute(value); setStep(0); }} />
            {paths[value].label}
          </label>
        ))}
      </fieldset>
      <p className={styles.request}>“Check the status of invoice INV-1042.”</p>
      <figure className={styles.architecture}>
        <ol className={styles.path} aria-label={`${path.label} request path`}>
          {path.nodes.map(([title, description]) => (
            <li key={title} className={title === "MCP server" ? styles.mcpNode : ""}>
              <strong>{title}</strong><span>{description}</span>
            </li>
          ))}
        </ol>
        <figcaption>{path.note}</figcaption>
      </figure>
      <div className={styles.trace}>
        <p id="trace-label"><strong>Trace the request</strong> <span>Select a step to see who does what.</span></p>
        <ol className={styles.steps} aria-labelledby="trace-label">
          {path.steps.map(([label], index) => (
            <li key={label}>
              <button type="button" aria-current={step === index ? "step" : undefined}
                aria-controls="request-step" onClick={() => setStep(index)}>
                <span>{index + 1}</span>{label}
              </button>
            </li>
          ))}
        </ol>
        <p id="request-step" className={styles.stepDetail} role="status" aria-live="polite" aria-atomic="true">
          <strong>{step + 1}. {path.steps[step][0]}.</strong> {path.steps[step][1]}
        </p>
      </div>
      <p className={styles.smallNote}>Illustration only. These controls do not connect to any enterprise system.</p>
    </div>
  );
}

export function DecisionHelper() {
  const [integration, setIntegration] = useState<DecisionAnswers["integration"]>("yes");
  const [consumers, setConsumers] = useState<DecisionAnswers["consumers"]>("one");
  const [existing, setExisting] = useState<DecisionAnswers["existing"]>("no");
  const recommendation = recommendIntegration({ integration, consumers, existing });

  return (
    <div className={styles.decision}>
      <div className={styles.questions}>
        <label htmlFor="integration">Is there a usable integration path?
          <select id="integration" value={integration} onChange={(event) => setIntegration(event.target.value as DecisionAnswers["integration"])}>
            <option value="yes">Yes, an API, SDK or approved connector</option>
            <option value="no">No supported path identified yet</option>
          </select>
        </label>
        <label htmlFor="consumers">Who needs these capabilities?
          <select id="consumers" value={consumers} onChange={(event) => setConsumers(event.target.value as DecisionAnswers["consumers"])}>
            <option value="one">One application, including its internal agents</option>
            <option value="shared">Several independently maintained apps or clients</option>
          </select>
        </label>
        <label htmlFor="existing">Is a suitable MCP server already available?
          <select id="existing" value={existing} onChange={(event) => setExisting(event.target.value as DecisionAnswers["existing"])}>
            <option value="no">No, we would need to build and own it</option>
            <option value="yes">Yes, there is a candidate to evaluate</option>
          </select>
        </label>
      </div>
      <div className={styles.recommendation} role="status" aria-live="polite" aria-atomic="true">
        <span>Suggested starting point</span>
        <h3>{recommendation.title}</h3>
        <p>{recommendation.text}</p>
        <strong>{recommendation.next}</strong>
      </div>
      <p className={styles.smallNote}>An editorial decision guide, not a benchmark. Network constraints, latency budgets and operational ownership can change the choice.</p>
    </div>
  );
}
