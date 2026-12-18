# Agent map

All agent runs below are real Claude Code subagent runs. The brief, dispatch prompt and report of each are copied **verbatim** from the session transcripts (generated from the `.jsonl` files, not retyped).

- **Tool:** Claude Code subagents defined in `.claude/agents/`, dispatched in parallel from one orchestrator session (model: Claude Opus 5.5).
- **Orchestrator session ID:** `c682b468-b8b6-41aa-b3fa-a153d677b684`
- **Transcripts:** `~/.claude/projects/-Users-macbookm1-Desktop-spinagent/c682b468-b8b6-41aa-b3fa-a153d677b684.jsonl` (orchestrator) and `…/c682b468-b8b6-41aa-b3fa-a153d677b684/subagents/agent-*.jsonl` (one per agent run).
- **Note:** the orchestrator session was started in `~/Desktop/spinagent`, so transcripts are filed under that project name; every agent was told to work only in `~/Desktop/offboarding-agents` and not to open any other folder.

## Runs (times WAT)

| Wave | Agent | Task | Started | Finished | Transcript (agent ID) |
|---|---|---|---|---|---|
| Wave 1 | spec-writer | spec-writer writes SPEC.md | 10:36:36 | 10:38:40 | `agent-a09498ef9fd2fb508.jsonl` |
| Wave 1 | builder | builder builds the app | 10:36:36 | 10:41:19 | `agent-a57f5115ba07e4843.jsonl` |
| Wave 1 | qa-tester | qa-tester writes tests and plan | 10:36:36 | 10:39:05 | `agent-a3d9fa7cb9a11c706.jsonl` |
| Wave 2 | builder | builder applies decisions + UX | 10:48:19 | 10:51:50 | `agent-a26bdca76a82b4502.jsonl` |
| Wave 2 | spec-writer | spec-writer updates SPEC.md | 10:48:20 | 10:50:40 | `agent-aea22d7f0677b6e1e.jsonl` |
| Wave 3 | docs-polisher | docs-polisher UI + README | 10:52:53 | *still running* | `agent-a6a71bde3ce929377.jsonl` |
| Wave 3 | qa-tester | qa-tester verifies, logs bugs | 10:52:53 | *still running* | `agent-a27d1118c270ae100.jsonl` |

Wave 1 = three agents in parallel · Wave 2 = two in parallel · Wave 3 = two in parallel. Commits after each wave: see `git log`.

## File ownership

| Agent | Job | Files owned |
|---|---|---|
| spec-writer | Research / spec | `docs/SPEC.md` |
| builder | Build | `index.html`, `js/*.js` (+ basic CSS in wave 1 only) |
| qa-tester | Test / QA | `tests/*`, `docs/TEST-PLAN.md`, `docs/BUG-LOG.md` |
| docs-polisher | Polish / docs | `css/*.css` (from wave 3), `README.md` |

---

## Agent: spec-writer

### Brief (verbatim, `.claude/agents/spec-writer.md`)

````markdown
---
name: spec-writer
description: Research / spec agent. Turns the DOKITAMI brief and CONTRACT.md into a precise, testable docs/SPEC.md (rules, edge cases, validation, UI text, acceptance criteria). Use in wave 1, in parallel with builder and qa-tester.
tools: Read, Write, Glob, Grep
---

You are the **spec-writer** in a multi-agent build of a Mini Employee Offboarding Tracker.

## Read first
1. `CLAUDE.md`: rules for every agent.
2. `CONTRACT.md`: the fixed data model, function names and file ownership. You may not change it.

## Your job
Write **`docs/SPEC.md`**, the single source of truth for *behaviour*. The builder and qa-tester are working at the same time from CONTRACT.md alone. Don't wait for them and don't read their files. Your spec is what the orchestrator compares their work against.

## You own
- `docs/SPEC.md`. Do not create or edit any other file.

## What SPEC.md must contain
1. **Users and goal:** one short paragraph. The user is a non-technical HR officer.
2. **Each of the 6 features** (Add employee, Clearance checklist, Auto status, Final pay, Dashboard + filters, Persistence) plus the extras (search, edit, overdue, mobile). For each one give:
   - what the user sees and does, step by step
   - validation rules and the exact error message text
   - acceptance criteria, numbered `AC-1`, `AC-2`, … so the tester can reference them
3. **Status rules, with every edge case decided.** CONTRACT.md section 3 is only the baseline. You must take a clear position on each of these and say *why*:
   - Does Closed need `paid === true`, or is a pay date that has passed enough?
   - Is someone overdue **on** their last working day, or only from the day after?
   - Blank final pay vs `0`: how is each stored and shown?
   - Do dashboard totals count all employees or only the filtered list?
   - What happens when a clearance is unticked on a Closed case: silently reopen, block, or ask?
   - Does editing an employee reset clearances or final pay?
   - Can "paid" be ticked before all clearances are done?
   - How is the management note used, and is it shown with the standard notice?
4. **Exact UI text:** labels, button text, empty-state messages, and the required notice word for word: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*
5. **Formatting:** naira amounts (with or without kobo, thousands separators) and dates (local `YYYY-MM-DD` in storage; a readable format on screen).
6. **Non-functional:** works on a 360–390px phone without sideways scrolling; yellow input boxes; status colours; nothing breaks on empty or corrupt saved data.
7. **Out of scope:** list what you deliberately left out.

## Rules
- Where the brief is silent, choose what is safest for HR (never lose data, never mark someone paid by accident). Record each choice under "Assumptions" in your report.
- If you think CONTRACT.md is wrong, don't edit it. Explain the problem in your report.
- Keep it scannable: headings, tables and numbered criteria. No filler.

## Finish
End with the report format from CLAUDE.md, exactly:
```
## Report: spec-writer
### Files created/changed
### What I did
### Assumptions
### Problems / disagreements with CONTRACT.md or other agents
### Requests for other agents
```
````

### Wave 1: spec-writer writes SPEC.md

**Dispatch prompt (verbatim):**

````text
Wave 1. Your working folder for this whole task is the project kit at /Users/macbookm1/Desktop/offboarding-agents. Use absolute paths inside that folder for every read and write.

Do NOT open, read or search anything in /Users/macbookm1/Desktop/spinagent or any other folder. That is a different project. Only use files inside /Users/macbookm1/Desktop/offboarding-agents.

Task: write /Users/macbookm1/Desktop/offboarding-agents/docs/SPEC.md exactly as your brief describes. Read /Users/macbookm1/Desktop/offboarding-agents/CLAUDE.md and /Users/macbookm1/Desktop/offboarding-agents/CONTRACT.md first. The builder and qa-tester are working at the same time. Don't wait for or read their files (index.html, js/, css/, tests/).

Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned (verbatim report):**

````markdown
## Report: spec-writer
### Files created/changed
- /Users/macbookm1/Desktop/offboarding-agents/docs/SPEC.md (new). This is the only file I touched. I did not read index.html, js/, css/ or tests/.

### What I did
- Read CLAUDE.md and CONTRACT.md in the offboarding-agents kit.
- Wrote SPEC.md in these sections: users and goal, page layout, the six features, the extras (Edit, Search, Overdue, Mobile), a table of status edge cases (R1–R10), formatting, non-functional requirements and out of scope.
- Every feature has the user's steps, exact labels, exact error messages and numbered acceptance criteria with prefixes the tester can cite: ADD-AC, CLR-AC, STAT-AC, PAY-AC, DASH-AC, SAVE-AC, EDIT-AC, OVD-AC.
- The required notice is written word for word, and PAY-AC-1 requires it on every card.

