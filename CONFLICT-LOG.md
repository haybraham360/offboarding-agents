# Conflict log (orchestrator decisions)

Conflicts that really came up between the agents' wave 1 outputs (spec-writer, builder, qa-tester ran in parallel 10:36–10:41 WAT, commit `ddea4ce`). Decided 10:47 WAT.

| # | Topic | Agent A said | Agent B said | My decision | Why | Sent to |
|---|---|---|---|---|---|---|
| 1 | `saveEmployees` when browser storage is full | **qa-tester**: test `saveEmployees: storage that throws on write does not crash` expects it never to throw | **builder**: first version let the error through so the UI could warn: `node --test` **57/58 failed** | Accept the builder's wave-1 fix: `saveEmployees` catches the error, and a new `lastSaveSucceeded()` tells the UI. Added to CONTRACT §4 | Keeps CONTRACT's `→ void` and "never crash", and the UI can still warn HR | builder (done in wave 1, now 58/58) · CONTRACT updated |
| 2 | Delete employee | **spec-writer**: no delete (out of scope, avoids data loss) | **builder** built Delete with a confirmation; **qa-tester**'s TEST-PLAN expects it | Keep Delete, with a confirmation | HR must be able to remove a record added by mistake, and the confirmation stops accidents | spec-writer (update SPEC) |
| 3 | Dashboard totals | **spec-writer**: totals follow the filter | **builder**: totals always count everyone | Everyone, plus "Showing X of Y" next to the list | The numbers stay the same when filtering, which is less confusing for a non-technical user | spec-writer (update SPEC), builder (add "Showing X of Y" always) |
| 4 | Unticking a clearance on a Closed case | **spec-writer**: ask first, then reopen; `paid` is kept | **builder**: no confirmation | Ask first. If confirmed, reopen **and** set `paid` to false | No silent reopen, and re-ticking can't silently re-close the case | builder, spec-writer |
| 5 | Confirming Paid | **spec-writer**: confirm every tick or untick of Paid | **builder**: no confirmation; Paid is blocked until ready | No confirmation. Paid stays locked until all 6 clearances, amount and pay date are done | The lock already prevents accidents; extra pop-ups slow HR down | spec-writer |
| 6 | Naira display | **spec-writer**: always 2 decimals (₦1,500,000.00) | **builder**: whole naira (₦1,500,000) | Show kobo only when there is any (₦1,500,000 / ₦2,500.50) | Shorter, and it fits the dashboard tiles on a phone | builder (check), spec-writer |
| 7 | Corrupt saved data | **spec-writer**: keep a one-off copy under `dokitami.offboarding.v1.backup` before overwriting | **builder**: no backup | Add the backup | Never destroy HR data silently | builder, spec-writer · CONTRACT updated |
| 8 | Department list | **spec-writer**: left to the orchestrator | **builder**: picked 7 departments | Use the builder's 7. Added to CONTRACT §4 | Covers a typical company; one fixed list for everyone | CONTRACT updated |

## Where conflicts usually appear (check these in Prompt 2)
- **Closed rule:** does Closed need paid = true, or just a pay date that has passed?
- **Overdue on the day itself:** is someone overdue ON their last working day, or only the day after?
- **Blank vs 0 pay:** does the builder save blank as 0? Do the tests expect null?
- **Dashboard totals:** all employees vs filtered list.
- **Unticking a clearance on a Closed case:** silently reopen, block it, or ask?
- **Edit:** does saving the edit form reset clearances or final pay?

## How I decide
1. Go back to the client's brief (CONTRACT.md section 1). The brief wins.
2. If the brief doesn't say, pick what's safest for HR (e.g. don't lose data, don't mark paid by accident).
3. Pick what's simplest to explain to a non-technical user.
4. Write the decision down, update CONTRACT.md if needed, and send it to the one agent who owns the file.
