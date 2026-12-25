import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest

from flashcards import Card, Deck, seed

TODAY = date(2026, 12, 25)


def make_card(**kwargs):
    base = {"front": "Q?", "back": "A."}
    base.update(kwargs)
    return Card(**base)


def test_blank_front_rejected():
    with pytest.raises(ValueError):
        make_card(front="  ")


def test_blank_back_rejected():
    with pytest.raises(ValueError):
        make_card(back="")


def test_new_card_is_due_immediately():
    assert make_card().is_due(TODAY) is True


def test_good_first_review_schedules_one_day():
    card = make_card()
    card.review("good", TODAY)
    assert card.interval_days == 1
    assert card.due == (TODAY + timedelta(days=1)).isoformat()
    assert card.is_due(TODAY) is False


def test_good_progression_one_six_then_grows():
    card = make_card()
    card.review("good", TODAY)
    card.review("good", TODAY)
    assert card.interval_days == 6
    card.review("good", TODAY)
    assert card.interval_days == round(6 * 2.5)


def test_again_resets_and_counts_lapse():
    card = make_card()
    card.review("good", TODAY)
    card.review("good", TODAY)
    card.review("again", TODAY)
    assert card.repetitions == 0
    assert card.lapses == 1
    assert card.interval_days == 1
    assert card.ease < 2.5


def test_hard_keeps_card_close_and_lowers_ease():
    card = make_card()
    card.review("good", TODAY)
    card.review("good", TODAY)  # interval 6
    card.review("hard", TODAY)
    assert card.interval_days == round(6 * 1.2)
    assert card.ease == pytest.approx(2.35)


def test_easy_first_review_schedules_four_days_and_raises_ease():
    card = make_card()
    card.review("easy", TODAY)
    assert card.interval_days == 4
    assert card.ease == pytest.approx(2.65)


def test_ease_never_drops_below_floor():
    card = make_card()
    for _ in range(20):
        card.review("again", TODAY)
    assert card.ease >= 1.3


def test_invalid_grade_rejected():
    with pytest.raises(ValueError):
        make_card().review("perfect", TODAY)


def test_deck_add_rejects_duplicate_front_case_insensitive():
    deck = Deck()
    deck.add(make_card())
    with pytest.raises(ValueError):
        deck.add(make_card(front="q?"))


def test_deck_find_and_remove():
    deck = Deck()
    deck.add(make_card())
    assert deck.find("Q?") is not None
    assert deck.remove("q?") is True
    assert deck.remove("q?") is False


def test_due_cards_excludes_future_cards():
    deck = Deck()
    future = make_card(front="Future?")
    future.review("good", TODAY)
    deck.add(future)
    deck.add(make_card(front="New?"))
    due = deck.due_cards(TODAY)
    assert [c.front for c in due] == ["New?"]


def test_search_matches_front_and_back():
    deck = Deck()
    deck.add(make_card(front="HTTP?", back="protocol"))
    deck.add(make_card(front="Other?", back="nothing"))
    assert len(deck.search("http")) == 1
    assert len(deck.search("PROTOCOL")) == 1
    assert deck.search("missing") == []


def test_stats_counts():
    deck = seed(Deck())
    stats = deck.stats(TODAY)
    assert stats["total"] == 3
    assert stats["due"] == 3
    assert stats["learned"] == 0
    assert stats["decks"] == ["C#", "CS", "SQL"]


def test_storage_round_trip(tmp_path):
    deck = seed(Deck())
    deck.cards[0].review("good", TODAY)
    path = tmp_path / "cards.json"
    deck.save(path)
    loaded = Deck.load(path)
    assert len(loaded.cards) == 3
    assert loaded.cards[0].interval_days == 1
    assert loaded.cards[0].front == deck.cards[0].front


def test_load_missing_file_gives_empty_deck(tmp_path):
    assert Deck.load(tmp_path / "nope.json").cards == []