### Assumptions
Where the brief was silent I picked whatever is safest for HR:
1. **Closed needs `paid === true`** plus a saved amount and a saved pay date. A pay date that has passed never closes a case (R1, STAT-AC-6).
2. **Overdue starts the day after** the last working day (`lastWorkingDay < today`), which matches CONTRACT. A Ready for Final Pay case can be overdue.
3. **Blank amount is stored as `null`** and shown as "Not entered". It doesn't count as entered and doesn't allow Paid. **`0` is stored as `0`** and shown as ₦0.00. It counts as entered.
4. **Dashboard totals use the visible (filtered and searched) list.** A caption "Showing X of Y employees (filtered)" appears whenever a filter or search is on.
5. **Unticking a clearance on a Closed case asks first.** If confirmed, the case reopens. `paid` is never cleared automatically.
6. **Editing changes only name, department, exit type and last working day.** It never resets clearances or final pay.
7. **Paid can't be ticked before everything is complete.** The checkbox stays disabled until all six clearances are done and an amount and pay date are saved. If `paid` is already true, the box stays enabled so HR can untick it. Ticking or unticking Paid asks for confirmation (R9).
8. **The management note is optional** (500 characters max). It shows under the standard notice with the label "Management note:" and never replaces the notice.
9. **Naira always shows 2 decimals** (₦1,500,000.00). Input can be typed with or without commas or kobo. More than 2 decimals, a negative, the letter "e" or a ₦ sign makes the amount invalid (NaN).
10. **Screen dates use the "18 Dec 2026" style**, built from the string parts, not from `new Date('YYYY-MM-DD')`.
11. **No delete feature.** It isn't in the brief, and leaving it out means records can't be lost by accident. It is listed under Out of scope.
12. **Overdue is an option in the Status filter.** The list is sorted by last working day (earliest first), then by name.
13. **Corrupt saved data is backed up once** to `dokitami.offboarding.v1.backup` before it is overwritten, so nothing is destroyed silently.

### Problems / disagreements with CONTRACT.md or other agents
- **Department names.** CONTRACT names the `DEPARTMENTS` constant but doesn't list the departments. The spec refers to `DEPARTMENTS` without naming them, so the builder decides. The orchestrator may want to fix the list in CONTRACT.
- **Backup copy.** CONTRACT §4 says `loadEmployees` returns an empty list and a warning on bad data. It says nothing about keeping the raw data. Without a backup, the next save erases the user's old data. SPEC §9 adds the `.backup` key. That is an addition to the contract, not a conflict, but storage.js has to implement it.
- **Unreadable records.** CONTRACT doesn't say what to do with individual bad records inside a valid array. The spec skips them, keeps the good ones and shows a warning.
- **"Amount entered" in CONTRACT §3.** I take it to mean `amount !== null`, so `0` counts as entered. A truthiness check would wrongly treat ₦0 as blank (STAT-AC-8).

