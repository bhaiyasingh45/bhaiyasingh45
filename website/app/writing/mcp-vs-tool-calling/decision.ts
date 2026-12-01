export type DecisionAnswers = {
  integration: "yes" | "no";
  consumers: "one" | "shared";
  existing: "yes" | "no";
};

export function recommendIntegration({ integration, consumers, existing }: DecisionAnswers) {
  if (integration === "no") return {
    title: "Resolve system access first",
    text: "Identify a supported API, SDK, export, event feed or approved automation path. A new MCP server cannot create an integration the underlying system does not offer. Then revisit the interface decision.",
    next: "Next step: agree the supported access path with the system owner.",
  };

  if (existing === "yes") return {
    title: "Evaluate the existing MCP server",
    text: "You may be able to reuse it even for a single application. Check the required operations, hosting and identity model, permissions, support, client compatibility and reliability before writing your own adapter.",
    next: "Next step: test one real workflow against the existing server.",
  };

  if (consumers === "shared") return {
    title: "Consider a thin MCP server",
    text: "Independently maintained applications need the same capability. A standard discovery and invocation interface may reduce repeated adapter work. Put it over a reusable business service and assign an owner for its operation.",
    next: "Next step: validate the same tool contract in two intended clients.",
  };

  return {
    title: "Start with direct tools",
    text: "One application owns the runtime and the integration. A small handler over a reusable business service is a sensible starting point, even if several agents inside that application use it. Add MCP when actual consumers justify it.",
    next: "Next step: implement and evaluate one narrowly scoped capability.",
  };
}
