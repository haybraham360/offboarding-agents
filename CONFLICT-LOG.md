# Conflict log (orchestrator decisions)

Fill in during the session with conflicts that REALLY came up. I need at least 1. I'll be asked to walk through one in the interview.

| # | Topic | Agent A said | Agent B said | My decision | Why | Sent to |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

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
