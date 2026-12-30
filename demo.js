const { scenarios, run, review } = require("./triage.js");
const pending = run(scenarios.alternate);
console.log("Fictional workflow before human review:", JSON.stringify(pending, null, 2));
const approved = review(pending, "approve");
console.log("Simulated human approval (no external action):", JSON.stringify(approved.log.at(-1), null, 2));
