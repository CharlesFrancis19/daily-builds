# Day 7 — Reading Tracker (Python, Angular fallback)

A small reading tracker CLI: add books with their page counts, record
how far you have read, and see at a glance what is not started, in
progress or finished, plus overall reading stats. Data is stored in a
single JSON file.

Note on the stack: Saturday is the Angular slot in the rotation. The
Angular CLI scaffold for today failed an execution-risk check in this
environment, so none of its generated code was used, built or committed.
Per the fallback rule this day was built in Python instead, with all
code written by hand for this project. The Angular slot will be retried
on its next rotation day.

## What it does

- Add a book with title, author, total pages and optional pages read
- Update progress; status is derived from progress — `not_started` at
  0 pages, `in_progress` in between, `finished` at the last page
- List all books with progress percent and pages, search by title or
  author (case-insensitive), and filter by status
- Show stats: book counts by status, total pages read and overall
  percent across the whole list
- Sort by progress and persist everything to JSON, with book ids that
  keep incrementing after a save/load round trip

## What was practised

- Keeping validation in a dataclass `__post_init__` so invalid books
  cannot be constructed at all
- Deriving status and percent from stored facts instead of storing
  them, so they can never disagree with the page counts
- Pure helper functions (`derive_status`, `progress_percent`) tested
  at their boundaries, plus a small collection class for the list rules
- JSON persistence with a round-trip test, and argparse subcommands

## How to run it

```bash
python3 reading_tracker.py --file books.json add "Dune" "Frank Herbert" 412 --read 100
python3 reading_tracker.py --file books.json list
python3 reading_tracker.py --file books.json update 1 412
python3 reading_tracker.py --file books.json stats
python3 -m pytest -q    # 18 tests
```

Verified locally on 26 December 2026: 18/18 pytest tests passing
(pytest run in a clean virtual environment, as the system pytest
install is currently broken), and the CLI was run for real against a
scratch file — add, update to finished, list, stats and filter all
produced the expected output.
