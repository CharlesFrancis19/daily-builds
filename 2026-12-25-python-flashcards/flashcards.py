"""Flashcard study CLI with simple spaced-repetition scheduling.

Cards live in a JSON file. Each review grades recall (again / hard /
good / easy) and moves the card's due date using a simplified SM-2
style schedule: intervals grow with successful recall and reset when
a card is forgotten.
"""
from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass, field
from datetime import date, timedelta
from pathlib import Path

GRADES = ("again", "hard", "good", "easy")
MIN_EASE = 1.3


@dataclass
class Card:
    front: str
    back: str
    deck: str = "General"
    interval_days: int = 0
    ease: float = 2.5
    repetitions: int = 0
    lapses: int = 0
    due: str = ""  # ISO date; empty means due immediately (new card)

    def __post_init__(self) -> None:
        if not self.front.strip():
            raise ValueError("front must not be blank")
        if not self.back.strip():
            raise ValueError("back must not be blank")
        if not self.deck.strip():
            raise ValueError("deck must not be blank")
        if self.ease < MIN_EASE:
            raise ValueError(f"ease must be at least {MIN_EASE}")

    def is_due(self, today: date) -> bool:
        if not self.due:
            return True
        return date.fromisoformat(self.due) <= today

    def review(self, grade: str, today: date) -> None:
        """Apply a recall grade and schedule the next review."""
        if grade not in GRADES:
            raise ValueError(f"grade must be one of {GRADES}")
        if grade == "again":
            self.repetitions = 0
            self.lapses += 1
            self.interval_days = 1
            self.ease = max(MIN_EASE, round(self.ease - 0.2, 2))
        elif grade == "hard":
            self.repetitions += 1
            self.interval_days = max(1, round(self.interval_days * 1.2)) if self.interval_days else 1
            self.ease = max(MIN_EASE, round(self.ease - 0.15, 2))
        elif grade == "good":
            self.repetitions += 1
            if self.repetitions == 1:
                self.interval_days = 1
            elif self.repetitions == 2:
                self.interval_days = 6
            else:
                self.interval_days = round(self.interval_days * self.ease)
        else:  # easy
            self.repetitions += 1
            if self.repetitions == 1:
                self.interval_days = 4
            else:
                base = self.interval_days if self.interval_days else 6
                self.interval_days = round(base * self.ease * 1.3)
            self.ease = round(self.ease + 0.15, 2)
        self.due = (today + timedelta(days=self.interval_days)).isoformat()


@dataclass
class Deck:
    cards: list[Card] = field(default_factory=list)

    def add(self, card: Card) -> Card:
        if self.find(card.front) is not None:
            raise ValueError(f"a card with front {card.front!r} already exists")
        self.cards.append(card)
        return card

    def find(self, front: str) -> Card | None:
        for card in self.cards:
            if card.front.lower() == front.lower():
                return card
        return None

    def remove(self, front: str) -> bool:
        card = self.find(front)
        if card is None:
            return False
        self.cards.remove(card)
        return True

    def due_cards(self, today: date) -> list[Card]:
        return sorted(
            (c for c in self.cards if c.is_due(today)),
            key=lambda c: (c.due or "", c.front.lower()),
        )

    def search(self, query: str) -> list[Card]:
        q = query.lower()
        return [c for c in self.cards if q in c.front.lower() or q in c.back.lower()]

    def stats(self, today: date) -> dict:
        total = len(self.cards)
        due = len(self.due_cards(today))
        learned = sum(1 for c in self.cards if c.repetitions >= 2)
        lapses = sum(c.lapses for c in self.cards)
        decks = sorted({c.deck for c in self.cards})
        return {"total": total, "due": due, "learned": learned,
                "lapses": lapses, "decks": decks}

    def save(self, path: Path) -> None:
        path.write_text(json.dumps([asdict(c) for c in self.cards], indent=2), encoding="utf-8")

    @classmethod
    def load(cls, path: Path) -> "Deck":
        if not path.exists():
            return cls()
        raw = json.loads(path.read_text(encoding="utf-8"))
        return cls(cards=[Card(**item) for item in raw])


def seed(deck: Deck) -> Deck:
    samples = [
        ("What does HTTP stand for?", "HyperText Transfer Protocol", "CS"),
        ("What is a primary key?", "A column that uniquely identifies each row in a table", "SQL"),
        ("C# keyword for a fixed value?", "const", "C#"),
    ]
    for front, back, deck_name in samples:
        if deck.find(front) is None:
            deck.add(Card(front=front, back=back, deck=deck_name))
    return deck


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Flashcard study CLI")
    parser.add_argument("--file", default="cards.json", help="JSON storage file")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add")
    p_add.add_argument("front")
    p_add.add_argument("back")
    p_add.add_argument("--deck", default="General")

    sub.add_parser("list")
    sub.add_parser("due")
    sub.add_parser("stats")

    p_grade = sub.add_parser("grade")
    p_grade.add_argument("front")
    p_grade.add_argument("grade", choices=GRADES)

    p_search = sub.add_parser("search")
    p_search.add_argument("query")

    p_remove = sub.add_parser("remove")
    p_remove.add_argument("front")

    args = parser.parse_args(argv)
    path = Path(args.file)
    deck = Deck.load(path)
    if not path.exists():
        seed(deck)
    today = date.today()

    if args.command == "add":
        card = deck.add(Card(front=args.front, back=args.back, deck=args.deck))
        deck.save(path)
        print(f"Added: {card.front} [{card.deck}]")
    elif args.command == "list":
        for c in sorted(deck.cards, key=lambda c: c.front.lower()):
            due = c.due or "new"
            print(f"{c.front} [{c.deck}] - reps {c.repetitions}, due {due}")
        if not deck.cards:
            print("No cards yet.")
    elif args.command == "due":
        due = deck.due_cards(today)
        for c in due:
            print(f"{c.front} [{c.deck}]")
        print(f"{len(due)} card(s) due")
    elif args.command == "grade":
        card = deck.find(args.front)
        if card is None:
            print(f"No card found: {args.front}")
            return 1
        card.review(args.grade, today)
        deck.save(path)
        print(f"{card.front}: next review in {card.interval_days} day(s), due {card.due}")
    elif args.command == "search":
        for c in deck.search(args.query):
            print(f"{c.front} -> {c.back}")
    elif args.command == "remove":
        if deck.remove(args.front):
            deck.save(path)
            print(f"Removed: {args.front}")
        else:
            print(f"No card found: {args.front}")
            return 1
    elif args.command == "stats":
        s = deck.stats(today)
        print(f"Total: {s['total']}  Due: {s['due']}  Learned (2+ reps): {s['learned']}  Lapses: {s['lapses']}")
        print(f"Decks: {', '.join(s['decks']) if s['decks'] else 'none'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
