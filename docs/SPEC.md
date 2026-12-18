# SPEC: Mini Employee Offboarding Tracker

Single source of truth for **behaviour**. The data model, function names and file ownership are fixed in `CONTRACT.md`. This spec does not change them. Where the two seem to differ, CONTRACT.md wins and the difference is a bug in this spec.

Acceptance criteria are numbered per feature (`ADD-AC-1`, `CLR-AC-1`, …) so tests can reference them.

---

## 1. Users and goal

The user is a **non-technical HR officer** at DOKITAMI. They track everyone who is leaving the company, from notice to final pay. They need to see at a glance who still has clearances outstanding, who is ready to be paid, who has been paid, and who is overdue. The app runs in one browser on a laptop or phone, with no login and no server. The worst outcomes are **lost records** and **someone shown as paid by mistake**. Every decision below is made to avoid those two outcomes.

---

## 2. Page layout (top to bottom)

1. Header: title **"Offboarding Tracker"**
2. Warning banner (only when there is a storage warning, see §9)
3. **Dashboard**: three totals
4. **Add employee** form (becomes **Edit employee** when editing)
5. **Search and filters** bar
6. **Employee list**: one card per employee

---

## 3. Feature: Add employee (ADD)

### What the user does
1. Fills in the form under the heading **"Add employee"**.
2. Presses **"Add employee"**.
3. If valid: the employee appears in the list with status **Not Started**, all six clearances **Pending**, final pay empty. The form clears and focus returns to Name. Data is saved at once.
4. If invalid: nothing is saved, the form keeps what was typed, and each problem field shows its error message directly under it.

### Fields
| Label | Control | Required | Notes |
|---|---|---|---|
| Full name | text | Yes | Trimmed. 1–100 characters after trimming. |
| Department | select | Yes | First option `Select department` (empty value). Options = `DEPARTMENTS`. |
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

Each item is a checkbox with its label and a state word: **Done** when ticked, **Pending** when not. Ticking or unticking saves at once and updates the status badge, overdue flag and dashboard straight away. A progress line shows `X of 6 cleared`.

### Acceptance criteria
- **CLR-AC-1** Items appear in exactly the order and labels above.
- **CLR-AC-2** Ticking an item sets that key to `true`, saves, and updates `updatedAt`.
- **CLR-AC-3** The progress text is `X of 6 cleared`, where X is the number of `true` keys.
- **CLR-AC-4** Unticking an item on a case that is **not** Closed happens at once, with no prompt.
- **CLR-AC-5** Unticking an item on a **Closed** case asks for confirmation first (see §6, rule R5). If HR presses Cancel, nothing changes.
- **CLR-AC-6** Each checkbox can be used by keyboard and has a 44px tap target.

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

---

## 6. Status edge cases (decided)

| # | Question | Decision | Why |
|---|---|---|---|
| R1 | Does Closed need `paid === true`, or is a passed pay date enough? | **`paid === true` is required.** Amount and pay date must also be entered. A passed pay date alone never closes a case. | A planned date is not proof of payment. Payroll runs slip. Auto-closing would hide unpaid leavers. |
| R2 | Overdue **on** the last working day, or only from the day after? | **From the day after.** `lastWorkingDay < today`. | The employee is still at work on their last day and clearances often finish that day. Flagging them early creates noise. This matches CONTRACT §3. |
| R3 | Blank final pay vs `0` | **Blank → `null`**, shown as `Not entered`, adds nothing to totals, does **not** allow Paid. **`0` → `0`**, shown as `₦0.00`, counts as entered, allows Paid. | Some leavers really are owed nothing (e.g. they owe the company). "Not yet worked out" must look different from "worked out as zero". |
| R4 | Dashboard totals: all employees or filtered list? | **The visible (filtered + searched) list.** When any filter or search is active, a line under the totals says `Showing X of Y employees (filtered)`. | HR filters by department to answer "how much do we owe Finance leavers?". The caption stops them mistaking a filtered total for the company total. |
| R5 | Unticking a clearance on a Closed case | **Ask.** Confirm text: `This case is Closed. Marking {Item} as Pending will reopen it. Continue?` OK → item unticked, case reopens (In Progress). Cancel → no change. `paid` stays `true` either way. | Silent reopening could go unnoticed. Blocking would stop HR fixing a real mistake. `paid` is a record of money that was sent, so we never erase it automatically. |
| R6 | Does editing an employee reset clearances or final pay? | **No.** Edit changes only name, department, exit type and last working day. Clearances and final pay are untouched. | Resetting would silently lose work. Changing a last working day does not undo clearances already done. |
| R7 | Can Paid be ticked before all clearances are done? | **No.** The Paid checkbox is disabled unless the case is fully cleared **and** a saved amount **and** a saved pay date exist. Exception: if `paid` is already `true` (e.g. after R5 or old data), the box stays enabled so it can be unticked. | Clearance (especially Finance) is what confirms the amount owed. Paying early skips that check. Keeping it untickable means HR can always correct a mistake. |
| R8 | Management note | Optional free text, up to 500 characters. Shown **under** the standard notice with the label `Management note:`. The standard notice is **always** shown, with or without a note. The note never replaces it. | The brief says "except where stated otherwise by Management", so the note is that exception. The default rule must still be visible. |
| R9 | Accidental Paid tick | Ticking Paid asks: `Mark {Name} as paid {Amount} on {Pay date}? This will close the case.` OK → `paid = true`. Cancel → stays unticked. Unticking Paid asks: `Mark {Name} as not paid? This will reopen the case.` | One stray tap must never record a payment. |
| R10 | Changing amount or pay date on a Closed case | Allowed. If the save would clear the amount or pay date (so the case would reopen), ask: `This case is Closed. Clearing the amount or pay date will reopen it. Continue?` Changing one valid value to another needs no prompt. | Same reason as R5. |

