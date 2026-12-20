# Day 1 — Python: Expense Tracker CLI

A small command-line expense tracker with JSON storage.

**What it does**
- `add 12.50 Food "Lunch"` — record an expense (amount is validated)
- `list` — show every expense with date, amount, category and note
- `summary` — totals per category plus a grand total

**Practised today:** dataclasses, type hints, argparse subcommands,
JSON persistence, and pytest unit tests (validation, storage round-trip,
category totals).

**Run it**
```bash
python expense_tracker.py add 4.50 Coffee "Flat white"
python expense_tracker.py summary
python -m pytest tests/
```
