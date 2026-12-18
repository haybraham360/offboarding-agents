# Submission: Spin Agents Test

| | |
|---|---|
| **Name** | Abraham |
| **Date** | 18 Dec 2026 |
| **Time started / finished** | 10:36 WAT (wave 1 dispatched) / ______ |
| **Stack used** | HTML, CSS, vanilla JavaScript, localStorage, Node built-in test runner. No frameworks, no dependencies |
| **AI / agent tool used** | Claude Code subagents (Claude Opus 5.5) |
| **Agents spun** | 4: spec-writer, builder, qa-tester, docs-polisher (7 agent runs over 3 waves) |
| **Repo** | https://github.com/haybraham360/offboarding-agents |

## 1. App + how to run
```
1. Clone or download https://github.com/haybraham360/offboarding-agents
2. Double-click index.html (any browser). No install, no server, no internet.
3. Run tests: node --test   (Node 18+; no folder argument)
```
All 6 required features are built: add employee, clearance checklist (Done / Pending), automatic status, final pay with the required notice, dashboard with filters, and data that survives a refresh. Search, edit, delete with a confirmation, and the overdue flag are also built. **58/58 unit tests pass** (written by the qa-tester, run by the builder and by me after every wave).

## 2. Agent map
Full map in **AGENT-MAP.md**, generated from the session transcripts. It has each agent's brief, dispatch prompt and report, all word for word.

| Agent | One job | Files it owns | Waves |
|---|---|---|---|
| spec-writer | Turn the brief into a testable spec with every edge case decided | `docs/SPEC.md` | 1, 2 |
| builder | Build the app from CONTRACT.md, then apply my decisions | `index.html`, `js/*.js` | 1, 2 |
| qa-tester | Tests and test plan from CONTRACT.md, then verify and log bugs | `tests/*`, `docs/TEST-PLAN.md`, `docs/BUG-LOG.md` | 1, 3 |
| docs-polisher | Visual polish, mobile, README | `css/*.css`, `README.md` | 3 |

**How I split the work:** one agent per job (spec, build, test, polish), and no two agents ever own the same file. CONTRACT.md fixed the data model and function names up front. That let the builder and qa-tester start **at the same time** as the spec-writer instead of waiting for the spec. Disagreements were expected, and settling them is the orchestrator's job.

## 3. Agent log / proof
- **Orchestrator session:** `c682b468-b8b6-41aa-b3fa-a153d677b684`. Each agent run has its own transcript under `~/.claude/projects/-Users-macbookm1-Desktop-spinagent/c682b468-…/subagents/agent-*.jsonl`. File names, start and finish times are in AGENT-MAP.md.
- **Parallel waves (WAT):** wave 1, 10:36 to 10:41, with 3 agents at once. Wave 2, 10:48 to 10:51, with 2 at once. Wave 3 started 10:52, with 2 at once.
- **Commits after each wave:** wave 1 `ddea4ce`, then merge/decisions `f7f97bb`, then wave 2 `5194cf7` (`git log` in the repo).
- **Screenshots:** see the proof checklist at the end of AGENT-MAP.md.

## 4. What an agent got wrong, and how I fixed it
1. **Builder vs qa-tester: a real failing test.** In wave 1 the builder's `saveEmployees` let a "storage full" error crash out. The qa-tester's test (`storage that throws on write does not crash`) caught it, and `node --test` went to **57/58**. The builder took the test's side and catches the error. To keep the UI able to warn, it added `lastSaveSucceeded()`. I accepted that into CONTRACT.md (conflict #1) and the tests went back to **58/58**.
2. **Builder vs spec-writer: 7 more conflicts.** The builder coded from CONTRACT.md without waiting for SPEC.md, so in the merge step I compared spec, app and tests side by side. The disagreements were: delete (spec said none, builder built it) · dashboard totals (spec said filtered, builder counted everyone) · reopening a Closed case · confirming Paid · how naira is shown · keeping a backup of corrupt data · the department list. I decided each one using the brief first, then what's safest for HR, then what's simplest for the user. All of it is in CONFLICT-LOG.md #1–#8, and the rules were sent to the agent that owns each file.
3. **The spec-writer caught a mistake of mine.** In wave 2 I told the builder to collapse the final-pay section. The spec-writer checked that against the brief: the notice *"Final pay will be paid when salaries are paid, except where stated otherwise by Management"* must **always show**, and collapsing hides it. Fix: the notice goes back on every card outside the collapsible part. Under my rule "the brief wins", this goes to the builder in the fix round.
4. **The builder found a bug in its own wave 1 code.** `2500.5` was displayed as "2,500.5". It now shows "₦2,500.50" (decision #6).
5. **A mobile bug caught on a screenshot.** At 390px the clearance labels split mid-word ("Handove|r", "Pendin|g"). I spotted it on a headless-Chrome screenshot and sent it to the docs-polisher (who owns the CSS) in wave 3. The qa-tester re-checks it at 360 and 390px.

## 5. What I'd do differently with 6 agents
- **Split the builder in two:** logic and storage (`status.js`, `storage.js`) and UI (`index.html`, the rest of `js/`). Today the builder is the bottleneck in every wave.
- **Add a browser-testing agent** that only drives the real page (Playwright) at phone and desktop sizes, separate from the unit-test agent.
- **Add a reviewer agent** that only checks code against CLAUDE.md (file size, dead code, `innerHTML`, `toISOString`).
- **Make the builder read SPEC.md before wave 2.** Most of the 8 conflicts came from building ahead of the spec. A two-minute "spec first" step would have removed half of them.
- **Give each agent its own git worktree and branch,** and merge with one commit per agent for a cleaner audit trail.