---

## 7. Feature: Final pay (PAY)

### What the user sees and does
Each card has a **Final pay** section:

1. The standard notice, always visible, word for word:
   > **Final pay will be paid when salaries are paid, except where stated otherwise by Management.**
2. If a management note exists: `Management note:` followed by the note text.
3. Inputs:

| Label | Control | Notes |
|---|---|---|
| Final pay (NGN) | text, `inputmode="decimal"` | Optional. Digits, commas, up to 2 decimal places. |
| Pay date | date | Optional. Any valid date. |
| Management note | textarea | Optional. Max 500 characters. |

4. Button **"Save final pay"**. Saves the three fields together.
5. Checkbox **"Paid"**. Saves at once after confirmation (R9), using the **saved** amount and pay date. When disabled, the hint under it reads: `Complete all clearances and save an amount and pay date first.`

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
- **PAY-AC-1** The notice text above appears on every card, exactly, whatever the status.
- **PAY-AC-2** Saving a blank amount stores `null` and shows `Not entered`. Saving `0` stores `0` and shows `₦0.00`.
- **PAY-AC-3** Invalid amount shows the exact message and saves nothing.
- **PAY-AC-4** The Paid checkbox is disabled until fully cleared + saved amount + saved pay date (R7).
- **PAY-AC-5** Ticking Paid shows the R9 confirmation. Cancel leaves `paid === false`.
- **PAY-AC-6** A management note shows under the notice, labelled `Management note:`. The notice is still shown.
- **PAY-AC-7** The note is shown as plain text (HTML is not run).
- **PAY-AC-8** Saving final pay updates `updatedAt` and the dashboard total at once.

---

## 8. Feature: Dashboard and filters (DASH)

### Totals (exact labels)
| Label | Value |
|---|---|
| Total exits | Number of visible employees |
| Fully cleared | Number of visible employees where `isFullyCleared` is true |
| Total final pay | Sum of `amount` over visible employees where `amount !== null`, shown as naira (§11). Paid and unpaid are both counted. |

When any filter or search is active, show below the totals: `Showing X of Y employees (filtered)`, where Y is all employees.

### Filters and search
| Label | Control | Options |
|---|---|---|
| Search by name | text | Case-insensitive "contains" match on name, trimmed. |
| Status | select | `All statuses`, Not Started, In Progress, Ready for Final Pay, Closed, `Overdue` |
| Department | select | `All departments`, then `DEPARTMENTS` |

Button **"Clear filters"** resets all three. Filters combine with AND. Filters update the list as the user types or picks (no Apply button). `Overdue` in the Status filter shows employees where `isOverdue` is true.

### List
- Sorted by last working day, earliest first, then by name A–Z.
- Each card shows: name, department, exit type, last working day, status badge, `Overdue` badge if overdue, clearance checklist, final pay section, **"Edit"** button.

### Empty states (exact text)
| Situation | Message |
|---|---|
| No employees at all | `No employees yet. Add the first person who is leaving using the form above.` |
| Employees exist but none match | `No employees match your search or filters.` plus the **"Clear filters"** button |

With no employees, totals show `0`, `0`, `₦0.00`.

### Acceptance criteria
- **DASH-AC-1** With no data, totals read 0 / 0 / ₦0.00 and the "No employees yet" message shows.
- **DASH-AC-2** `summarize` counts `null` amounts as nothing and `0` amounts as 0.
- **DASH-AC-3** Fully cleared counts both Ready for Final Pay and Closed.
- **DASH-AC-4** Filtering by Department and Status together shows only employees matching both.
- **DASH-AC-5** Totals reflect only the visible list. The `Showing X of Y employees (filtered)` line appears only when a filter or search is active.
- **DASH-AC-6** Search `ada` matches `Ada Obi` and `Adaeze`.
- **DASH-AC-7** If a newly added employee is hidden by the current filters, the list still shows the filtered result. The new record is saved and appears when filters are cleared.
- **DASH-AC-8** "Clear filters" resets search, status and department and shows everyone.

