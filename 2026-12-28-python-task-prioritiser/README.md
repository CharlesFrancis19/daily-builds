# Day 9 — Task Prioritiser (Python)

A small task prioritiser CLI: add tasks with importance and urgency
ratings, an optional due date and a time estimate, and it ranks the open
list by a simple score you can check by hand, so the most pressing work
comes first. Data is stored in a single JSON file.

## What it does

- Add a task with importance and urgency (1–5 each), an optional due
  date (YYYY-MM-DD) and an estimate in minutes
- Score each open task as `importance × 2 + urgency × 3 + due bonus`,
  where the bonus is 10 if overdue, 8 if due today, 5 if due within
  2 days, 2 if due within 7 days, and 0 otherwise
- Map each task to an Eisenhower quadrant from its ratings — `do`
  (important and urgent), `schedule`, `delegate`, or `drop` — and list
  open tasks by quadrant
- List open tasks highest score first (ties broken by earlier due
  date), flag overdue tasks, search titles case-insensitively, and
  mark tasks done or delete them
- Show a summary: total / open / done counts, overdue open tasks, the
  total open estimate, and open counts per quadrant
- Persist everything to JSON, with task ids that keep incrementing
  after a save/load round trip

## What was practised

- Keeping validation in a dataclass `__post_init__` so invalid tasks
  (empty title, rating outside 1–5, non-whole or non-positive
  estimates, malformed due dates) cannot be constructed at all
- A pure scoring function (`due_bonus`, `Task.score`) tested at every
  band boundary, plus a pure quadrant function tested at the 3-point
  threshold
- Deterministic ranking with an explicit tie-break, and deriving
  overdue / summary figures from stored facts instead of storing them
- JSON persistence with a round-trip test, and argparse subcommands
  with a CLI-level test through `main()`

## How to run it

```bash
python3 task_prioritiser.py --file tasks.json add "Reply to recruiter" --importance 4 --urgency 5 --due 2026-12-27 --estimate 10
python3 task_prioritiser.py --file tasks.json list
python3 task_prioritiser.py --file tasks.json quadrant do
python3 task_prioritiser.py --file tasks.json done 1
python3 task_prioritiser.py --file tasks.json summary
python3 -m pytest -q    # 29 tests
```

Verified locally on 28 December 2026: 29/29 pytest tests passing
(pytest run in a clean virtual environment, as the system pytest
install is currently broken), and the CLI was run for real against a
scratch file — add, ranked list with an overdue flag, quadrant filter,
done and summary all behaved, and an out-of-range rating was rejected
with a clear error and exit code 1.
