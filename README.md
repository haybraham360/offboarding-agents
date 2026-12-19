# Employee Offboarding Tracker

A small web app that helps HR track employees who are leaving: their six clearance sign-offs, their status, and their final pay. It was built by a team of four Claude Code subagents working in parallel, with me as the orchestrator, for the **DOKITAMI Spin Agents test**.

**Live app:** https://offboarding-agents.vercel.app
**Repository:** https://github.com/haybraham360/offboarding-agents

Plain HTML, CSS and JavaScript. No frameworks, no install, no server. Data is saved in your browser's `localStorage`.

---

## For HR users

### Open the app
- Use the live link above, **or**
- download this repository and double-click `index.html`. It works offline in any modern browser.

### What you can do
| Task | How |
|---|---|
| **Add an employee** | Fill in Name, Department, Exit type and Last working day, then press **Add employee**. |
| **Record clearances** | Each card has six buttons: Handover, Manager, IT, Admin, Finance and HR. Press one to switch it between **Pending** and **Done**. |
| **Record final pay** | Open the card's final pay section, enter the amount (₦) and pay date, then press **Save final pay**. Tick **Final pay has been paid** when it's paid. |
| **Find people** | Use **Search by name** and the **Status** and **Department** filters. **Clear filters** shows everyone again. |
| **Edit or delete** | Use **Edit** or **Delete** on a card. Delete asks you to confirm first. |

Every change saves at once.

### What the statuses mean
Status is worked out for you and can't be set by hand.

| Status | When |
|---|---|
| **Not Started** (grey) | No clearances are done yet. |
| **In Progress** (blue) | 1 to 5 clearances are done. |
| **Ready for Final Pay** (amber) | All 6 clearances are done. |
| **Closed** (green) | All 6 are done, and the amount, the pay date and "paid" are all recorded. |
| **Overdue** (red flag) | The last working day has passed and the case isn't Closed. It shows next to the status. It isn't a fifth status. |

The final pay section always carries the notice: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*

The dashboard shows the total number of exits, how many are fully cleared, the total final pay and how many cases are overdue.

> **Your data stays in this browser.** It isn't sent anywhere. Another browser or computer won't see it, and clearing your browser data deletes it.

---

## For developers and assessors

### Run the tests
```bash
node --test
```
Needs Node 18 or later. There are no dependencies to install. The last committed run gave **58 of 58 tests passing**.

### Project structure
```
index.html            Page layout. Loads the scripts below as classic <script> tags
css/styles.css        All styling
js/config.js          Fixed lists: departments, exit types, clearances, statuses, final pay notice
js/status.js          computeStatus, isFullyCleared, isOverdue
js/storage.js         Load/save to localStorage, corrupt-data backup, lastSaveSucceeded
js/format.js          Naira and date formatting, amount parsing
js/dom.js             Small helper for building elements safely (textContent only)
js/feedback.js        The "Saved" message and the screen-reader status area
js/dashboard.js       Dashboard tiles (totals, cleared, final pay, overdue)
js/clearance.js       The six clearance toggle buttons
js/finalpay.js        Final pay fields, validation and the notice
js/card.js            One employee card, and the "Showing X of Y" line
js/form.js            The add/edit employee form
js/app.js             Start-up, filters, rendering, delete
tests/                Unit tests for status and storage (node --test)
docs/SPEC.md          The full spec: rules, edge cases, UI text, acceptance criteria
docs/TEST-PLAN.md     What is tested and how
```

### Where the rules live
- **`CONTRACT.md`**: the data model, function names and which agent owns which file. Fixed before any agent started.
- **`docs/SPEC.md`**: every behaviour and edge case, written by the spec-writer agent.
- **`CLAUDE.md`**: the rules every agent had to follow.

---

## How it was built: four agents in parallel

| Agent | Job | Owns |
|---|---|---|
| **spec-writer** | Turns the brief into a precise, testable spec | `docs/SPEC.md` |
| **builder** | Builds the app from the contract, then applies my decisions | `index.html`, `js/*.js` |
| **qa-tester** | Writes the unit tests and test plan, then checks the app | `tests/*`, `docs/TEST-PLAN.md` |
| **docs-polisher** | Styling, mobile layout and this README | `css/*.css`, `README.md` |

The agents' briefs are in [`.claude/agents/`](.claude/agents/). The work ran in waves:

1. **Wave 1** (`ddea4ce`): the spec-writer, builder and qa-tester ran at the same time. 58/58 tests passed.
2. **Merge** (`f7f97bb`): I compared the spec, the app and the tests, and decided 8 conflicts between the agents.
3. **Wave 2** (`5194cf7`): the builder applied those decisions and the spec-writer updated the spec. 58/58 tests still passed.
4. **Wave 3**: the docs-polisher and qa-tester stopped early when the usage limit was reached, and neither returned a report.

Because wave 3 stopped early, I (the orchestrator) wrote this README rather than the docs-polisher, checking each line against the code.

More detail:
- **[`CONFLICT-LOG.md`](CONFLICT-LOG.md)**: the 8 conflicts and how each was decided.
- **[`AGENT-MAP.md`](AGENT-MAP.md)**: every agent's brief, prompt and report, taken word for word from the session transcripts.
- **[`SUBMISSION.md`](SUBMISSION.md)**: the test submission.

### Known gaps
These are open items from wave 2 that the unfinished wave 3 would have dealt with:
- The final pay notice sits inside the collapsible final pay section. The brief says it must always be visible, so it should move outside.
- Some wave 2 interface pieces still need styling: the progress bar, the layout of the Overdue tile, the "Saved" message and the two-column layout on wide screens.
