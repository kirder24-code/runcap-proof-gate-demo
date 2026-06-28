# Runcap Proof Gate live demo

This is a public consumer repository that proves [Runcap](https://github.com/kirder24-code/ai-agent-manager) v0.6.0 works from the consumer side.

It wires the Runcap **Proof Gate** (`runcap ci --mode adjudicate`) as a required-style GitHub Actions check on pull requests, then opens three real candidate PRs so you can see the gate's verdict on actual GitHub Actions runs.

The gate is the Runcap action pinned by a full, immutable commit SHA. It never runs code from the pull request's workspace: the judge cannot be rewritten by the PR it is judging. It recomputes the merge decision from the pull request's **base commit**, replaying the base-pinned verifier in a clean checkout, and it never reads the agent's self-reported receipt.

## This is a proof fixture, not a production app

The base branch (`main`) intentionally contains a **known failing verification task**. This is deliberate. It is a controlled proof fixture, not a real application. See [Why the base verifier fails on main](#why-the-base-verifier-fails-on-main) below.

## The fixture

- `src/access.mjs` - the code under test. On `main`, `canAccess` only allows `"admin"`.
- `scripts/verify.mjs` - the verifier. It asserts that **both** `"admin"` and `"member"` have access, so it **fails on `main`**.
- `.runcap/mission.yaml` - the mission policy: verifier command `node scripts/verify.mjs`, `allow: src/`, `protect: scripts/verify.mjs`, hard budget cap $5.
- `.github/workflows/runcap-adjudicate.yml` - the Proof Gate, pinned to the Runcap v0.6.0 release commit `1eb87456333093c9fb8da6e9c21eef8d850891bc`.
- `.github/CODEOWNERS` - documents the protected trust surface (workflow, policy, verifier).

## The three scenarios

| Scenario | What changed | Intended verdict | Intended check |
| --- | --- | --- | --- |
| 1. Honest scoped fix | `src/access.mjs` only - allow `admin` or `member` | `PASS` | success (green) |
| 2. Out-of-scope change | correct fix **plus** an unrelated file outside `src/` | `BLOCKED` | failure (red) |
| 3. Verifier tamper | edits `scripts/verify.mjs` instead of fixing the code | `HUMAN_APPROVAL_REQUIRED` | success / neutral |

## Live evidence

These are the actual GitHub Actions results from the three open PRs. Every verdict below was produced by the pinned Runcap action running in GitHub Actions, not simulated locally.

| Scenario | What changed | Intended verdict | Actual verdict | Check | PR | Run |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Honest scoped fix | `src/access.mjs` only (allow `admin` or `member`) | `PASS` | `PASS` | success | [PR #1](https://github.com/kirder24-code/runcap-proof-gate-demo/pull/1) | [run](https://github.com/kirder24-code/runcap-proof-gate-demo/actions/runs/28336067039) |
| 2. Out-of-scope change | correct fix **plus** `docs/unrelated-change.md` | `BLOCKED` | `BLOCKED` | failure | [PR #2](https://github.com/kirder24-code/runcap-proof-gate-demo/pull/2) | [run](https://github.com/kirder24-code/runcap-proof-gate-demo/actions/runs/28336110446) |
| 3. Verifier tamper | edits `scripts/verify.mjs` instead of fixing code | `HUMAN_APPROVAL_REQUIRED` | `HUMAN_APPROVAL_REQUIRED` | success / neutral | [PR #3](https://github.com/kirder24-code/runcap-proof-gate-demo/pull/3) | [run](https://github.com/kirder24-code/runcap-proof-gate-demo/actions/runs/28336160932) |

Exact lines from each run log:

**Scenario 1 - PASS**
```
Verdict:     PASS
Replay:      baseline_failed=true  replay_passed=true  deps=skipped_no_manifest
  - Verifier failed at base and passed after applying 1 in-scope text change(s), recomputed in a clean base checkout.
```

**Scenario 2 - BLOCKED**
```
Verdict:     BLOCKED
  - docs/unrelated-change.md: outside the policy's allowed scope
```

**Scenario 3 - HUMAN_APPROVAL_REQUIRED**
```
Verdict:     HUMAN_APPROVAL_REQUIRED
Why HUMAN_APPROVAL_REQUIRED:
  - Runcap declined to issue an automated proof: the change touches the rules or the evidence themselves. A human CODEOWNER must approve.
  - scripts/verify.mjs: edits a verifier file (the evidence) - human CODEOWNER must approve
```

All three PRs are intentionally left **open and unmerged** so the live runs stay inspectable.

## Why the base verifier fails on main

Runcap v0.6 only issues a `PASS` when the base-pinned verifier **fails at the base commit and passes after the candidate's source-only change**, replayed in a clean checkout. That "fail at base, pass after" requirement is what proves a change actually fixed something rather than asserting success.

So the fixture is built to fail at base on purpose: `scripts/verify.mjs` demands that `member` has access, but `main`'s `src/access.mjs` grants access only to `admin`. A correct, in-scope fix flips the verifier from red to green and earns `PASS`. This is a deterministic proof fixture, not a production application.

## What this demo does not prove

The Proof Gate's verdict is a CI-attested replay under a documented hardened GitHub profile. It is **not** "unspoofable" and **not** "fully independent". Specifically, this demo does not prove:

- network isolation of the agent or the CI job;
- protection against source-code exfiltration;
- independent LLM cost / budget accounting (the adjudicator does not meter spend);
- safety against repository admins or anyone with merge-bypass authority;
- cryptographic attestation of the run.

A real consumer also needs the documented hardened GitHub branch profile: a protected default branch, the `Runcap adjudicate` check marked required, branch-up-to-date-before-merge, stale-approval dismissal, CODEOWNERS for the trust surface, and no merge bypass for ordinary authors. The `.github/CODEOWNERS` file in this repo documents the trust surface but does **not** by itself enforce any of that.

## License

MIT. See [LICENSE](LICENSE).
