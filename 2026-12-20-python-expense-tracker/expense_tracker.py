"""A small command-line expense tracker.

Stores expenses in a JSON file so they survive between runs, and can
add, list and summarise spending by category.

Usage:
    python expense_tracker.py add 12.50 Food "Lunch"
    python expense_tracker.py list
    python expense_tracker.py summary
"""
from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from datetime import date
from pathlib import Path

DEFAULT_STORE = Path(__file__).with_name("expenses.json")


@dataclass
class Expense:
    amount: float
    category: str
    note: str
    day: str  # ISO date, e.g. 2026-12-20

    @staticmethod
    def create(amount: float, category: str, note: str = "") -> "Expense":
        if amount <= 0:
            raise ValueError("amount must be positive")
        if not category.strip():
            raise ValueError("category is required")
        return Expense(round(amount, 2), category.strip(), note.strip(),
                       date.today().isoformat())


class ExpenseStore:
    """JSON-backed storage for expenses."""

    def __init__(self, path: Path = DEFAULT_STORE) -> None:
        self.path = path

    def load(self) -> list[Expense]:
        if not self.path.exists():
            return []
        rows = json.loads(self.path.read_text(encoding="utf-8"))
        return [Expense(**row) for row in rows]

    def save(self, expenses: list[Expense]) -> None:
        data = [asdict(e) for e in expenses]
        self.path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def add(self, expense: Expense) -> None:
        expenses = self.load()
        expenses.append(expense)
        self.save(expenses)


def summarise(expenses: list[Expense]) -> dict[str, float]:
    totals: dict[str, float] = {}
    for e in expenses:
        totals[e.category] = round(totals.get(e.category, 0.0) + e.amount, 2)
    return totals


def format_money(value: float) -> str:
    return f"${value:,.2f}"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Track small daily expenses.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add", help="add an expense")
    p_add.add_argument("amount", type=float)
    p_add.add_argument("category")
    p_add.add_argument("note", nargs="?", default="")

    sub.add_parser("list", help="list all expenses")
    sub.add_parser("summary", help="totals by category")

    args = parser.parse_args(argv)
    store = ExpenseStore()

    if args.command == "add":
        expense = Expense.create(args.amount, args.category, args.note)
        store.add(expense)
        print(f"Added {format_money(expense.amount)} under {expense.category}")
    elif args.command == "list":
        for e in store.load():
            print(f"{e.day}  {format_money(e.amount):>10}  {e.category:<12} {e.note}")
    elif args.command == "summary":
        totals = summarise(store.load())
        for category, total in sorted(totals.items(), key=lambda kv: -kv[1]):
            print(f"{category:<12} {format_money(total):>10}")
        print(f"{'TOTAL':<12} {format_money(sum(totals.values())):>10}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
