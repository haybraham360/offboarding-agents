# CONTRACT: shared by all agents (written by the orchestrator)

This is the fixed interface. It lets agents work in parallel without waiting for each other. Agents may not change it. If an agent disagrees, it reports the disagreement and the orchestrator decides.

## 1. Product brief (from DOKITAMI)
A single-page web app for HR to track employees who are leaving. 6 features:
1. **Add employee:** Name, Department, Exit Type (Resignation / Termination / End of Contract / Other), Last Working Day.
2. **Clearance checklist:** Handover + Manager, IT, Admin, Finance, HR. Each is Done or Pending.
3. **Auto status:** Not Started → In Progress → Ready for Final Pay → Closed, based on clearance.
4. **Final pay:** Final Pay (NGN) + Pay Date + Management note. Always show: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*
5. **Dashboard:** total exits, fully cleared count, total final pay. Filter by Status or Department.
6. **Persistence:** refresh does not lose data (localStorage).

Also required: overdue flag, edit employee, works on mobile.

## 2. Data model
```js
Employee = {
  id: string,
  name: string,
  department: string,          // one of DEPARTMENTS
  exitType: string,            // one of EXIT_TYPES
  lastWorkingDay: string,      // 'YYYY-MM-DD'
  clearances: { handover: bool, manager: bool, it: bool, admin: bool, finance: bool, hr: bool },
  finalPay: {
    amount: number | null,     // null = not entered. 0 is valid.
    payDate: string,           // 'YYYY-MM-DD' or ''
    managementNote: string,    // '' by default
    paid: boolean              // false by default
  },
  createdAt: string,
  updatedAt: string
}
```

## 3. Status rules (baseline; spec-writer refines edge cases)
- **Not Started:** 0 of 6 clearances done
- **In Progress:** 1–5 done
- **Ready for Final Pay:** 6 of 6 done, not yet paid
- **Closed:** 6 of 6 done AND amount entered AND pay date entered AND paid === true
- **Overdue:** lastWorkingDay < today (local date) AND status is not Closed

### Orchestrator decisions after wave 1 (see CONFLICT-LOG.md #1–#8)
- Delete is kept, with a confirmation.
- Dashboard totals always count ALL employees. The list shows "Showing X of Y".
- Unticking a clearance on a Closed case asks first. If confirmed, the case reopens and `paid` becomes false.
- "Paid" is locked until all 6 clearances, amount and pay date are done. No extra confirmation.
- Naira shows kobo only when non-zero: ₦1,500,000 · ₦2,500.50.
- Corrupt saved data is copied once to `dokitami.offboarding.v1.backup` before anything overwrites it.

## 4. Fixed function names
`js/config.js` (globals):
`DEPARTMENTS` (= Administration, Customer Service, Finance, Human Resources, IT, Operations, Sales & Marketing), `EXIT_TYPES`, `CLEARANCE_ITEMS` (array of `{ key, label }` in order Handover, Manager, IT, Admin, Finance, HR), `STATUS` (`NOT_STARTED`, `IN_PROGRESS`, `READY`, `CLOSED` → display strings), `STORAGE_KEY = 'dokitami.offboarding.v1'`

`js/status.js` (pure, no DOM):
- `computeStatus(employee) → string` (one of STATUS values)
- `isFullyCleared(employee) → boolean`
- `isOverdue(employee, today) → boolean` (today is 'YYYY-MM-DD')
- `todayLocal() → 'YYYY-MM-DD'`
- `parseAmount(text) → number | null` ('' → null, '1,500,000' → 1500000, negative or invalid → NaN)
- `summarize(employees) → { totalExits, fullyCleared, totalFinalPay }`

`js/storage.js`:
- `loadEmployees() → { employees: Employee[], warning: string | null }` (never throws; bad data → empty list + warning; missing fields filled with defaults)
- `saveEmployees(employees) → void` (never throws)
- `lastSaveSucceeded() → boolean` (added after wave 1, conflict #1: lets the UI warn when a save failed)

`status.js` and `storage.js` end with:
```js
if (typeof module !== 'undefined') module.exports = { ... };
```
`status.js` and `storage.js` read the constants they need from `config.js`. In Node, they `require('./config.js')`. So `config.js` must also export with the same pattern.

## 5. File ownership (no two agents edit the same file)
| File | Owner |
|---|---|
| `docs/SPEC.md` | spec-writer |
| `index.html`, `js/*.js` | builder |
| `css/*.css` | builder creates a basic version in wave 1 → docs-polisher owns all CSS files from wave 3 |
| `tests/*`, `docs/TEST-PLAN.md`, `docs/BUG-LOG.md` | qa-tester |
| `README.md` | docs-polisher |
| `CONTRACT.md`, `CONFLICT-LOG.md`, `AGENT-MAP.md` | orchestrator (me) only |
