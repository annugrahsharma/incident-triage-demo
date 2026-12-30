/* Independent fictional demo. No external calls or former-employer code. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TriageDemo = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const THRESHOLD = 5;
  const scenarios = {
    alternate: {
      label: "Severe incident; safe fallback available",
      incidentId: "DEMO-001",
      alert: { route: "DEMO-PRIMARY", baselineRate: 94, currentRate: 83 },
      merchants: [
        { id: "Fictional A", route: "DEMO-PRIMARY", demand: 40, maxCost: 1.5 },
        { id: "Fictional B", route: "DEMO-PRIMARY", demand: 30, maxCost: 1.2 },
        { id: "Fictional C", route: "DEMO-OTHER", demand: 15, maxCost: 1.3 }
      ],
      candidates: [
        { id: "DEMO-BACKUP-1", cost: 1.1, availableCapacity: 90, available: true },
        { id: "DEMO-BACKUP-2", cost: 0.9, availableCapacity: 30, available: true },
        { id: "DEMO-BACKUP-3", cost: 1.4, availableCapacity: 100, available: true }
      ]
    },
    blocked: {
      label: "Severe incident; alternatives fail constraints",
      incidentId: "DEMO-002",
      alert: { route: "DEMO-PRIMARY", baselineRate: 95, currentRate: 79 },
      merchants: [
        { id: "Fictional D", route: "DEMO-PRIMARY", demand: 50, maxCost: 1.0 },
        { id: "Fictional E", route: "DEMO-PRIMARY", demand: 20, maxCost: 1.5 }
      ],
      candidates: [
        { id: "DEMO-FULL", cost: 0.7, availableCapacity: 10, available: true },
        { id: "DEMO-EXPENSIVE", cost: 1.2, availableCapacity: 100, available: true },
        { id: "DEMO-OFFLINE", cost: 0.8, availableCapacity: 90, available: false }
      ]
    },
    noise: {
      label: "Below alert threshold",
      incidentId: "DEMO-003",
      alert: { route: "DEMO-PRIMARY", baselineRate: 94, currentRate: 92 },
      merchants: [{ id: "Fictional F", route: "DEMO-PRIMARY", demand: 30, maxCost: 1.5 }],
      candidates: [{ id: "DEMO-BACKUP-1", cost: 0.9, availableCapacity: 100, available: true }]
    }
  };
  const clone = value => JSON.parse(JSON.stringify(value));
  function nonempty(v) { return typeof v === "string" && v.trim().length > 0; }
  function isNumber(v, max = Infinity) { return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max; }
  function uniqueIds(items) { return new Set(items.map(x => x.id)).size === items.length; }
  function validate(input) {
    if (!input || !nonempty(input.incidentId) || !input.alert ||
        !nonempty(input.alert.route) || !isNumber(input.alert.baselineRate, 100) ||
        !isNumber(input.alert.currentRate, 100) || !Array.isArray(input.merchants) ||
        !Array.isArray(input.candidates)) throw new TypeError("Invalid incident input");
    if (!input.merchants.every(m => m && nonempty(m.id) && nonempty(m.route) && isNumber(m.demand) && isNumber(m.maxCost)) ||
        !uniqueIds(input.merchants)) throw new TypeError("Invalid or duplicate merchant");
    if (!input.candidates.every(c => c && nonempty(c.id) && isNumber(c.cost) &&
          isNumber(c.availableCapacity) && typeof c.available === "boolean") ||
        !uniqueIds(input.candidates)) throw new TypeError("Invalid or duplicate candidate");
  }
  function event(log, stage, detail) { log.push({ sequence: log.length + 1, stage, detail }); }
  function run(input) {
    validate(input);
    const log = [];
    const decline = input.alert.baselineRate - input.alert.currentRate;
    const result = {
      incidentId: input.incidentId, decline, threshold: THRESHOLD,
      impacted: [], demand: 0, costCap: null, candidates: [],
      recommendation: null, draft: null, status: "stopped", log,
      synthetic: true, externalActions: 0
    };
    if (decline < THRESHOLD) {
      event(log, "Detect", "Below illustrative threshold; stop");
      return result;
    }
    event(log, "Detect", "Alert meets illustrative threshold");
    const impacted = input.merchants.filter(m => m.route === input.alert.route);
    result.impacted = impacted.map(m => m.id);
    event(log, "Impact assessment", impacted.length + " affected fictional merchant(s)");
    if (!impacted.length) {
      event(log, "Recommendation", "No matching merchant assignments; hold");
      result.status = "held";
      return result;
    }
    result.demand = impacted.reduce((sum, m) => sum + m.demand, 0);
    result.costCap = Math.min(...impacted.map(m => m.maxCost));
    result.candidates = input.candidates.map(c => {
      const reasons = [];
      if (c.id === input.alert.route) reasons.push("Same route as incident");
      if (!c.available) reasons.push("Unavailable");
      if (c.availableCapacity < result.demand) reasons.push("Insufficient capacity");
      if (c.cost > result.costCap) reasons.push("Over merchant cost cap");
      return { id: c.id, cost: c.cost, availableCapacity: c.availableCapacity, eligible: reasons.length === 0, reasons };
    });
    const eligible = result.candidates.filter(c=>c.eligible).sort((a,b)=>a.cost-b.cost || b.availableCapacity-a.availableCapacity || a.id.localeCompare(b.id));
    if (!eligible.length) {
      event(log, "Recommendation", "No candidate meets all constraints; hold");
      result.status = "held";
      return result;
    }
    result.recommendation = eligible[0].id;
    event(log, "Recommendation", "Suggested " + result.recommendation + "; human review required");
    result.draft = "SIMULATED DRAFT — We detected degraded performance on a fictional payment route and are reviewing a possible mitigation. This is a demo notice, not a communication to customers.";
    event(log, "Draft", "Prepared fictional notice; not sent");
    result.status = "pending_review";
    return result;
  }
  function review(result, decision) {
    if (!result || result.status !== "pending_review" || !result.recommendation || !result.draft)
      throw new Error("Only a pending recommendation can be reviewed");
    if (decision !== "approve" && decision !== "reject") throw new TypeError("Decision must be approve or reject");
    const updated=clone(result);
    updated.status=decision==="approve"?"approved_simulation":"rejected";
    event(updated.log, "Human review", decision==="approve"?"Approved in simulation only; nothing sent or changed":"Rejected by reviewer; nothing sent or changed");
    return updated;
  }
  return { THRESHOLD, scenarios, run, review };
});
