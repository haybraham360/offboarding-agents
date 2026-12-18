# Manual Test Plan: Mini Offboarding Tracker

About 5 minutes in a desktop browser plus Chrome DevTools device mode. Tick each box. If a step fails, note its ID (for example `TP-7`) in `docs/BUG-LOG.md`.

**Setup:** open `index.html` by double-clicking it (`file://`). Open DevTools → Application → Local Storage and delete the key `dokitami.offboarding.v1`, then refresh. Keep the Console open; it must stay free of red errors for the whole run.

Use real dates relative to today. Below, **T** = today, **T-1** = yesterday, **T+7** = a week from today.

## A. Empty start and adding employees
- [ ] **TP-1 Empty state.** Fresh load shows no employees, a clear empty message, and dashboard totals of 0 exits, 0 fully cleared, NGN 0 final pay. No sample or fake data appears.
- [ ] **TP-2 Add employee 1.** Name `Ada Obi`, Department any, Exit Type `Resignation`, Last Working Day **T+7**. Save. The row appears with status **Not Started**, no overdue flag. Total exits = 1.
- [ ] **TP-3 Add employee 2.** Name `Bayo Ade`, a different Department, Exit Type `Termination`, Last Working Day **T-1**. Save. Status **Not Started** and an **Overdue** flag is shown. Total exits = 2.
- [ ] **TP-4 Exit types.** The Exit Type list offers exactly Resignation, Termination, End of Contract, Other.

## B. Validation
- [ ] **TP-5 Required fields.** Submit the add form with everything empty. It is not saved; each missing field shows a readable error message next to it (not just a red border). No row is added.
- [ ] **TP-6 Blank-only name.** Name of only spaces is rejected.
- [ ] **TP-7 Bad final pay amount.** In final pay, try `-500`, `abc`, `1.2.3`. Each is rejected with a message and nothing is saved. Then `1,500,000` is accepted and displays as NGN 1,500,000.
- [ ] **TP-8 Zero amount.** Final pay amount `0` is accepted and shown as NGN 0, not as blank.
- [ ] **TP-9 Script text is shown as text.** Add an employee named `<b>Test</b><img src=x onerror=alert(1)>`. The name shows literally, nothing is bold, no alert pops up. Delete it afterwards.

## C. Status transitions (use Ada Obi)
- [ ] **TP-10 Clearance list.** The checklist shows 6 items in order: Handover, Manager, IT, Admin, Finance, HR, all Pending.
- [ ] **TP-11 Not Started → In Progress.** Mark Handover Done. Status changes to **In Progress** immediately, without refresh.
- [ ] **TP-12 Still In Progress at 5.** Mark Manager, IT, Admin, Finance Done (5 of 6). Status is still **In Progress**.
- [ ] **TP-13 In Progress → Ready for Final Pay.** Mark HR Done. Status becomes **Ready for Final Pay**. Fully cleared count = 1.
- [ ] **TP-14 Going back.** Set HR back to Pending. Status returns to **In Progress**, fully cleared count = 0. Set HR to Done again.

## D. Final pay and Closed (Ada Obi)
- [ ] **TP-15 Notice text.** The final pay area always shows exactly: *"Final pay will be paid when salaries are paid, except where stated otherwise by Management."*
- [ ] **TP-16 Paid without details stays Ready.** Tick Paid with no amount and no pay date. Either it is blocked with a message, or the status stays **Ready for Final Pay**. It must not show Closed.
- [ ] **TP-17 Closed.** Enter amount `250,000`, a pay date, a management note, and Paid. Status becomes **Closed**. Total final pay includes 250,000.
- [ ] **TP-18 Closed is never overdue.** Edit Ada's Last Working Day to **T-1** while Closed. No overdue flag appears.
- [ ] **TP-19 Un-pay.** Untick Paid. Status goes back to **Ready for Final Pay** and the overdue flag appears (date is now in the past). Tick Paid again.

## E. Overdue
- [ ] **TP-20 Boundary.** Edit Bayo's Last Working Day to **T** (today). No overdue flag. Change it to **T-1**: flag appears. Change it to **T+1**: flag goes away.

## F. Dashboard, filters and search
- [ ] **TP-21 Totals.** Totals match the list: total exits = rows, fully cleared = rows with 6/6 done, total final pay = sum of entered amounts in NGN.
- [ ] **TP-22 Filter by each status.** Pick Not Started, In Progress, Ready for Final Pay, Closed in turn. Only matching rows show each time. A filter with no matches shows an empty message, not a blank page.
- [ ] **TP-23 Filter by department.** Pick Ada's department: only Ada shows. Pick Bayo's: only Bayo shows.
- [ ] **TP-24 Combined filters.** Status + department together narrow the list correctly. Resetting to "All" shows everyone.
- [ ] **TP-25 Search.** Type `ada` (lower case) in search: only Ada Obi shows. Clear search: both show. Search for `zzz`: empty message.

## G. Edit and delete
- [ ] **TP-26 Edit keeps clearances.** Put Bayo at 3 clearances Done. Edit his name to `Bayo Adeyemi` and change department. Save. The 3 clearances are still Done, status still **In Progress**, final pay untouched.
- [ ] **TP-27 Edit validation.** While editing, clear the name and save. It is rejected with a message; the old data is unchanged.
- [ ] **TP-28 Cancel edit.** Start an edit, change fields, cancel. Nothing changed.
- [ ] **TP-29 Delete asks first.** Click delete on Bayo. A confirmation appears. Cancel: Bayo stays. Delete again and confirm: Bayo is gone and the totals update.

## H. Persistence
- [ ] **TP-30 Refresh.** Refresh the page. Ada and all her clearances, final pay details, and Closed status are still there. Filters/search state may reset.
- [ ] **TP-31 Corrupt data.** In DevTools → Local Storage, set `dokitami.offboarding.v1` to `{broken`. Refresh. The app loads (no blank page, no red console error), shows an empty list and a visible warning that saved data could not be read.
- [ ] **TP-32 Non-array data.** Set the key to `{"a":1}`. Refresh. Same result as TP-31.
- [ ] **TP-33 Recover.** Add a new employee after TP-32. It saves, and refresh keeps it.

## I. Mobile (390px)
- [ ] **TP-34 No sideways scroll.** DevTools device mode, width **390px** (iPhone 12/13/14). Scroll the whole page top to bottom: there is **no horizontal scroll bar** and nothing is cut off on the right. In the console, `document.documentElement.scrollWidth <= window.innerWidth` returns `true`.
- [ ] **TP-35 Usable on mobile.** At 390px the add form, clearance checklist, final pay fields, filters, search, edit and delete buttons can all be reached and tapped; text is readable without zooming.
- [ ] **TP-36 Mobile with long text.** Add an employee with a very long name (60+ characters, no spaces). Still no sideways scroll at 390px.
