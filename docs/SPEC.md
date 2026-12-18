# SPEC: Mini Employee Offboarding Tracker

Single source of truth for **behaviour**. The data model, function names and file ownership are fixed in `CONTRACT.md`. This spec does not change them. Where the two seem to differ, CONTRACT.md wins and the difference is a bug in this spec.

Acceptance criteria are numbered per feature (`ADD-AC-1`, `CLR-AC-1`, …) so tests can reference them. IDs from wave 1 are kept. Where a rule changed, the ID keeps its number and the new wording replaces the old.

---

## 0. Changed after wave 1

Orchestrator decisions from `CONFLICT-LOG.md` applied in this version:

| Conflict | What changed in this spec | Affected IDs |
|---|---|---|
| #1 | `saveEmployees` never throws. The UI calls `lastSaveSucceeded()` after each save to decide between "Saved" and the save-failed warning. | SAVE-AC-5, UI-AC-14, UI-AC-15 |
| #2 | **Delete is now in scope**, with a confirmation. Removed from Out of scope. | DEL-AC-1 to DEL-AC-4 (new) |
| #3 | Dashboard totals count **all** employees, never the filtered list. A `Showing X of Y employees` line sits by the list. | R4, DASH-AC-5, DASH-AC-7 |
| #4 | Unticking a clearance on a Closed case still asks first, but if confirmed the case reopens **and `paid` becomes `false`**. R10 (clearing amount or pay date on a Closed case) follows the same rule. | R5, R10, CLR-AC-5, PAY-AC-9 (new) |
| #5 | **No confirmation on Paid.** Paid is locked until fully cleared + amount + pay date, and then ticks or unticks at once. R9 removed. | R7, R9, PAY-AC-5 |
| #6 | Naira shows kobo **only when non-zero**: `₦1,500,000`, `₦2,500.50`, `₦0`. | §11, PAY-AC-2, DASH-AC-1 |
| #7 | Corrupt-data backup confirmed (no change in rule). | SAVE-AC-2 |
| #8 | Department list fixed (7 departments, see §3). | ADD fields |
| Wave 2 UI | Two-area layout, Overdue tile, status guide, progress bar, collapsible final pay, Saved message, `aria-pressed` toggles, mobile no-word-break rule. Clearances are now toggle **buttons**, not checkboxes. | UI-AC-1 to UI-AC-16, MOB-AC-1 to MOB-AC-4 (new), CLR-AC-6 |

---

## 1. Users and goal

The user is a **non-technical HR officer** at DOKITAMI. They track everyone who is leaving the company, from notice to final pay. They need to see at a glance who still has clearances outstanding, who is ready to be paid, who has been paid, and who is overdue. The app runs in one browser on a laptop or phone, with no login and no server. The worst outcomes are **lost records** and **someone shown as paid by mistake**. Every decision below is made to avoid those two outcomes.

---

## 2. Page layout (U1)

1. **Header**: title **"Offboarding Tracker"**. Its left edge lines up with the content below (same max width and side padding).
2. **Warning banner** (only when there is a storage warning, see §9).
3. Two areas:

| Area | Contains (top to bottom) |
|---|---|
| **Form side** | Add employee form (becomes Edit employee when editing) |
| **Main side** | Dashboard (4 tiles) → "How statuses work" guide → Search and filters bar → `Showing X of Y employees` → Employee list |

- **Wide screens (900px and wider):** two columns side by side, form side on the left (narrower), main side on the right.
- **Narrower than 900px:** one column. Form side first, main side below it. Both full width.

### Acceptance criteria
- **UI-AC-1** At 1280px width the form and the main area sit side by side in two columns, and the header's left edge lines up with the left edge of the form column.
- **UI-AC-2** At 390px and 768px width there is one column: form first, then dashboard, guide, filters and list, all full width.

---

## 3. Feature: Add employee (ADD)

### What the user does
1. Fills in the form under the heading **"Add employee"**.
2. Presses **"Add employee"**.
3. If valid: the employee appears in the list with status **Not Started**, all six clearances **Pending**, final pay empty. The form clears and focus returns to Name. Data is saved at once and "Saved" shows (UI-AC-14).
4. If invalid: nothing is saved, the form keeps what was typed, and each problem field shows its error message directly under it.

