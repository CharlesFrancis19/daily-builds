# Day 6 — Python: Flashcard Study CLI (spaced repetition)

**Stack note:** Friday is the Flutter slot in the rotation, but Flutter
and Dart are not installed on this machine, so today fell back to
Python as the rotation allows. The swap is noted here rather than
faked — no Flutter code was written or claimed.

A small command-line flashcard app with simple spaced-repetition
scheduling (a simplified SM-2 style schedule). Cards are stored in a
JSON file; each review grades recall and moves the due date.

**What it does**
- `add "<front>" "<back>" --deck <name>` — add a card (blank front/back
  and duplicate fronts, case-insensitive, are rejected)
- `list` — every card with deck, repetitions and due date
- `due` — cards due today or overdue, oldest first
- `grade "<front>" again|hard|good|easy` — record a review:
  - `again` resets repetitions, counts a lapse, back tomorrow, ease drops
  - `hard` grows the interval slowly (x1.2) and lowers ease slightly
  - `good` follows 1 day, then 6 days, then interval x ease
  - `easy` jumps further (4 days first time, then interval x ease x 1.3)
    and raises ease; ease never drops below 1.3
- `search <text>` — matches front or back text, case-insensitive
- `stats` — total, due, learned (2+ successful reps), lapses, deck names
- `remove "<front>"` — delete a card
- On first run the store is seeded with three sample cards (CS, SQL, C#)

**How it is built**
- `flashcards.py` — `Card` dataclass (validation, due check, the review
  scheduling itself), `Deck` collection (add / find / remove / due /
  search / stats, JSON save and load) and an argparse CLI, kept separate
  from the scheduling logic
- `tests/test_flashcards.py` — 17 pytest tests covering validation,
  every grade's scheduling, the ease floor, duplicate handling, due
  filtering, search, stats and the JSON storage round-trip

**Verified today**
- All 17 pytest tests pass.
- The CLI was run for real against a scratch store: `list` showed the
  three seeded cards, `grade "What is a primary key?" good` scheduled
  it for the next day, `add` added a LINQ card under the C# deck,
  `due` listed the remaining 3 due cards, `stats` reported 4 total /
  3 due / decks C#, CS, SQL, and `search LINQ` found the new card.

**Practised today:** dataclasses with guard clauses in `__post_init__`,
date arithmetic with `datetime.date`/`timedelta`, a small scheduling
algorithm with distinct branches per grade, JSON persistence with a
round-trip test, and argparse subcommands.

**Run it**
```bash
python3 flashcards.py --file cards.json list
python3 flashcards.py --file cards.json grade "What is a primary key?" good
python3 flashcards.py --file cards.json due
python3 -m pytest tests/
```
