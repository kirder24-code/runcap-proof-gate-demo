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

Live evidence (PR links, run links, and the actual `Verdict:` lines) is filled in below once the GitHub Actions runs complete.

<!-- LIVE-EVIDENCE -->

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