### Fields
| Label | Control | Required | Notes |
|---|---|---|---|
| Full name | text | Yes | Trimmed. 1–100 characters after trimming. |
| Department | select | Yes | First option `Select department` (empty value). Then, in this order: Administration, Customer Service, Finance, Human Resources, IT, Operations, Sales & Marketing (`DEPARTMENTS`, conflict #8). |
| Exit type | select | Yes | First option `Select exit type` (empty value). Options in this order: Resignation, Termination, End of Contract, Other. |
| Last working day | date | Yes | Any valid date, past or future (HR may log a leaver late). |

### Validation messages (exact text)
| Condition | Message |
|---|---|
| Name empty or only spaces | `Enter the employee's full name.` |
| Name over 100 characters | `Name must be 100 characters or fewer.` |
| No department chosen | `Choose a department.` |
| No exit type chosen | `Choose an exit type.` |
| Last working day empty or not a real date | `Enter the last working day.` |

### Acceptance criteria
- **ADD-AC-1** A valid submission creates one employee with `clearances` all `false`, `finalPay = { amount: null, payDate: '', managementNote: '', paid: false }`, a unique `id`, and `createdAt` and `updatedAt` set.
- **ADD-AC-2** The name is stored trimmed (`"  Ada Obi  "` → `"Ada Obi"`).
- **ADD-AC-3** Each invalid field shows its exact message from the table. Several messages can show at once. Nothing is saved.
- **ADD-AC-4** After a successful add the form is empty and the new card is visible in the list (unless current filters hide it, see DASH-AC-7).
- **ADD-AC-5** Two employees with the same name are allowed. Each gets its own `id`.
- **ADD-AC-6** Names containing `<script>` or other HTML show as plain text and never run.

---

## 4. Feature: Clearance checklist (CLR)

### What the user sees and does
Each employee card shows six items, in this order, with these exact labels:

| key | Label |
|---|---|
| `handover` | Handover |
| `manager` | Manager |
| `it` | IT |
| `admin` | Admin |
| `finance` | Finance |
| `hr` | HR |

Each item is a **toggle button** showing its label and a state word: **Done** when on, **Pending** when off. The button has `aria-pressed="true"` when Done and `"false"` when Pending (U8). Pressing it saves at once and updates the status badge, overdue flag, progress bar and dashboard straight away.

Above the items, a **progress bar** (U4) shows how many are done, with the text `X of 6 cleared`. Use a native `<progress max="6">` or `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax="6"`, `aria-valuenow="X"`.

### Acceptance criteria
- **CLR-AC-1** Items appear in exactly the order and labels above.
- **CLR-AC-2** Pressing a Pending item sets that key to `true`, saves, and updates `updatedAt`.
- **CLR-AC-3** The progress text is `X of 6 cleared`, where X is the number of `true` keys.
- **CLR-AC-4** Turning an item back to Pending on a case that is **not** Closed happens at once, with no prompt.
- **CLR-AC-5** *(changed, #4)* Turning an item back to Pending on a **Closed** case asks first (R5). Cancel → nothing changes. OK → the item becomes Pending, `paid` becomes `false`, and the status becomes In Progress. Pressing the item again afterwards gives **Ready for Final Pay**, not Closed.
- **CLR-AC-6** *(changed, U8)* Each item is a `<button>` usable by keyboard (Enter and Space), at least 44px tall, with `aria-pressed` matching its state.
- **UI-AC-7** *(U4)* The progress bar's value equals the number of Done items (0 → empty, 6 → full) and updates at once when an item is pressed.

---

## 5. Feature: Auto status (STAT)

Status is **always computed** by `computeStatus(employee)`. It is never stored and never set by hand.

### Rules (in order, first match wins)
| # | Status (display text) | Condition |
|---|---|---|
| 1 | **Closed** | 6 of 6 done AND `amount !== null` AND `payDate !== ''` AND `paid === true` |
| 2 | **Ready for Final Pay** | 6 of 6 done (and rule 1 not met) |
| 3 | **In Progress** | 1–5 done |
| 4 | **Not Started** | 0 done |

`isFullyCleared(employee)` is `true` when all 6 are done, so it is true for both Ready for Final Pay and Closed.

### Overdue
`isOverdue(employee, today)` is `true` when `lastWorkingDay < today` (string compare of local `YYYY-MM-DD`) **and** status is not Closed. Overdue is a **flag shown next to the status**, not a fifth status.

### Acceptance criteria
- **STAT-AC-1** 0 done → `Not Started`.
- **STAT-AC-2** 1, 3 or 5 done → `In Progress`.
- **STAT-AC-3** 6 done, nothing else → `Ready for Final Pay`.
- **STAT-AC-4** 6 done + amount + pay date + paid → `Closed`.
- **STAT-AC-5** 6 done + paid, but amount `null` → `Ready for Final Pay`. Same if pay date is `''`.
- **STAT-AC-6** 6 done + amount + pay date in the past + `paid === false` → `Ready for Final Pay` (a passed date never closes a case).
- **STAT-AC-7** 5 done + `paid === true` → `In Progress` (paid never skips clearance).
- **STAT-AC-8** Amount `0` counts as entered: 6 done + amount `0` + pay date + paid → `Closed`.
- **STAT-AC-9** `isOverdue` with `lastWorkingDay === today` → `false`.
- **STAT-AC-10** `isOverdue` with `lastWorkingDay` = yesterday and status not Closed → `true`.
- **STAT-AC-11** `isOverdue` on a Closed case with a past last working day → `false`.
- **STAT-AC-12** A Ready for Final Pay case past its last working day **is** overdue.
- **STAT-AC-13** `todayLocal()` returns the local date, not UTC (for example, at 00:30 in Lagos, UTC+1, it returns today's Lagos date, not yesterday).

### "How statuses work" guide (U3)
A collapsible section on the main side (use `<details>`/`<summary>`), **closed by default**, summary text **"How statuses work"**. When opened it lists, each with its coloured badge and one line:

| Badge | Line (exact text) |
|---|---|
| Not Started | No clearances done yet. |
| In Progress | Some clearances done, some still pending. |
| Ready for Final Pay | All 6 clearances done. Final pay not yet marked as paid. |
| Closed | All clearances done and final pay marked as paid. |
| Overdue | The last working day has passed and the case is not Closed yet. |

- **UI-AC-5** The guide is closed on page load and opens and closes by click or keyboard.
- **UI-AC-6** When open it shows all five badges above with their exact lines, using the same colours as the card badges.

---

## 6. Status edge cases (decided)

| # | Question | Decision | Why |
|---|---|---|---|
| R1 | Does Closed need `paid === true`, or is a passed pay date enough? | **`paid === true` is required.** Amount and pay date must also be entered. A passed pay date alone never closes a case. | A planned date is not proof of payment. Payroll runs slip. Auto-closing would hide unpaid leavers. |
| R2 | Overdue **on** the last working day, or only from the day after? | **From the day after.** `lastWorkingDay < today`. | The employee is still at work on their last day and clearances often finish that day. Flagging them early creates noise. Matches CONTRACT §3. |
| R3 | Blank final pay vs `0` | **Blank → `null`**, shown as `Not entered`, adds nothing to totals, does **not** unlock Paid. **`0` → `0`**, shown as `₦0`, counts as entered, unlocks Paid. | Some leavers really are owed nothing. "Not yet worked out" must look different from "worked out as zero". |
| R4 | Dashboard totals: all employees or filtered list? *(changed, #3)* | **All employees, always.** Filters and search change only the list. The line `Showing X of Y employees` sits above the list. | The numbers stay the same while filtering, which is less confusing for a non-technical user. The "Showing" line makes clear the list is narrowed. |
| R5 | Unticking a clearance on a Closed case *(changed, #4)* | **Ask.** Confirm text: `This case is Closed. Marking {Item} as Pending will reopen it and untick Paid. Continue?` OK → item becomes Pending, `paid` becomes `false`, case is In Progress. Cancel → no change. | No silent reopening. Resetting `paid` means re-ticking the item cannot silently re-close the case; HR must tick Paid again on purpose. |
| R6 | Does editing an employee reset clearances or final pay? | **No.** Edit changes only name, department, exit type and last working day. Clearances and final pay are untouched. | Resetting would silently lose work. |
| R7 | Can Paid be ticked before all clearances are done? *(changed, #5)* | **No.** Paid is disabled unless the case is fully cleared **and** a saved amount **and** a saved pay date exist. When enabled, ticking or unticking saves at once with **no confirmation**. Exception: if `paid` is already `true` while not unlocked (old or imported data), the box stays enabled so it can be unticked. | The lock already stops accidental payment. Extra pop-ups slow HR down. HR must always be able to correct a wrong `paid`. |
| R8 | Management note | Optional free text, up to 500 characters. Shown **under** the standard notice with the label `Management note:`. The standard notice is **always** inside the final pay section, with or without a note. The note never replaces it. | The brief says "except where stated otherwise by Management", so the note is that exception. The default rule must still be visible. |
| R9 | Confirmation on Paid *(removed, #5)* | No confirmation. See R7. | Orchestrator decision #5. |
| R10 | Clearing amount or pay date on a Closed case *(changed, #4)* | Changing one valid value to another needs no prompt and the case stays Closed. If the save would make the amount `null` or the pay date `''`, ask: `This case is Closed. Clearing the amount or pay date will reopen it and untick Paid. Continue?` OK → save, `paid` becomes `false`. Cancel → nothing saved. | Same reason as R5: no silent reopen, and no `paid === true` left on a case that is missing its amount or date. |

---

## 7. Feature: Final pay (PAY)

### What the user sees and does
Each card has a **collapsible Final pay section** (U5), built with `<details>`/`<summary>`.

**Summary line** (always visible): `Final pay` followed by one of:

| Situation | Summary text |
|---|---|
| `paid === true` | `paid ✓` |
| amount is `null` | `not entered yet` |
| amount entered, pay date set | `₦X, pay date D` (e.g. `₦1,500,000, pay date 31 Dec 2026`) |
| amount entered, no pay date | `₦X, pay date not set` |

**Open or closed:**
- On page load (and for a newly added card) the section is **open only when the status is Ready for Final Pay**, closed otherwise.
- After the user opens or closes it, it **stays as the user left it** through saves and re-renders for the rest of the page session, even if the status changes.

**Inside the section:**
1. The standard notice, word for word, always present inside the section:
   > **Final pay will be paid when salaries are paid, except where stated otherwise by Management.**
2. If a management note exists: `Management note:` followed by the note text.
3. Inputs:

| Label | Control | Notes |
|---|---|---|
| Final pay (NGN) | text, `inputmode="decimal"` | Optional. Digits, commas, up to 2 decimal places. |
| Pay date | date | Optional. Any valid date. |
| Management note | textarea | Optional. Max 500 characters. |

4. Button **"Save final pay"**. Saves the three fields together (R10 applies on Closed cases).
5. Checkbox **"Paid"**. Saves at once, no confirmation (R7). When disabled, the hint under it reads: `Complete all clearances and save an amount and pay date first.`

### Amount parsing (`parseAmount`)
| Input | Result |
|---|---|
| `''` or only spaces | `null` |
| `1500000` | `1500000` |
| `1,500,000` | `1500000` |
| `1,500,000.50` | `1500000.5` |
| `0` | `0` |
| `-5`, `abc`, `1.234`, `1e5`, `₦100` | `NaN` (invalid) |

Spaces are trimmed and commas removed before parsing. Comma placement is not checked.

### Validation messages (exact text)
| Condition | Message |
|---|---|
| Amount is `NaN` | `Enter a valid amount in naira, e.g. 1,500,000 or 1500000.50. No negatives.` |
| Pay date typed but not a real date | `Enter a valid pay date.` |
| Note over 500 characters | `Management note must be 500 characters or fewer.` |

If any field is invalid, **nothing** in the section is saved.

### Acceptance criteria
- **PAY-AC-1** *(changed, U5)* Every card's final pay section contains the notice text above, exactly, whatever the status. Opening the section shows it.
- **PAY-AC-2** *(changed, #6)* Saving a blank amount stores `null` and shows `Not entered`. Saving `0` stores `0` and shows `₦0`.
- **PAY-AC-3** Invalid amount shows the exact message and saves nothing.
- **PAY-AC-4** The Paid checkbox is disabled until fully cleared + saved amount + saved pay date (R7).
- **PAY-AC-5** *(changed, #5)* When enabled, ticking Paid sets `paid = true` and saves at once with no prompt; the status becomes Closed. Unticking sets `paid = false` at once; the status becomes Ready for Final Pay.
- **PAY-AC-6** A management note shows under the notice, labelled `Management note:`. The notice is still shown.
- **PAY-AC-7** The note is shown as plain text (HTML is not run).
- **PAY-AC-8** Saving final pay updates `updatedAt` and the dashboard total at once.
- **PAY-AC-9** *(new, #4)* On a Closed case, saving a blank amount or blank pay date asks the R10 question. Cancel → nothing saved. OK → saved, `paid === false`, status Ready for Final Pay.
- **UI-AC-8** *(U5)* The summary reads `not entered yet` / `₦X, pay date D` / `paid ✓` as in the table above.
- **UI-AC-9** *(U5)* On load, the section is open on Ready for Final Pay cards and closed on all others.
- **UI-AC-10** *(U5)* If the user opens a closed section (or closes an open one) and then saves anything on that card or another card, the section keeps the state the user left it in.

---

## 8. Feature: Dashboard and filters (DASH)

### Tiles (U2, exact labels)
Four tiles. **All count every employee**, whatever the filters (R4).

| Label | Value |
|---|---|
| Total exits | Number of employees |
| Fully cleared | Number of employees where `isFullyCleared` is true |
| Total final pay | Sum of `amount` where `amount !== null`, shown as naira (§11). Paid and unpaid are both counted. |
| Overdue | Number of employees where `isOverdue(employee, todayLocal())` is true |

### Filters and search
| Label | Control | Options |
|---|---|---|
| Search by name | text | Case-insensitive "contains" match on name, trimmed. |
| Status | select | `All statuses`, Not Started, In Progress, Ready for Final Pay, Closed, `Overdue` |
| Department | select | `All departments`, then `DEPARTMENTS` |

Button **"Clear filters"** (always visible in the filters bar) resets all three. Filters combine with AND and update the list as the user types or picks (no Apply button). `Overdue` in the Status filter shows employees where `isOverdue` is true.

Above the list, whenever there is at least one employee: `Showing X of Y employees`, where X is the number in the list and Y is all employees.

### List
- Sorted by last working day, earliest first, then by name A–Z.
- Each card shows: name, department, exit type, last working day, status badge, `Overdue` badge if overdue, progress bar, clearance toggles, final pay section, **"Edit"** button, **"Delete"** button.

### Empty states (U6, exact text)
| Situation | Message |
|---|---|
| No employees at all | `No employees yet. Add the first person who is leaving using the Add employee form.` |
| Employees exist but none match | `No employees match your search or filters. Press Clear filters to see everyone.` plus a **"Clear filters"** button inside the message |

With no employees, the tiles show `0`, `0`, `₦0`, `0`.

### Acceptance criteria
- **DASH-AC-1** *(changed, #6, U2)* With no data, tiles read 0 / 0 / ₦0 / 0 and the "No employees yet" message shows.
- **DASH-AC-2** `summarize` counts `null` amounts as nothing and `0` amounts as 0.
- **DASH-AC-3** Fully cleared counts both Ready for Final Pay and Closed.
- **DASH-AC-4** Filtering by Department and Status together shows only employees matching both.
- **DASH-AC-5** *(changed, #3)* Tiles do **not** change when a filter or search is applied. `Showing X of Y employees` shows the list count and the overall count, and updates as filters change.
- **DASH-AC-6** Search `ada` matches `Ada Obi` and `Adaeze`.
- **DASH-AC-7** *(changed, #3)* If a newly added employee is hidden by the current filters, the list still shows the filtered result, the tiles and Y in `Showing X of Y` go up by one, and the new record appears when filters are cleared.
- **DASH-AC-8** "Clear filters" resets search, status and department and shows everyone.
- **UI-AC-3** *(U2)* The Overdue tile equals the number of employees with the Overdue badge, counted across all employees, and does not change with filters.
- **UI-AC-4** *(U2)* "Clear filters" is visible in the filters bar at all times, not only in the no-match message.
- **UI-AC-11** *(U6)* With no employees, the friendly empty message above shows and no `Showing` line or empty card is shown.
- **UI-AC-12** *(U6)* With employees but no match, the no-match message (mentioning Clear filters) and its button show; pressing the button shows everyone.

---

## 9. Feature: Persistence (SAVE)

- Every change (add, edit, delete, clearance, final pay, paid) is saved to `localStorage` under `STORAGE_KEY` straight away. There is no Save-all button.
- After each save the UI calls `lastSaveSucceeded()` (conflict #1) to show either "Saved" or the save-failed warning (U7).
- On page load, `loadEmployees()` runs. It **never throws**.

| Saved data | Result | Banner text (exact) |
|---|---|---|
| Nothing saved yet | Empty list, no banner | none |
| Valid array | Loaded | none |
| Records missing fields | Missing fields filled with defaults (as in ADD-AC-1) | none |
| Some records unreadable (not objects, no name) | Good records kept, bad ones skipped | `Some saved records could not be read and were skipped.` |
| Not JSON / not an array | Empty list | `Saved data could not be read, so the list was started empty. A copy of the old data was kept.` |
| Saving fails (storage full or blocked) | Change kept on screen | `Could not save. Your last change may be lost if you close this page.` |

**Data protection (confirmed, #7):** before anything overwrites unreadable data, the raw text is copied once to `dokitami.offboarding.v1.backup`. An existing backup is never overwritten.

### Saved message (U7)
- A status area with `aria-live="polite"` near the top of the main side.
- After every successful save it shows **`Saved`** and clears after about 3 seconds. A new save restarts the timer.
- If `lastSaveSucceeded()` is `false`, it shows the save-failed warning text from the table instead (styled as a warning, not cleared automatically) until the next successful save.

### Acceptance criteria
- **SAVE-AC-1** Add an employee, reload: the employee, clearances and final pay are all unchanged.
- **SAVE-AC-2** `localStorage[STORAGE_KEY] = 'not json'` → page loads, list empty, corrupt-data banner shows, the raw text is in `dokitami.offboarding.v1.backup`, no console error.
- **SAVE-AC-3** A record with no `clearances` or no `finalPay` loads with defaults.
- **SAVE-AC-4** `amount: 0` survives a save and reload as `0`, not `null`.
- **SAVE-AC-5** *(changed, #1)* When `localStorage` throws on write, `saveEmployees` does not throw, `lastSaveSucceeded()` returns `false`, the page does not crash and the save-failed warning shows. After a later successful write it returns `true`.
- **UI-AC-14** *(U7)* After any change (add, edit, delete, clearance, final pay, paid), `Saved` appears in an `aria-live` region and disappears after about 3 seconds.
- **UI-AC-15** *(U7)* When the save fails, the warning shows instead of `Saved`.

---

## 10. Extras

### Edit employee (EDIT)
1. HR presses **"Edit"** on a card.
2. The form fills with that employee's details. The heading changes to **"Edit employee"** and the button to **"Save changes"**. A **"Cancel"** button appears. On one-column layouts the page scrolls to the form; focus moves to Name.
3. Same validation and messages as Add.
4. Save → the record updates, `updatedAt` changes, `createdAt` and `id` stay the same, and the form returns to Add mode.
5. Cancel → no change, and the form returns to Add mode and clears.

- **EDIT-AC-1** Editing keeps clearances and final pay exactly as they were (R6).
- **EDIT-AC-2** Moving the last working day to a past date makes the overdue flag appear at once (if not Closed).
- **EDIT-AC-3** Cancel discards changes.

### Delete employee (DEL) *(new, #2)*
1. HR presses **"Delete"** on a card.
2. Confirm text: `Delete {Name}? This removes their record and cannot be undone.`
3. OK → the record is removed, saved at once, tiles and list update. Cancel → nothing changes.

- **DEL-AC-1** Delete always asks first. Cancel leaves the record and storage unchanged.
- **DEL-AC-2** OK removes exactly that employee (by `id`, so a same-name employee is kept) and the removal survives a reload.
- **DEL-AC-3** Tiles and `Showing X of Y` update at once. Deleting the last employee shows the "No employees yet" message.
- **DEL-AC-4** Deleting the employee currently being edited returns the form to Add mode and clears it.

### Search: see §8.

### Overdue (OVD)
- Red badge with the text `Overdue` next to the status badge.
- **OVD-AC-1** Shown exactly when `isOverdue(employee, todayLocal())` is true (R2).

### Mobile (MOB): see §12.

---

## 11. Formatting

### Naira *(changed, #6)*
- Display: `₦` + thousands separators. **Kobo shown only when non-zero, and then always 2 digits.** Examples: `₦1,500,000`, `₦2,500.50`, `₦1,500,000.05`, `₦0`.
- Input: with or without kobo, with or without commas (see §7).
- `null` amount: `Not entered`.
- Same output as `toLocaleString('en-NG', { minimumFractionDigits: k, maximumFractionDigits: 2 })` where `k` is 0 for whole numbers and 2 otherwise.

### Dates
- Stored: local `YYYY-MM-DD`. Never built with `toISOString()`.
- Shown: `D Mon YYYY`, for example `18 Dec 2026`. Built from the string parts, not `new Date('YYYY-MM-DD')` (which is read as UTC and can shift the day).
- Empty pay date: `Not set`.

---

## 12. Non-functional

| Area | Requirement |
|---|---|
| Mobile | No sideways scrolling at 360px and 390px width. One column below 900px (U1). Tap targets at least 44×44px. No word split across lines. |
| Inputs | **Every** input, select and textarea, including Search and the filters, has a yellow background (`#FFF9C4`) with dark text. |
| Status colours | Not Started: grey. In Progress: blue. Ready for Final Pay: amber. Closed: green. Overdue badge: red. The badge always shows the status **text** as well, so colour is never the only signal. Text contrast is at least 4.5:1. |
| Accessibility | Clearance toggles expose `aria-pressed` (U8). Saved message is `aria-live` (U7). Collapsibles work by keyboard. |
| Robustness | Empty, missing or corrupt storage never breaks the page (§9). No uncaught errors in the console. |
| Safety | All user text is shown with `textContent`. |
| Offline | Works by double-clicking `index.html`, with no network. |
| Data | No sample or hard-coded employees. |

### Acceptance criteria
- **MOB-AC-1** At 360px and at 390px width, `document.documentElement.scrollWidth <= window.innerWidth` with data in the list (including a 100-character name and a `₦1,500,000.50` amount): no sideways scrolling.
- **MOB-AC-2** At 360px and 390px, no word breaks mid-word: clearance labels and state words (e.g. `Handover`, `Pending`), status badges (`Ready for Final Pay`), tile labels and button text each stay whole on one line or wrap only between words. No `word-break: break-all`; no hyphenation of UI text.
- **MOB-AC-3** At 360px every button, toggle and input is at least 44px tall.
- **MOB-AC-4** At 360px the four dashboard tiles fit without overflow (e.g. 2×2), and `Total final pay` shows the full amount without being cut off.
- **UI-AC-16** *(U8)* Every clearance toggle has `aria-pressed` equal to `"true"` when Done and `"false"` when Pending, and it changes when pressed.
- **UI-AC-13** *(U1)* The header content and main content share the same max width and side padding at 1280px (left edges line up).

---

## 13. Out of scope

- Login, roles, multiple users or syncing between devices.
- Export or import (CSV, PDF), printing and backups beyond the single corrupt-data copy.
- Undo after Delete, undo/history and an audit log.
- Currencies other than NGN, and payroll calculation.
- Partial payments or several payments per employee.
- Email or notification reminders for overdue cases.
- Editable department or exit-type lists inside the app.
- Bulk actions (bulk delete, bulk tick).
- Remembering collapsible open/closed state across page reloads (only within the session, UI-AC-10).