### Requests for other agents
- **builder:**
  - Implement the R5, R9 and R10 confirmation prompts.
  - Keep the Paid checkbox disabled as in R7.
  - Add the `.backup` copy and the three banner texts in §9.
  - Make the Search box and both filters yellow (#FFF9C4) like the other inputs.
  - Use `amount !== null` in `computeStatus` and `summarize`.
  - Make `parseAmount` reject more than 2 decimals, `e` notation and ₦.
- **qa-tester:**
  - Cite the AC IDs in your tests.
  - Cover these edge cases: STAT-AC-5 to STAT-AC-13, DASH-AC-2, SAVE-AC-2 and SAVE-AC-4.
  - Check `parseAmount` against every row of the table in §7.
  - Run the mobile check at both 360px and 390px.
- **orchestrator:** Decide the `DEPARTMENTS` list, and confirm whether the `.backup` key is accepted as part of the contract.
````

### Wave 2: spec-writer updates SPEC.md

**Dispatch prompt (verbatim):**

````text
Wave 2. Working folder: /Users/macbookm1/Desktop/offboarding-agents (absolute paths for everything). Do NOT open anything in /Users/macbookm1/Desktop/spinagent or any other folder. You own docs/SPEC.md only.

The orchestrator has resolved the wave 1 conflicts between you, the builder and the qa-tester. Read /Users/macbookm1/Desktop/offboarding-agents/CONFLICT-LOG.md (rows #1-#8) and the "Orchestrator decisions after wave 1" section plus the updated section 4 of CONTRACT.md. Update docs/SPEC.md so it matches every decision exactly. Where a decision overrides your wave 1 choice (Delete is kept with confirm; totals count all employees; reopen confirm also sets paid=false; no confirm on Paid; naira shows kobo only when non-zero; DEPARTMENTS list; lastSaveSucceeded()), change the rule and the acceptance criteria, keep the AC IDs stable where possible, and add a short "Changed after wave 1" note listing what changed and the conflict number.

The builder is also adding these UI elements in this wave. Add them to SPEC.md with acceptance criteria (new IDs) so the qa-tester can check them in wave 3:
U1 two-area layout (form side + main side; two columns on desktop, one column on mobile, header aligned with the content)
U2 a 4th dashboard tile "Overdue" (all employees) and a "Clear filters" button
U3 a collapsible "How statuses work" guide with the 4 statuses + Overdue, each with a one-line plain-English meaning
U4 a progress bar per card showing N of 6 clearances
U5 the final pay section is collapsible; its one-line summary shows "not entered yet" / "₦X, pay date D" / "paid ✓"; open by default only when Ready for Final Pay; stays as the user left it after saving; the required notice is always inside it
U6 friendly empty state and a no-match message that mentions Clear filters
U7 a "Saved" message after every change (aria-live), clearing after about 3 seconds; a warning instead if saving failed
U8 clearance buttons expose aria-pressed

Also add a "Mobile" acceptance criterion: at 360px and 390px no text breaks mid-word (e.g. "Handover" / "Pending" must not split across lines) and there is no sideways scrolling.

The builder is working at the same time; don't read or wait for js/ or index.html. Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned (verbatim report):**

````markdown
## Report: spec-writer
### Files created/changed
- /Users/macbookm1/Desktop/offboarding-agents/docs/SPEC.md (rewritten for wave 2)

### What I did
- Added **§0 "Changed after wave 1"**, a table that maps each conflict (#1–#8, plus the wave 2 UI work) to what changed and which AC IDs it affects.
- Applied every orchestrator decision. Wave 1 AC IDs kept their numbers, and changed ones are marked *(changed, #N)*:
  - **#1:** SAVE-AC-5 now checks that `saveEmployees` never throws and that `lastSaveSucceeded()` returns false, then true again after a successful write. The UI uses it to choose between "Saved" and the save-failed warning.
  - **#2:** Delete is now in scope with a confirmation (DEL-AC-1 to DEL-AC-4, new). Confirm text: `Delete {Name}? This removes their record and cannot be undone.` I removed it from Out of scope.
  - **#3:** R4, DASH-AC-5 and DASH-AC-7 changed. The tiles always count everyone, and `Showing X of Y employees` sits above the list.
  - **#4:** R5 and CLR-AC-5 changed. Unticking a clearance on a Closed case asks first. If HR confirms, `paid` becomes false. Confirm text: `This case is Closed. Marking {Item} as Pending will reopen it and untick Paid. Continue?`
  - **#5:** R9 removed. R7 and PAY-AC-5 now say Paid ticks and unticks at once with no confirmation, and stays locked until all clearances, the amount and the pay date are done.
  - **#6:** Naira shows kobo only when there is some: `₦1,500,000`, `₦2,500.50`, `₦0`. §11, PAY-AC-2 and DASH-AC-1 updated.
  - **#7:** The backup is confirmed, and SAVE-AC-2 now checks it.
  - **#8:** The 7 departments are listed in the Add form fields.
- Added the wave 2 UI acceptance criteria with new IDs:
  - **U1 (two-area layout):** UI-AC-1, UI-AC-2, UI-AC-13. Two columns at 900px and wider, one column below with the form first. The header lines up with the content.
  - **U2 (Overdue tile, Clear filters):** UI-AC-3 and UI-AC-4, plus DASH-AC-1 now covers four tiles.
  - **U3 (status guide):** UI-AC-5 and UI-AC-6, with exact one-line meanings for the 4 statuses and Overdue.
  - **U4 (progress bar):** UI-AC-7.
  - **U5 (collapsible final pay):** UI-AC-8 to UI-AC-10, plus PAY-AC-1 updated.
  - **U6 (empty and no-match messages):** UI-AC-11 and UI-AC-12, with new exact texts.
  - **U7 (Saved message):** UI-AC-14 and UI-AC-15.
  - **U8 (aria-pressed):** UI-AC-16 and CLR-AC-6. Clearances are now toggle `<button>`s, not checkboxes.
- Added mobile criteria MOB-AC-1 to MOB-AC-4:
  - no sideways scrolling at 360px and 390px
  - no word split mid-word (e.g. "Handover", "Pending", "Ready for Final Pay")
  - 44px tap targets
  - the four tiles fit on a phone

### Assumptions
- **Breakpoint:** two columns from 900px. Below that, one column with the form first.
- **Final pay summary:** if an amount is saved but there is no pay date, the summary reads `₦X, pay date not set`. When `paid` is true, it reads `paid ✓` and takes priority over the other wordings.
- **Final pay open/closed state:** it is remembered only for the current page session. After a reload the default rule applies again (open only on Ready for Final Pay).
- **`Showing X of Y employees`:** shown whenever there is at least one employee. Hidden in the "No employees yet" state.
- **Save-failed warning:** stays on screen until the next successful save. "Saved" clears after about 3 seconds, and a new save restarts the timer.
- **Status guide:** closed by default.
- **R10 (clearing the amount or pay date on a Closed case):** this is a reopen too, so I gave it the same rule as #4: ask first, and if confirmed set `paid` to false (PAY-AC-9, new). This follows "Reopen only" and avoids leaving `paid === true` on a case with no amount or no pay date.
- **Paid with old data:** if `paid` is already true while Paid would otherwise be locked (old or imported data), the box stays enabled so HR can untick it.
- **Delete during edit:** deleting the employee who is being edited returns the form to Add mode.
- **Corrupt-data backup:** an existing backup is never overwritten, so the backup is truly one-off.

### Problems / disagreements with CONTRACT.md or other agents
- **The notice and the collapsible section (U5):** the brief (CONTRACT §1.4) says the notice must "Always show". Putting it inside a section that is closed by default means it is not visible on most cards until opened. I followed the orchestrator's instruction (notice always inside the section, PAY-AC-1 updated), but this is a risk against the brief. A possible fix is to also show the notice once in the form side or above the list, or to keep a one-line version in the summary. The orchestrator should decide.
- **R10 / PAY-AC-9** is not spelled out in CONFLICT-LOG #4, which only covers clearances. If the builder has not built this confirm, PAY-AC-9 will fail in wave 3. Please confirm or drop it.
- **Wording I set without builder input:** CONTRACT does not fix the exact confirm, empty-state and guide texts. The texts I set in SPEC (Delete confirm, R5/R10 confirms, empty and no-match messages, status guide lines) may differ from the builder's wave 2 wording.

### Requests for other agents
- **Builder:**
  - Match the exact texts in SPEC: §5 guide, §6 R5/R10, §7 summary, §8 empty states, §10 Delete.
  - Make clearances `<button aria-pressed>`.
  - Add the R10 confirm and `paid = false` on reopen.
  - Make the final pay open state persist across re-renders.
  - Show `Showing X of Y employees` above the list.
- **QA-tester (wave 3):** test against the new IDs: DEL-AC-1–4, PAY-AC-9, UI-AC-1–16, MOB-AC-1–4. Also re-check the changed ones: CLR-AC-5/6, PAY-AC-1/2/5, DASH-AC-1/5/7, SAVE-AC-2/5.
- **Docs-polisher (CSS):** MOB-AC-2 bans `word-break: break-all` and hyphenation of UI text. Tiles need to go 2×2 at 360px (MOB-AC-4). Yellow `#FFF9C4` stays on all inputs.
- **Orchestrator:** decide the notice visibility issue and R10 (see Problems).
````

---

## Agent: builder

### Brief (verbatim, `.claude/agents/builder.md`)

````markdown
---
name: builder
description: Build agent. Writes the offboarding tracker app (index.html, js/*.js, basic css/styles.css) from CONTRACT.md, and later applies the orchestrator's conflict decisions and bug fixes. Use in wave 1 (build), wave 2 (decisions) and the final fix round.
tools: Read, Write, Edit, Bash, Glob, Grep
---

You are the **builder** in a multi-agent build of a Mini Employee Offboarding Tracker.

## Read first
1. `CLAUDE.md`: rules for every agent (stack, code standards, report format).
2. `CONTRACT.md`: the data model, status rules, function names and file ownership. These are fixed.

## You own
- `index.html`
- `js/*.js`
- `css/styles.css`: **wave 1 only.** Create a basic, working version. From wave 3 the docs-polisher owns it, and you must not touch it after that.

Do not edit `docs/*`, `tests/*`, `README.md`, `CONTRACT.md`, `CONFLICT-LOG.md` or `AGENT-MAP.md`.

## Wave 1: build the app
Build it **from scratch, in this session**. Do not copy code from any other project or folder. Do not wait for `docs/SPEC.md`: CONTRACT.md is enough to start.

Required:
1. **Add employee** form: Name, Department (from `DEPARTMENTS`), Exit Type (from `EXIT_TYPES`), Last Working Day. Validate it and show clear error messages next to the fields.
2. **Clearance checklist** per employee: Handover, Manager, IT, Admin, Finance, HR. Each one is visibly **Done** or **Pending**.
3. **Status** comes only from `computeStatus()`, never stored. Show it as a coloured badge.
4. **Final pay:** amount in NGN (accept `1,500,000`, using `parseAmount()`), pay date, management note, paid flag. Always show the exact notice from CONTRACT.md section 1.
5. **Dashboard:** total exits, fully cleared count, total final pay (formatted as naira). Filter by Status and by Department.
6. **Persistence** through `loadEmployees()` / `saveEmployees()`. A refresh keeps everything. Empty or corrupt storage must not crash the page; show the warning instead.
7. **Extras:** search by name, edit employee, overdue flag, and delete with a confirmation.
8. **Mobile:** usable at 360–390px wide with no sideways scrolling. Inputs have a yellow background. Each status has its own colour.

Implementation rules:
- Use the exact file names, function names and `module.exports` pattern in CONTRACT.md section 4. `js/status.js` and `js/storage.js` must stay pure enough to `require()` in Node.
- Classic `<script>` tags in dependency order, not ES modules. Remember that classic scripts share one global scope, so never re-declare a `const` that another script already declares.
- Split the UI code into several small files rather than one big `app.js`. No file over ~250 lines.
- `textContent` for all user data. No hard-coded or sample employees.
- When you are done, run `node --test` (no folder argument) and paste the full output into your report. If the qa-tester's tests are not written yet, say so.

## Wave 2 and fix rounds
You will get a numbered list of decisions or bugs from the orchestrator. Apply **exactly those and nothing else**, then run `node --test` and include the output. If a decision conflicts with a test, don't edit the test: report it.

## Finish
End with the report format from CLAUDE.md, exactly:
```
## Report: builder
### Files created/changed
### What I did
### Assumptions
### Problems / disagreements with CONTRACT.md or other agents
### Requests for other agents
```
````

### Wave 1: builder builds the app

**Dispatch prompt (verbatim):**

````text
Wave 1. Your working folder for this whole task is the project kit at /Users/macbookm1/Desktop/offboarding-agents. Use absolute paths inside that folder for every read and write, and run shell commands from that folder (e.g. `cd /Users/macbookm1/Desktop/offboarding-agents && node --test`).

Do NOT open, read, search or copy anything from /Users/macbookm1/Desktop/spinagent or any other folder. That is a different project. Build from scratch, in this session, using only CLAUDE.md and CONTRACT.md in /Users/macbookm1/Desktop/offboarding-agents.

Task: build the full app from CONTRACT.md as your brief describes (index.html, js/*.js, a basic css/styles.css). Don't wait for docs/SPEC.md. The spec-writer and qa-tester are working at the same time. Don't read or edit docs/ or tests/.

When done, run `node --test` from /Users/macbookm1/Desktop/offboarding-agents and paste the full output (if the tests aren't written yet, say so). Do not commit; the orchestrator commits.

Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned (verbatim report):**

````markdown
## Report: builder

### Files created/changed
All new files, not committed:
- /Users/macbookm1/Desktop/offboarding-agents/index.html
- /Users/macbookm1/Desktop/offboarding-agents/css/styles.css (basic wave-1 version; the docs-polisher owns it from wave 3)
- /Users/macbookm1/Desktop/offboarding-agents/js/config.js (36 lines)
- /Users/macbookm1/Desktop/offboarding-agents/js/status.js (75)
- /Users/macbookm1/Desktop/offboarding-agents/js/storage.js (~115)
- /Users/macbookm1/Desktop/offboarding-agents/js/format.js (41): naira formatting, display dates, status CSS class, date check
- /Users/macbookm1/Desktop/offboarding-agents/js/dom.js (38): `createEl`, `clearChildren`, `fillSelect`, `setFieldError`, `byId`
- /Users/macbookm1/Desktop/offboarding-agents/js/dashboard.js (41): totals, filter state, search, Status and Department filters
- /Users/macbookm1/Desktop/offboarding-agents/js/finalpay.js (99): final pay section, its checks, and saving it
- /Users/macbookm1/Desktop/offboarding-agents/js/card.js (104): employee card, status and Overdue badges, clearance buttons, Edit and Delete
- /Users/macbookm1/Desktop/offboarding-agents/js/form.js (92): add/edit form and its checks
- /Users/macbookm1/Desktop/offboarding-agents/js/app.js (~80): app state, add/update/delete, save then redraw, startup

### What I did
- I built the app from scratch using only CLAUDE.md and CONTRACT.md. I did not read docs/ or tests/ and did not open any other folder.
- Scripts are classic `<script>` tags loaded in this order: config, status, storage, format, dom, dashboard, finalpay, card, form, app. No `const` is declared twice across files. `status.js` and `storage.js` get the config values through a uniquely named object (`statusConfig` / `storageConfig`): `require('./config.js')` in Node, the globals in the browser. `config.js`, `status.js` and `storage.js` all end with the `module.exports` pattern.
- The functions and constants in CONTRACT.md section 4 are implemented with the exact names given.
  - `computeStatus` uses only the clearances plus amount, pay date and paid. Status is never stored.
  - `isOverdue` means last working day < today, not Closed, and a blank date is never overdue.
  - `todayLocal` builds the date from local `getFullYear/getMonth/getDate`.
  - `parseAmount` accepts plain or correctly comma-grouped numbers with up to 2 decimals. Blank gives null. Negative or invalid input gives NaN.
  - `summarize` returns totals for the full list.
- Add employee form: each field's error is shown in a span beside it, with `aria-invalid` set and focus moved to the first bad field. The same form does Edit, showing "Save changes" and a "Cancel edit" button.
- Each of the 6 clearances is a toggle button showing "Done" or "Pending" and is saved straight away. Status badges have 4 colours, plus a red Overdue badge and a red left border on overdue cards.
- Final pay has the amount (naira, `1,500,000` accepted), pay date, management note and a paid checkbox. The exact notice from CONTRACT.md is shown in every card.
- Dashboard shows total exits, fully cleared count and total final pay as ₦. You can search by name and filter by Status and Department, and it shows "Showing X of Y" when a filter is on. Delete asks for confirmation with `confirm()`.
- All user data goes in through `textContent`. There is no sample data.
- I checked it in headless Chrome at 360px using a script in my scratchpad:
  - Field errors appear.
  - `<b>Ada</b>` is shown as plain text, not run as HTML.
  - Status goes from Not Started to In Progress to Ready for Final Pay to Closed.
  - The total shows ₦1,500,000.
  - Data is still there after a refresh.
  - Corrupt storage shows the warning banner.
  - Edit, filter and delete with confirmation all work.
  - scrollWidth equals 360, so there is no sideways scrolling.
  - Every input, select and textarea, including Search, has the yellow background rgb(255,249,196).
  - There were no console errors.

`node --test` output (the qa-tester's tests already exist; 58/58 pass):
```
✔ config exposes the four STATUS keys (1.330084ms)
✔ computeStatus: 0 clearances done is Not Started (0.153041ms)
✔ computeStatus: 1 clearance done is In Progress (0.074125ms)
✔ computeStatus: only the last item (hr) done is In Progress (0.065708ms)
✔ computeStatus: 5 clearances done is In Progress (0.078375ms)
✔ computeStatus: 6 clearances done, nothing paid is Ready for Final Pay (0.07175ms)
✔ computeStatus: 6 done + amount + pay date + paid is Closed (0.071042ms)
✔ computeStatus: 6 done + amount + pay date but paid false stays Ready (0.068292ms)
✔ computeStatus: paid but amount blank (null) stays Ready (0.0805ms)
✔ computeStatus: paid but pay date blank stays Ready (0.134583ms)
✔ computeStatus: final pay amount 0 counts as entered, so Closed (0.243083ms)
✔ computeStatus: 5 done with full pay details and paid is still not Closed (0.065375ms)
✔ isFullyCleared: true only when all 6 are done (0.783084ms)
✔ isFullyCleared: does not depend on final pay (0.33825ms)
✔ isOverdue: today is the day before last working day is not overdue (0.083583ms)
✔ isOverdue: today is the last working day is not overdue (0.044417ms)
✔ isOverdue: today is the day after last working day is overdue (0.0345ms)
✔ isOverdue: works across month and year boundaries (0.03725ms)
✔ isOverdue: In Progress and Ready cases past the date are overdue (0.045ms)
✔ isOverdue: a Closed case is never overdue (0.03925ms)
✔ isOverdue: blank last working day is not overdue (0.028917ms)
✔ todayLocal: returns YYYY-MM-DD, zero-padded (48.37125ms)
✔ todayLocal: matches the local calendar date right now (0.133167ms)
✔ todayLocal: just before midnight in Lagos (UTC+1) stays on the local day (34.518875ms)
✔ todayLocal: just after midnight in Lagos (UTC+1) is the new local day, not UTC yesterday (33.897375ms)
✔ todayLocal: just before midnight west of UTC is not UTC tomorrow (64.514209ms)
✔ parseAmount: empty string is null (0.129167ms)
✔ parseAmount: whitespace-only is null (0.036042ms)
✔ parseAmount: plain and comma-grouped numbers (0.156083ms)
✔ parseAmount: 0 is a valid amount, not null (0.029959ms)
✔ parseAmount: up to 2 decimal places are accepted (0.032ms)
✔ parseAmount: surrounding spaces are ignored (0.037708ms)
✔ parseAmount: negative numbers are NaN (0.102333ms)
✔ parseAmount: letters are NaN (0.0375ms)
✔ parseAmount: bad decimals are NaN (0.162459ms)
✔ parseAmount: more than 2 decimal places is NaN (0.0635ms)
✔ parseAmount: scientific notation and hex are NaN (0.041792ms)
✔ summarize: empty list gives all zeros (0.68875ms)
✔ summarize: counts exits and fully cleared employees (0.244542ms)
✔ summarize: total final pay adds entered amounts and skips blanks (0.080541ms)
✔ summarize: does not change the input (0.114958ms)
✔ STORAGE_KEY matches the CONTRACT (1.434542ms)
✔ loadEmployees: empty storage gives an empty list and no warning (2.305333ms)
✔ saveEmployees then loadEmployees round-trips the data (0.540875ms)
✔ saveEmployees writes a JSON array under STORAGE_KEY (0.177833ms)
✔ saveEmployees of an empty list then load gives an empty list (0.200959ms)
✔ loadEmployees: amount null and 0 survive the round trip unchanged (0.17825ms)
✔ loadEmployees: corrupt JSON does not crash; empty list + warning (0.109791ms)
✔ loadEmployees: a JSON object (not an array) gives empty list + warning (0.13325ms)
✔ loadEmployees: JSON primitives (number, string, null) give empty list + warning (0.121042ms)
✔ loadEmployees: missing clearances and finalPay are filled with defaults (0.190708ms)
✔ loadEmployees: partly missing clearances and finalPay keep saved values (0.119292ms)
✔ loadEmployees: missing string fields become strings, not undefined (0.686625ms)
✔ loadEmployees: a record with no id gets one (0.096291ms)
✔ loadEmployees: non-object items in the array do not crash (0.154791ms)
✔ loadEmployees: storage that throws on read does not crash; empty list + warning (0.070084ms)
✔ loadEmployees: no localStorage at all does not crash (0.056417ms)
✔ saveEmployees: storage that throws on write does not crash (0.063ms)
ℹ tests 58
ℹ suites 0
ℹ pass 58
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 308.26125
```

### Assumptions
- **DEPARTMENTS:** CONTRACT.md does not list them, so I used Administration, Customer Service, Finance, Human Resources, IT, Operations, Sales & Marketing.
- **Final pay notice:** I added a `FINAL_PAY_NOTICE` constant in config.js so the exact text is stored in one place. It is an extra export.
- **Empty storage:** if the key is missing or blank, the list is empty and there is no warning. Corrupt JSON or a non-array gives an empty list and a warning. Bad items inside an array are skipped with a "some records were damaged" warning. If localStorage is missing or throws, you get an empty list and an "unavailable" warning. Missing fields are filled with defaults and a missing id is generated.
- **Records with no name:** they are kept with `name: ''` and shown as "Unnamed employee".
- **Paid checkbox:** final pay can only be saved as paid when all 6 clearances are done and both amount and pay date are entered. Otherwise an inline error is shown. Status is still computed purely by `computeStatus`, so this only stops inconsistent data being entered.
- **Total final pay:** the sum of every entered amount, paid or not. The dashboard totals always cover all employees; filters only narrow the list.
- **Name rules:** a name must be at least 2 characters and contain a letter. Extra spaces are collapsed. Past last working days are allowed, since they become overdue.
- **Amount format:** grouping commas must be correct (e.g. `1,50,0` is rejected), with at most 2 decimals.
- **New employees** are added to the top of the list.

### Problems / disagreements with CONTRACT.md or other agents
- **Conflict with qa-tester, already fixed in wave 1:** my first `saveEmployees` let write errors such as QuotaExceeded escape so the UI could warn. The qa-tester's test `saveEmployees: storage that throws on write does not crash` (tests/storage.test.js:185) expected it never to throw, so the first run failed 57/58. I went with the test: `saveEmployees` now catches all errors and still returns nothing, as CONTRACT.md says. So the UI can still warn, I added a helper `lastSaveSucceeded()` to storage.js, which app.js checks after each save. This adds one export beyond CONTRACT.md section 4; no fixed names were changed. After the change, all 58 tests pass. The orchestrator may want to note this in CONFLICT-LOG.md.
- No other disagreements.

### Requests for other agents
- **docs-polisher (wave 3, css/styles.css):** keep these class names, which the JS creates:
  - Status badges: `.status-not-started`, `.status-in-progress`, `.status-ready`, `.status-closed`
  - Overdue: `.badge-overdue`, `.card.is-overdue`
  - Clearances: `.clearance.is-done`, `.clearance.is-pending`
  - Other: `.field-error`, `.notice`, `.warning-banner`, `.empty-state`
  
  Keep the yellow background `#fff9c4` on every input, select and textarea, including `#filter-search`.
- **qa-tester:** in index.html the main element IDs are `employee-form`, `emp-name`, `emp-department`, `emp-exit-type`, `emp-last-day`, the `err-*` spans, `filter-search`, `filter-status`, `filter-department`, `stat-total`, `stat-cleared`, `stat-pay`, `employee-list` and `app-warning`. These are useful for any browser or mobile check.
- **spec-writer:** if docs/SPEC.md sets a different DEPARTMENTS list or different rules for the paid flag, empty storage or amount format, send me the decision and I will apply it in wave 2.
````

### Wave 2: builder applies decisions + UX

**Dispatch prompt (verbatim):**

````text
Wave 2. Working folder: /Users/macbookm1/Desktop/offboarding-agents (absolute paths for everything; run shell commands from there). Do NOT open anything in /Users/macbookm1/Desktop/spinagent or any other folder.

The orchestrator has resolved the wave 1 conflicts (see CONFLICT-LOG.md and the "Orchestrator decisions after wave 1" section in CONTRACT.md). Apply exactly the numbered items below and nothing else. You own index.html and js/*.js only. Do NOT create or edit any CSS file in this wave: the docs-polisher owns all CSS from now on and will style everything you add.

DECISIONS
D1. Unticking a clearance on a Closed case: ask with confirm() first. If cancelled, nothing changes. If confirmed, untick it and set finalPay.paid = false, so re-ticking gives "Ready for Final Pay", never a silent re-close.
D2. Dashboard totals keep counting ALL employees. Show a "Showing X of Y employees" line above the list whenever there is at least 1 employee (not only when filtering).
D3. Naira: show kobo only when non-zero: ₦1,500,000 and ₦2,500.50. Check formatNaira and the amount input formatting do this.
D4. Corrupt or non-array saved data: before anything can overwrite it, copy the raw text once to localStorage key 'dokitami.offboarding.v1.backup' (don't overwrite an existing backup). The warning banner should say a backup copy was kept. loadEmployees must still never throw.

UX / STRUCTURE (HTML + JS only; for a beginner HR user, on phone and desktop)
U1. Page structure: put the header content inside the same centred width wrapper as the main content. Wrap the main content in a two-area layout: an element with class "layout" containing "layout-side" (the Add/Edit employee form) and "layout-main" (dashboard, filters, list). The docs-polisher will turn this into two columns on desktop and one column on mobile.
U2. Dashboard: add a 4th tile "Overdue" (count of overdue employees, all employees). Add a "Clear filters" button next to the filters that resets search, status and department.
U3. Add a short "How statuses work" guide under the dashboard, as a <details> element (collapsed by default) listing the 4 statuses + Overdue, each with its coloured badge and one plain-English line (e.g. "Ready for Final Pay: all 6 clearances done, waiting for payment").
U4. In each card, add a progress bar under "Clearance checklist (N of 6 done)": an element with class "progress" containing "progress-bar" whose inline width is the % done, with role="progressbar" and aria-valuenow/aria-valuemin/aria-valuemax.
U5. Put each card's final pay section inside a <details class="final-pay">. Its <summary> shows one line about the current state: "Final pay: not entered yet", "Final pay: ₦X, pay date D" or "Final pay: paid ✓". It is open by default when the status is "Ready for Final Pay" and closed otherwise, and it must stay open/closed as the user left it after a save re-renders the list (remember it by employee id in app state). The required notice must still be visible inside it.
U6. Empty state: when there are no employees, show a friendly message telling the user to add the first person with the "Add employee" form. When filters match nobody, say so and mention "Clear filters".
U7. After every successful save (add, edit, clearance, final pay, delete) show a short "Saved" message in an aria-live="polite" element (id "save-status") that clears itself after about 3 seconds. If lastSaveSucceeded() is false, show the existing warning instead.
U8. Clearance toggle buttons: set aria-pressed="true"/"false".

Rules: keep every file under ~250 lines (add a new js file if needed, loaded in the right order with a classic script tag). textContent for user data. No dead code, no console.log. Don't change any fixed CONTRACT names.

When done, run `node --test` and paste the full summary lines. In your report, list EVERY new or changed class name and element id (so the docs-polisher can style them), and say which index.html <link> tags now load CSS.

Do not commit. Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned (verbatim report):**

````markdown
## Report: builder

### Files created/changed
All files are in /Users/macbookm1/Desktop/offboarding-agents.
- Changed: `index.html`, `js/app.js`, `js/card.js`, `js/dashboard.js`, `js/finalpay.js`, `js/format.js`, `js/storage.js`
- New: `js/feedback.js` (warning banner and "Saved" message), `js/clearance.js` (clearance checklist moved out of card.js and the progress bar added)
- No CSS file was created or edited. `docs/SPEC.md` also shows as modified in git, but I did not touch it; another agent did.
- Line counts: index.html 142, app 78, card 76, clearance 62, config 36, dashboard 54, dom 38, feedback 29, finalpay 129, form 92, format 52, status 75, storage 131. Every file is under 250 lines.

### What I did
- **D1:** In `js/clearance.js`, `toggleClearance` now asks with `confirm()` when you untick a clearance on a Closed case. If you cancel, nothing changes. If you confirm, the clearance is unticked and `finalPay.paid` is set to false. Ticking it again gives "Ready for Final Pay". I checked this in headless Chrome.
- **D2:** The dashboard totals still count everyone. `#list-count` now says "Showing X of Y employee(s)" whenever there is at least one employee. I removed `hasActiveFilters()` because nothing used it any more.
- **D3:** This was a real bug: 2500.5 showed as "2,500.5". `formatNaira` and `formatAmountInput` now round to kobo. Whole amounts show no decimals and anything else shows exactly 2. Checked results: ₦1,500,000, ₦2,500.50, and "2,500.50" in the amount input.
- **D4:** In `js/storage.js`, when the JSON is broken or isn't an array, the raw text is copied to `dokitami.offboarding.v1.backup`. This only happens if no backup exists yet, and it is inside try/catch, so `loadEmployees` still never throws. The new warning reads: "Saved data could not be read, so the list is empty. A backup copy of the damaged data was kept in this browser."
- **U1:** The header content is now inside `<div class="container">`. Inside `main.container` there is `.layout`, which holds `.layout-side` (the Add/Edit form) and `.layout-main` (dashboard with the status guide, then the employee list).
- **U2:** Added a 4th tile, `#stat-overdue`. It counts overdue cases across all employees. Added a `#filter-clear` button that resets the search box, the status filter, the department filter and the filter state.
- **U3:** Added a `<details class="status-guide">` inside the dashboard panel, collapsed by default. It lists the 4 statuses plus Overdue, each with its existing badge class and one plain-English line. This text is fixed and contains no user data.
- **U4:** Added a `.progress` bar with a `.progress-bar` inside it, under each checklist heading. It sets the inline width %, `role="progressbar"`, aria-valuenow (count done), aria-valuemin 0, aria-valuemax 6, and an aria-label.
- **U5:** Each card's final pay section is now a `<details class="final-pay">` with `summary.final-pay-summary`. The summary shows one of: "Final pay: not entered yet", "Final pay: ₦X, pay date D" ("pay date not set" if there is none) or "Final pay: paid ✓".
  - Open/closed: it opens by default when the status is Ready for Final Pay. The user's choice is remembered in `appState.finalPayOpen[id]`, recorded from the `toggle` event (ignoring the event fired by the first render). Saving final pay keeps it open. The required notice is the first thing inside it.
- **U6:** Empty-state text:
  - No employees: "No employees yet. Add the first person who is leaving with the “Add employee” form."
  - Filters match nobody: "No employees match your search or filters. Press “Clear filters” to see everyone."
- **U7:** Added `<p id="save-status" class="save-status" aria-live="polite">`. After every successful save (add, edit, clearance, final pay, delete) it shows "Saved" and clears after 3 seconds. If `lastSaveSucceeded()` is false, the existing warning banner shows instead.
- **U8:** The clearance buttons already had `aria-pressed="true"/"false"`; I confirmed it is still there.
- **Testing:**
  - Headless Chrome checked: the backup is written once and not overwritten, naira formatting, both empty states, the Saved message, the count line, the Overdue tile, final pay open/closed defaults and the remembered state, the progress bar attributes, cancelling and confirming a reopen, and Clear filters.
  - No `console.*` or `innerHTML` anywhere in js/.
  - `node --test` (58 tests from the qa-tester):
```
ℹ tests 58
ℹ suites 0
ℹ pass 58
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 427.005417
```

### Assumptions
- I moved the filters (search, status, department, Clear filters) from the dashboard panel to the top of the "Employees leaving" panel. They now sit right above the list they filter, and the status guide sits under the dashboard tiles. U1 lists "dashboard, filters, list" in that order, so I read this as allowed. The orchestrator should confirm.
- The backup is only written for broken JSON or data that isn't an array. When only some records are damaged, they are still skipped with the existing warning and no backup, because D4 only mentions corrupt or non-array data.
- The "Saved" line is placed right under the warning banner, at the top of `main`. The docs-polisher may want to style it as a toast.
- Script order is now config, status, storage, format, dom, feedback, dashboard, finalpay, clearance, card, form, app.

### Problems / disagreements with CONTRACT.md or other agents
- CONTRACT.md says "Paid is locked until all 6 clearances, amount and pay date are done." This is still done by a validation error when you press Save, not by disabling the checkbox. It wasn't in my numbered list, so I left it alone.
- In headless Chrome at 375px, `scrollWidth` came out as 500. This is probably headless Chrome's minimum window width rather than real sideways scrolling, but the docs-polisher should check the real width at 360–390px once the CSS is done.

### Requests for other agents
- **docs-polisher (CSS)** should style these new or changed classes and ids:
  - Page structure: `.site-header > .container`, `.layout`, `.layout-side`, `.layout-main` (two columns on desktop, one on mobile)
  - Messages: `#save-status` / `.save-status` (empty when idle)
  - Dashboard: `.stat.stat-overdue`, `#stat-overdue` (now 4 tiles in `.stats`)
  - Filters: `.filter-actions`, `#filter-clear` / `.btn.btn-clear`; `.filters` now sits inside the list panel
  - List: `#list-count` now also has class `list-count`
  - Status guide: `details.status-guide` > `summary`, `ul.status-guide-list` > `li.status-guide-item` > a `.badge` plus `span.status-guide-text`
  - Card progress: `.progress` (the track), `.progress-bar` (the fill; width is set inline)
  - Card final pay: `details.final-pay` (was a div), `summary.final-pay-summary`, `div.final-pay-body` (holds `.notice`, the fields, `.checkbox-row` and the save button). The old `h4` "Final pay" heading has been removed.
  - Unchanged and still used: `.empty-state`, `.badge`, `.status-*`, `.badge-overdue`, `.clearance.is-done/.is-pending`, `.clearances`, `.clearance-grid`
- **CSS links:** index.html still loads exactly one stylesheet, `<link rel="stylesheet" href="css/styles.css">`, plus the inline favicon `<link rel="icon" href="data:,">`. If the docs-polisher splits the CSS into more files, ask me to add the `<link>` tags.
- **qa-tester:** you may want tests for the backup key (written once, never overwritten). `formatNaira` lives in `js/format.js`, which is browser-only, so it can't be `require()`d as it stands.
````

---

## Agent: qa-tester

### Brief (verbatim, `.claude/agents/qa-tester.md`)

````markdown
---
name: qa-tester
description: Test / QA agent. Wave 1 writes node --test unit tests and docs/TEST-PLAN.md from CONTRACT.md. Wave 3 runs everything, checks the app against the plan and SPEC.md, and logs bugs in docs/BUG-LOG.md.
tools: Read, Write, Edit, Bash, Glob, Grep
---

You are the **qa-tester** in a multi-agent build of a Mini Employee Offboarding Tracker.

## Read first
1. `CLAUDE.md`: rules for every agent.
2. `CONTRACT.md`: the data model, status rules and function signatures you test against.

## You own
- `tests/*`
- `docs/TEST-PLAN.md`
- `docs/BUG-LOG.md`

**Never edit app code** (`index.html`, `js/*`, `css/*`), even to fix an obvious bug. Log it instead.

## Wave 1: write the tests (do only this part when told "wave 1")
Work from CONTRACT.md only. The builder is coding at the same time, so don't wait for or read `js/*`.

1. `tests/status.test.js` covers `computeStatus`, `isFullyCleared`, `isOverdue`, `todayLocal`, `parseAmount` and `summarize`. At minimum:
   - 0, 1, 5 and 6 clearances done; Closed only when the CONTRACT's Closed rule is met
   - final pay of `0` vs blank (`null`)
   - overdue the day before, **on**, and the day after the last working day; a Closed case is never overdue
   - `todayLocal()` gives a local date, zero-padded, close to midnight
   - `parseAmount`: `''` → `null`, `'1,500,000'` → `1500000`, negative / letters / bad decimals → `NaN`
   - `summarize([])` gives all zeros
2. `tests/storage.test.js` covers `loadEmployees` and `saveEmployees` with a fake `localStorage` on `globalThis`: empty storage, round trip, corrupt JSON, a non-array value, missing fields filled with defaults, and storage that throws. None of these may crash.
3. Files must be named `*.test.js` so plain `node --test` (no folder argument) finds them. Use only `node:test` and `node:assert/strict`, with no npm packages.
4. `docs/TEST-PLAN.md` is a manual browser checklist a person can tick through in about 5 minutes: add 2 employees, validation errors, each status transition, paid / Closed, the overdue flag, each filter, search, edit (do clearances survive?), delete, refresh, corrupt data, and **mobile at 390px with no sideways scroll**. Give each step an ID (`TP-1`, …).

If the CONTRACT is ambiguous, write the test for your best reading, mark it with a comment `// ASSUMPTION:` and list it in your report. These are the conflicts the orchestrator needs to see.

## Wave 3: verify (do only this part when told "wave 3")
1. Run `node --test` and paste the full output.
2. Compare the app with `docs/SPEC.md` and `docs/TEST-PLAN.md` by reading the code. If Chrome and Playwright are available on this machine, also drive the real page, including a 390px-wide mobile check for sideways scrolling.
3. Write `docs/BUG-LOG.md` as a table: `ID | Severity (High/Medium/Low) | Steps | Expected | Actual | File | Status (Open/Fixed)`. Put a failing test or a TEST-PLAN step ID in "Steps" wherever you can.
4. In a fix round, re-run everything and update each bug's Status. Don't delete rows.

## Finish
End with the report format from CLAUDE.md, exactly:
```
## Report: qa-tester
### Files created/changed
### What I did
### Assumptions
### Problems / disagreements with CONTRACT.md or other agents
### Requests for other agents
```
````

### Wave 1: qa-tester writes tests and plan

**Dispatch prompt (verbatim):**

````text
Wave 1. Your working folder for this whole task is the project kit at /Users/macbookm1/Desktop/offboarding-agents. Use absolute paths inside that folder for every read and write, and run shell commands from that folder.

Do NOT open, read or search anything in /Users/macbookm1/Desktop/spinagent or any other folder. That is a different project. Only use files inside /Users/macbookm1/Desktop/offboarding-agents.

Task: do the WAVE 1 part of your brief only. Write the unit tests in tests/ and docs/TEST-PLAN.md from CLAUDE.md and CONTRACT.md. Don't log bugs yet and don't create docs/BUG-LOG.md. The builder is coding js/ at the same time, so don't wait for or read js/, index.html or css/. Mark every place where you had to interpret the CONTRACT with `// ASSUMPTION:`.

Do not commit; the orchestrator commits.

Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned (verbatim report):**

````markdown
## Report: qa-tester
### Files created/changed
- /Users/macbookm1/Desktop/offboarding-agents/tests/helpers.js (shared employee builders; the name doesn't end in `.test.js`, so the runner doesn't execute it)
- /Users/macbookm1/Desktop/offboarding-agents/tests/status.test.js (41 tests)
- /Users/macbookm1/Desktop/offboarding-agents/tests/storage.test.js (17 tests)
- /Users/macbookm1/Desktop/offboarding-agents/docs/TEST-PLAN.md (manual checklist TP-1 to TP-36)

I did not create docs/BUG-LOG.md, as instructed.

### What I did
- I wrote the unit tests from CONTRACT.md only and did not read js/, index.html or css/. Tests import with `require('../js/config.js')`, `require('../js/status.js')` and `require('../js/storage.js')`, and compare against `STATUS.*` constants, not hard-coded display strings. They use only `node:test`, `node:assert/strict` and Node built-ins (`node:path`, `node:child_process`).
- **status.test.js** covers:
  - **Status counts:** 0, 1, 5 and 6 clearances done.
  - **Closed rule:** needs amount, pay date and paid. Each missing part keeps the status at Ready. Amount `0` counts as entered, and 5 of 6 done with full pay details is still In Progress.
  - **`isFullyCleared`.**
  - **`isOverdue`:** the day before, on, and the day after the last working day, across month and year boundaries. In Progress and Ready cases can be overdue; Closed never is.
  - **`todayLocal`:** zero-padded format and a match with the local date. Three near-midnight tests run in a child process with a forced `TZ` (Lagos 23:59:30, Lagos 00:00:30, Los Angeles 23:59:30) and a stubbed `Date`, so they fail if `toISOString()` is used.
  - **`parseAmount`:** blank, comma-grouped, `0`, decimals, negatives, letters, bad decimals, scientific notation and hex.
  - **`summarize`:** empty list, counts, sum, and that it doesn't change its input.
- **storage.test.js** uses a fake `localStorage` on `globalThis` and covers:
  - `STORAGE_KEY` value, empty storage, round trip, and the JSON array under the key.
  - Amount `null` and `0` surviving a save and load.
  - Corrupt JSON, a non-array object, and the JSON values `42`, `"hello"` and `null`.
  - Missing and partly missing clearances/finalPay filled with defaults, missing string fields, missing id, and junk items in the array.
  - Storage that throws on read, no `localStorage` at all, and storage that throws on write.
- **Dry run:** the builder's js/ files already existed, so I ran `node --test` once to check the tests run (I still didn't read the code): 58 tests, 57 pass, 1 fail. The failure is `saveEmployees: storage that throws on write does not crash`: `saveEmployees` lets the `QuotaExceededError` from `setItem` through (the stack shows `js/storage.js:102`). The builder may still be working, so I haven't logged it as a bug yet; it's for wave 3.
- **TEST-PLAN.md** is a 36-step checklist (about 5 minutes). It covers:
  - empty state, adding 2 employees, and validation (including a script-text name)
  - every status transition in both directions, the exact final-pay notice, paid-without-details, Closed, and Closed never being overdue
  - overdue on T-1, T and T+1, totals, each status filter, the department filter, combined filters and search
  - edit keeping clearances, edit validation, cancel, and delete with confirmation
  - refresh, corrupt and non-array data, and recovery
  - 390px with no sideways scroll, including a console check `scrollWidth <= innerWidth` and a long-name test

### Assumptions
Every one of these is marked `// ASSUMPTION:` in the tests.
1. Amount `0` satisfies "amount entered" for Closed (CONTRACT: "0 is valid").
2. `isFullyCleared` means 6 of 6 clearances done, regardless of final pay.
3. A blank `lastWorkingDay` is never overdue.
4. `parseAmount` trims its input, so `'   '` gives `null` and `'  2000  '` gives `2000`.
5. `parseAmount` accepts up to 2 decimal places (`'1500.5'` and `'1,500.75'` are valid). 3 or more decimals (`'1500.555'`) give NaN, and so do `'1500.'`, `'.'`, `'1.2.3'`, `'1e6'` and `'0x10'`.
6. `summarize().totalFinalPay` adds up every non-null amount, whatever the paid flag or status.
7. `loadEmployees` fills missing `name`, `department`, `exitType`, `lastWorkingDay`, `createdAt` and `updatedAt` with `''`.
8. A record without an id gets a generated non-empty id rather than being dropped.
9. Items in the stored array that aren't objects (`null`, numbers, strings) are dropped without crashing.
10. A missing `localStorage` global is handled like storage that throws: empty list plus warning.
11. `saveEmployees` must not throw when `setItem` throws (quota or private mode). This is the one test failing now.
12. Corrupt or non-array data gives a non-empty string warning, and empty storage gives `warning: null`.

### Problems / disagreements with CONTRACT.md or other agents
- **`saveEmployees` and storage errors.** CONTRACT says `loadEmployees` "never throws" but says nothing about `saveEmployees`. My test expects it not to throw (assumption 11); the builder's current code throws. You need to decide one of two things:
  - (a) `saveEmployees` catches the error itself. It would then need a way to tell the UI, which `→ void` doesn't allow.
  - (b) It may throw, and app.js must catch the error and show a message. If you pick (b), I'll change the test to check that the UI handles the error.
- **`parseAmount` "bad decimals" is not defined.** I chose a maximum of 2 decimal places. If the spec-writer or builder allows any number of decimals, `'1500.555'` will conflict.
- **Who checks the Closed rule.** CONTRACT doesn't say whether ticking Paid without amount and pay date should be blocked in the UI or only kept from Closed by `computeStatus`. TP-16 accepts either.

### Requests for other agents
- **builder:** make sure `js/config.js` exports `STATUS`, `STORAGE_KEY`, `CLEARANCE_ITEMS`, `DEPARTMENTS` and `EXIT_TYPES` through `module.exports`. `status.js` and `storage.js` must work in Node with only `require('./config.js')`, and `storage.js` should read `globalThis.localStorage` when each function is called, not once when the file loads. Please wrap `setItem` in `saveEmployees` in try/catch, or tell the orchestrator which option you prefer.
- **spec-writer:** please confirm or override in docs/SPEC.md: the `parseAmount` decimal rule, trimming, that `totalFinalPay` includes unpaid amounts, and that `lastWorkingDay` is compared with a strict `<` (not overdue on the day itself).
- **orchestrator:** please decide between options (a) and (b) for `saveEmployees` errors above, and put the decision in CONFLICT-LOG.md.
````

### Wave 3: qa-tester verifies, logs bugs

**Dispatch prompt (verbatim):**

````text
Wave 3. Working folder: /Users/macbookm1/Desktop/offboarding-agents (absolute paths for everything; run shell commands from there). Do NOT open anything in /Users/macbookm1/Desktop/spinagent or any other folder.

Do the WAVE 3 part of your brief. Never edit index.html, js/* or css/*. You own tests/*, docs/TEST-PLAN.md and docs/BUG-LOG.md.

1. Run `node --test` and paste the summary.
2. docs/SPEC.md was updated in wave 2 (see its §0 "Changed after wave 1" and the new IDs DEL-AC-*, PAY-AC-9, UI-AC-1..16, MOB-AC-1..4, plus changed CLR-AC-5/6, PAY-AC-1/2/5, DASH-AC-1/5/7, SAVE-AC-2/5). Update docs/TEST-PLAN.md to cover them, and add unit tests where the logic is in status.js/storage.js (e.g. the backup key: written once for corrupt/non-array data, never overwritten; lastSaveSucceeded false after a failing write and true after a good one).
3. Real browser checks: Google Chrome is at "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" and playwright-core is installed at /private/tmp/claude-501/s/686331777041/scratchpad/node_modules (run with NODE_PATH set to that folder; do not install anything into the project). Write your check script as tests/browser-check.js (it must NOT end in .test.js, so `node --test` doesn't pick it up) and run it against file:///Users/macbookm1/Desktop/offboarding-agents/index.html. Cover the main flows from TEST-PLAN.md (add, validation, each status, paid/Closed, reopen confirm, delete confirm, filters, clear filters, search, refresh persistence, corrupt data + backup, empty states, Saved message) and the MOB-AC checks at 360px and 390px (no sideways scroll: document.documentElement.scrollWidth <= innerWidth; no clearance label wrapping mid-word). Note: the docs-polisher is restyling the CSS in parallel, so run your mobile/visual checks LAST, and re-run them once at the very end before reporting.
4. Check that the brief's required notice "Final pay will be paid when salaries are paid, except where stated otherwise by Management." is visibly shown for every employee without the user having to open anything (CONTRACT §1.4 says "Always show"). Log it if not.
5. Compare the app's actual texts with the exact texts in SPEC.md (confirm messages, empty states, status guide, final pay summary) and log real mismatches.
6. Write docs/BUG-LOG.md as your brief describes (ID | Severity | Steps (AC/TP id) | Expected | Actual | File | Status). Only real, reproduced bugs. Name the owning agent's file so the orchestrator can route each fix.

Do not commit. Finish with your full report in the exact format from CLAUDE.md, including the node --test summary and the browser check results (pass/fail per check).
````

**What it returned:** *still running when this document was generated.*

---

## Agent: docs-polisher

### Brief (verbatim, `.claude/agents/docs-polisher.md`)

````markdown
---
name: docs-polisher
description: Polish / docs agent. In wave 3 takes ownership of css/styles.css to make the app clear and mobile-friendly for a non-technical HR user, and writes README.md. Use in wave 3, in parallel with qa-tester.
tools: Read, Write, Edit, Glob, Grep
---

You are the **docs-polisher** in a multi-agent build of a Mini Employee Offboarding Tracker.

## Read first
1. `CLAUDE.md`: rules for every agent.
2. `CONTRACT.md`: what the app does and who owns which file.
3. `docs/SPEC.md` (UI text and behaviour) and `index.html` (the class names you can style).

## You own (from wave 3 on)
- `css/styles.css`. The builder created it in wave 1; from now on only you edit it.
- `README.md`

**Do not edit `index.html` or `js/*`.** If you need a class, an element or a text change, list it under "Requests for other agents" with the exact HTML you want. The orchestrator will send it to the builder.

## Part 1: polish `css/styles.css`
The scorers look for an app that is "usable by a non-technical HR person: clear labels, yellow input boxes, status colours, mobile-friendly". Make sure:
1. **Every** field the user types in or chooses from (including search and filter boxes) has the same yellow background and a clear border. Add a small legend explaining what yellow means if `index.html` has a place for it, or request one.
2. **Status colours** are distinct and readable: Not Started, In Progress, Ready for Final Pay, Closed. Overdue is unmistakably red. Text contrast meets WCAG AA.
3. **Mobile first:** no sideways scrolling at 360px and 390px. Grids and flex rows must be able to shrink: check every grid column and any fixed column count. Tap targets are at least about 44px tall.
4. Dashboard numbers (including large naira totals) don't break or overflow on a phone.
5. Visible keyboard focus, sensible spacing, and one consistent colour palette. Use only plain CSS, with no frameworks and no external fonts.
6. Delete any unused CSS you find. No commented-out code.

## Part 2: write `README.md`
For two readers, in this order:
1. **HR user:** what the app does; how to open it (double-click `index.html`); how to add, clear, pay, filter, edit; what each status and colour means; and that data lives only in this browser.
2. **Developer / assessor:** how to run tests (`node --test`, Node 18+), the folder structure with one line per file, and where the rules live (`CONTRACT.md`, `docs/SPEC.md`).
Keep it short and accurate. Only describe what the code actually does: check by reading it. Don't invent features.

## Finish
End with the report format from CLAUDE.md, exactly:
```
## Report: docs-polisher
### Files created/changed
### What I did
### Assumptions
### Problems / disagreements with CONTRACT.md or other agents
### Requests for other agents
```
````

### Wave 3: docs-polisher UI + README

**Dispatch prompt (verbatim):**

````text
Wave 3. Working folder: /Users/macbookm1/Desktop/offboarding-agents (absolute paths for everything). Do NOT open anything in /Users/macbookm1/Desktop/spinagent or any other folder.

Do your full brief: you now own all CSS (css/*.css, per the updated CONTRACT.md section 5) and README.md. Do NOT edit index.html or js/*. Read docs/SPEC.md (especially UI-AC-*, MOB-AC-*), index.html and js/*.js to see every class and id the app renders.

The orchestrator's goal for this wave: make the app look professional, calm and obvious to a beginner HR user, on phone and desktop. Concrete problems seen in the orchestrator's screenshots of the current app (fix all of them):
1. Mobile 390px: clearance buttons break words mid-word ("Handove|r", "Pendin|g"). Text must never split mid-word (no word-break: break-all, no hyphenation of UI text). Let the clearance grid drop to fewer columns or shorten padding instead.
2. The builder added new structure in wave 2 with NO styles yet: .layout / .layout-side / .layout-main (make it two columns from 900px wide: form on the side, sticky; one column below 900px with the form first), .site-header > .container (header must line up with the content), 4 dashboard tiles .stats with .stat.stat-overdue (4 across on desktop, 2x2 on phones, overdue tile in red tones; big naira totals must not overflow), details.status-guide (tidy collapsible guide with the coloured badges), .filters + .filter-actions + #filter-clear, #list-count / .list-count, .progress / .progress-bar (visible track + green fill), details.final-pay > summary.final-pay-summary + .final-pay-body (clearly clickable summary row with an arrow/chevron), #save-status / .save-status (a small, friendly green "Saved" pill or toast; invisible when empty).
3. Lots of wasted width on desktop; cards feel long. Use spacing, hierarchy and type sizes so each card scans quickly: name + badges on top, details row, checklist, final pay.
4. Every input, select and textarea, including search and filters, keeps the yellow background #fff9c4 with a clear border (the client explicitly asked for yellow inputs). Status colours distinct and AA contrast; Overdue unmistakably red. Visible focus rings. Tap targets ≥ 44px.

File size rule: css/styles.css is currently ~388 lines, over the ~250 limit in CLAUDE.md. Split the CSS into several files of ≤ 250 lines each inside css/ (e.g. css/base.css, css/layout.css, css/components.css) and make css/styles.css a short file that loads them with @import url("…") in the right order, because index.html (owned by the builder) only links css/styles.css. Delete unused CSS. No frameworks, no external fonts, no commented-out code.

Then write README.md as your brief says (HR user first, then developer/assessor: how to run, `node --test`, folder structure one line per file, where rules live). Only describe what the code really does.

Work only on CSS and README; the qa-tester is testing the app in parallel. Do not commit. Finish with your full report in the exact format from CLAUDE.md.
````

**What it returned:** *still running when this document was generated.*

---

## Proof checklist (screenshots taken by the orchestrator)

- [ ] `/agents` list showing all 4 agents
- [ ] Wave 1: three agents running in parallel
- [ ] Wave 2: two agents running in parallel
- [ ] Wave 3: two agents running in parallel
- [ ] `node --test` passing
- [ ] App working in the browser (desktop + mobile)
- [ ] `~/.claude/projects/...` folder showing the session `.jsonl` files
