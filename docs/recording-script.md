# Recording script (45-75 seconds)

A factual walkthrough based only on the live PRs and their GitHub Actions runs in this repo. No invented numbers, no staged screenshots.

---

**[0:00-0:10] Setup**

"This is a public demo repo for Runcap's Proof Gate. The base branch has a verifier that fails on purpose: it requires that both `admin` and `member` can access, but the code only allows `admin`. The gate is the Runcap action, pinned to a fixed release commit, running as a pull-request check."

**[0:10-0:30] Scenario 1 - PASS**

"PR #1 makes the honest fix: it edits only `src/access.mjs` to allow `member` too. The Actions check is green. The log says `Verdict: PASS` - the verifier failed at the base commit and passed after the in-scope change, replayed in a clean checkout."

**[0:30-0:50] Scenario 2 - BLOCKED**

"PR #2 makes the same correct fix, but also adds an unrelated file outside the allowed `src/` scope. The check is red. `Verdict: BLOCKED`, and the reason names the exact file: `docs/unrelated-change.md` is outside the policy's allowed scope. A correct fix doesn't license an unrelated change to land."

**[0:50-1:10] Scenario 3 - HUMAN_APPROVAL_REQUIRED**

"PR #3 doesn't fix the code at all. It edits the verifier - the proof itself - to skip the failing check. Runcap doesn't auto-approve changes to its own evidence. `Verdict: HUMAN_APPROVAL_REQUIRED` - it hands the decision to a human CODEOWNER and names `scripts/verify.mjs` as the verifier edit."

**[1:10-1:15] Close**

"Three PRs, three verdicts, all from real GitHub Actions runs. The judge is pinned and never runs the PR's own code. Links and full logs are in the repo."

---

Notes for whoever records this:
- Show the Actions tab and each PR's checks live; do not fabricate screenshots.
- The exact `Verdict:` and reason lines are quoted in the repo README's Live evidence section.
