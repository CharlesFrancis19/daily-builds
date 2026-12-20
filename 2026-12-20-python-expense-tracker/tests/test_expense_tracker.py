import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from expense_tracker import Expense, ExpenseStore, summarise


def test_create_rejects_non_positive_amount():
    for bad in (0, -5):
        try:
            Expense.create(bad, "Food")
        except ValueError:
            pass
        else:
            raise AssertionError("expected ValueError")


def test_create_strips_note_and_category():
    e = Expense.create(10.0, " Food ", " snack ")
    assert e.note == "snack"
    assert e.category == "Food"


def test_store_round_trip(tmp_path):
    store = ExpenseStore(tmp_path / "expenses.json")
    assert store.load() == []
    store.add(Expense.create(4.50, "Coffee"))
    store.add(Expense.create(20.00, "Food"))
    loaded = store.load()
    assert len(loaded) == 2
    assert loaded[0].category == "Coffee"


def test_summarise_totals_by_category():
    expenses = [
        Expense(10.0, "Food", "", "2026-12-20"),
        Expense(5.0, "Food", "", "2026-12-20"),
        Expense(3.5, "Coffee", "", "2026-12-20"),
    ]
    assert summarise(expenses) == {"Food": 15.0, "Coffee": 3.5}