---

## 9. Feature: Persistence (SAVE)

- Every change (add, edit, clearance, final pay, paid) is saved to `localStorage` under `STORAGE_KEY` straight away. There is no Save-all button.
- On page load, `loadEmployees()` runs. It **never throws**.

| Saved data | Result | Banner text (exact) |
|---|---|---|
| Nothing saved yet | Empty list, no banner | none |
| Valid array | Loaded | none |
| Records missing fields | Missing fields filled with defaults (as in ADD-AC-1) | none |
| Some records unreadable (not objects, no name) | Good records kept, bad ones skipped | `Some saved records could not be read and were skipped.` |
| Not JSON / not an array | Empty list | `Saved data could not be read, so the list was started empty. A copy of the old data was kept.` |
| Saving fails (storage full or blocked) | Change kept on screen | `Could not save. Your last change may be lost if you close this page.` |

**Data protection:** before anything overwrites unreadable data, the raw text is copied once to `dokitami.offboarding.v1.backup`. This way corrupt data is never destroyed silently.

### Acceptance criteria
- **SAVE-AC-1** Add an employee, reload: the employee, clearances and final pay are all unchanged.
- **SAVE-AC-2** `localStorage[STORAGE_KEY] = 'not json'` → page loads, list empty, corrupt-data banner shows, no console error.
- **SAVE-AC-3** A record with no `clearances` or no `finalPay` loads with defaults.
- **SAVE-AC-4** `amount: 0` survives a save and reload as `0`, not `null`.
- **SAVE-AC-5** The app works when `localStorage` throws on write: no crash, save-failed banner shows.

---

## 10. Extras

### Edit employee (EDIT)
1. HR presses **"Edit"** on a card.
2. The top form fills with that employee's details. The heading changes to **"Edit employee"** and the button to **"Save changes"**. A **"Cancel"** button appears. The page scrolls to the form.
3. Same validation and messages as Add.
4. Save → the record updates, `updatedAt` changes, `createdAt` and `id` stay the same, and the form returns to Add mode.
5. Cancel → no change, and the form returns to Add mode and clears.

- **EDIT-AC-1** Editing keeps clearances and final pay exactly as they were (R6).
- **EDIT-AC-2** Moving the last working day to a past date makes the overdue flag appear at once (if not Closed).
- **EDIT-AC-3** Cancel discards changes.

### Search: see §8.

### Overdue (OVD)
- Red badge with the text `Overdue` next to the status badge.
- **OVD-AC-1** Shown exactly when `isOverdue(employee, todayLocal())` is true (R2).

### Mobile (MOB): see §12.

---

## 11. Formatting

### Naira
- Display: `₦` + thousands separators + **always 2 decimal places**. Examples: `₦1,500,000.00`, `₦1,500,000.50`, `₦0.00`.
- Input: with or without kobo, with or without commas (see §7).
- `null` amount: `Not entered`.
- Use `toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` or the same output.

### Dates
- Stored: local `YYYY-MM-DD`. Never built with `toISOString()`.
- Shown: `D Mon YYYY`, for example `18 Dec 2026`. Built from the string parts, not `new Date('YYYY-MM-DD')` (which is read as UTC and can shift the day).
- Empty pay date: `Not set`.

---

## 12. Non-functional

| Area | Requirement |
|---|---|
| Mobile | No sideways scrolling at 360px and 390px width. Cards and form stack to one column. Tap targets at least 44×44px. |
| Inputs | **Every** input, select and textarea, including Search and the filters, has a yellow background (`#FFF9C4`) with dark text. |
| Status colours | Not Started: grey. In Progress: blue. Ready for Final Pay: amber. Closed: green. Overdue badge: red. The badge always shows the status **text** as well, so colour is never the only signal. Text contrast is at least 4.5:1. |
| Robustness | Empty, missing or corrupt storage never breaks the page (§9). No uncaught errors in the console. |
| Safety | All user text is shown with `textContent`. |
| Offline | Works by double-clicking `index.html`, with no network. |
| Data | No sample or hard-coded employees. |

---

## 13. Out of scope

- Deleting employees (not in the brief, and safest for data; mistakes are fixed with Edit).
- Login, roles, multiple users or syncing between devices.
- Export or import (CSV, PDF), printing and backups beyond the single corrupt-data copy.
- Currencies other than NGN, and payroll calculation.
- Partial payments or several payments per employee.
- Undo/history and an audit log.
- Email or notification reminders for overdue cases.
- Editable department or exit-type lists inside the app.
- Bulk actions.
