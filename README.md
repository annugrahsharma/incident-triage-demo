# Payment incident triage — synthetic demonstration

A small, inspectable proof of work for an AI product manager: how an incident-response workflow can divide work into focused stages, expose its reasoning, require human review and keep an audit trail.

**This is a new, independently created, AI-assisted educational prototype (December 2026). It is not an archival copy or recreation of a former employer’s historical application. All incidents, merchants, terminals, rates and timestamps are fictional. It contains no employer code, live data, production integrations or proprietary decision logic.** It does not call an LLM: deterministic functions stand in for specialist agents so decisions and tests can be reproduced.

## Try it

Open `index.html` in a browser locally. No installation, account, API key, server or network request is needed. Select a fictional scenario, run the stages, then inspect the recommendation and draft notice. Approve or reject explicitly; approvals are simulated and do not send notices or change payment routes.

Node.js 18 or later also supports a command-line run and the automated tests:

```bash
node demo.js
node --test
```

## Workflow

| Stage | Input | Output | Boundary |
| --- | --- | --- | --- |
| Detect | Alert severity and synthetic success-rate drop | Incident status and audit event | Below threshold, stop |
| Assess impact | Fictional merchant-to-terminal assignments | Affected merchants | No inferred or fabricated affected merchants |
| Recommend | Synthetic candidate terminals and constraints | Eligible recommendation or hold reason | Keep cost within every impacted merchant's cap; do not exceed capacity |
| Draft | Incident and impact assessment | Suggested merchant notice | Draft only |
| Review | Recommendation, proposed notice and human decision | Approved or rejected simulation; audit event | No automatic routing changes, notice sends or side effects |

The threshold (5 percentage points), merchant cost caps, and synthetic capacity values are illustrative product requirements for this demo, not operational recommendations. The fallback selector is intentionally simple rather than a model of real payment routing.

## Product thinking

- **Safety first:** an apparent outage should not result in automatic terminal changes or a customer communication. The workflow suggests actions; a reviewer evaluates them.
- **Determinism for review:** use transparent, inspectable rules here so the user can reproduce every result, including a hold when a candidate fails constraints.
- **Observability:** each stage contributes an explicit event, and the review decision becomes another event rather than silently replacing the draft.
- **Evaluation:** test false positives, unavailable alternatives, over-capacity candidates, excessive cost, malformed input and approval boundaries. A production LLM-based system would also need historical replay, shadow evaluation, calibrated confidence, reliability and governance checks.

## Repository layout

- `triage.js`: dependency-free workflow and synthetic scenarios, shared by browser and CLI.
- `index.html`: interactive review UI.
- `demo.js`: runnable CLI example.
- `triage.test.js`: deterministic Node test suite.
- `CASE_STUDIES.md`: separate résumé-based summaries of prior product work. These are not part of the runnable demo and contain no employer source code or customer data.

## Limits

This is a demonstration, not production-ready payment infrastructure. It intentionally excludes real merchant records, real terminal IDs, API keys, credentials, payment execution, notice delivery, external model calls, and employer-specific implementation details. The sample approval is local and temporary. No deployment, actual transaction or communication is performed.
