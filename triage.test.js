const { test } = require("node:test");
const a = require("node:assert/strict");
const { run, review, scenarios } = require("./triage");
const fixture = name => JSON.parse(JSON.stringify(scenarios[name]));
test("alert selects only affected merchants and feasible cheapest fallback", () => {
  const x=run(fixture("alternate")); a.equal(x.status,"pending_review");
  a.deepEqual(x.impacted,["Fictional A","Fictional B"]);
  a.equal(x.demand,70); a.equal(x.costCap,1.2); a.equal(x.recommendation,"DEMO-BACKUP-1");
  a.equal(x.externalActions,0); a.match(x.draft,/SIMULATED DRAFT/);
});
test("candidate failures explain capacity and cost", () => {
  const x=run(fixture("alternate"));
  a.deepEqual(x.candidates.find(c=>c.id==="DEMO-BACKUP-2").reasons,["Insufficient capacity"]);
  a.deepEqual(x.candidates.find(c=>c.id==="DEMO-BACKUP-3").reasons,["Over merchant cost cap"]);
});
test("all candidates blocked yields hold, no recommendation or notice", () => {
  const x=run(fixture("blocked")); a.equal(x.status,"held");
  a.equal(x.recommendation,null); a.equal(x.draft,null);
  a.deepEqual(x.candidates.find(c=>c.id==="DEMO-OFFLINE").reasons,["Unavailable"]);
  a.throws(()=>review(x,"approve"),/pending/);
});
test("below-threshold alert stops before merchant assessment", () => {
  const x=run(fixture("noise")); a.equal(x.status,"stopped"); a.equal(x.log.length,1);
  a.deepEqual(x.impacted,[]); a.equal(x.draft,null);
});
test("human approval is immutable, audited, and produces no external actions", () => {
  const x=run(fixture("alternate")); const y=review(x,"approve");
  a.equal(x.status,"pending_review"); a.equal(y.status,"approved_simulation");
  a.equal(y.externalActions,0); a.match(y.log.at(-1).detail,/simulation only/);
  a.throws(()=>review(y,"approve"),/pending/);
});
test("rejection remains no-action; invalid decision is refused", () => {
  const x=run(fixture("alternate"));
  a.equal(review(x,"reject").status,"rejected");
  a.throws(()=>review(x,"send"),/approve or reject/);
});
test("invalid values and duplicates are rejected", () => {
  let x=fixture("alternate"); x.alert.currentRate=101; a.throws(()=>run(x),/Invalid incident/);
  x=fixture("alternate"); x.merchants.push(x.merchants[0]); a.throws(()=>run(x),/duplicate merchant/);
  x=fixture("alternate"); x.candidates[0].cost=-1; a.throws(()=>run(x),/Invalid or duplicate candidate/);
});
test("no affected merchants produces explicit hold", () => {
  const x=fixture("alternate"); x.merchants=[]; const y=run(x);
  a.equal(y.status,"held"); a.equal(y.recommendation,null);
});
test("the incident route cannot be its own backup", () => {
  const x=fixture("alternate"); x.candidates.push({id:x.alert.route,cost:0,availableCapacity:1000,available:true});
  a.equal(run(x).recommendation,"DEMO-BACKUP-1");
});
test("threshold is inclusive and deterministic", () => {
  const x=fixture("alternate"); x.alert.currentRate=x.alert.baselineRate-5;
  a.equal(run(x).status,"pending_review"); a.deepEqual(run(x),run(x));
});
