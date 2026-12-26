import json

import pytest

from reading_tracker import Book, ReadingList, derive_status, load_list, progress_percent, save_list


def sample_list() -> ReadingList:
    rl = ReadingList()
    rl.add("Dune", "Frank Herbert", 412, 412)
    rl.add("The Hobbit", "J.R.R. Tolkien", 310, 155)
    rl.add("Clean Code", "Robert C. Martin", 464, 0)
    return rl


def test_derive_status_boundaries():
    assert derive_status(0, 100) == "not_started"
    assert derive_status(1, 100) == "in_progress"
    assert derive_status(99, 100) == "in_progress"
    assert derive_status(100, 100) == "finished"


def test_progress_percent():
    assert progress_percent(0, 200) == 0.0
    assert progress_percent(50, 200) == 25.0
    assert progress_percent(200, 200) == 100.0
    assert progress_percent(0, 0) == 0.0


def test_add_assigns_incrementing_ids():
    rl = sample_list()
    assert [b.book_id for b in rl.books] == [1, 2, 3]


def test_book_validation_rejects_empty_title():
    with pytest.raises(ValueError):
        Book(title="  ", author="Someone", total_pages=100)


def test_book_validation_rejects_empty_author():
    with pytest.raises(ValueError):
        Book(title="Title", author="", total_pages=100)


def test_book_validation_rejects_non_positive_pages():
    with pytest.raises(ValueError):
        Book(title="Title", author="Author", total_pages=0)


def test_book_validation_rejects_read_beyond_total():
    with pytest.raises(ValueError):
        Book(title="Title", author="Author", total_pages=100, pages_read=101)


def test_pages_left_and_percent():
    book = Book(title="Title", author="Author", total_pages=200, pages_read=50)
    assert book.pages_left == 150
    assert book.percent == 25.0
    assert book.status == "in_progress"


def test_update_progress_to_finished():
    rl = sample_list()
    book = rl.update_progress(2, 310)
    assert book.status == "finished"
    assert book.percent == 100.0


def test_update_progress_rejects_out_of_range():
    rl = sample_list()
    with pytest.raises(ValueError):
        rl.update_progress(1, 999)


def test_remove_book():
    rl = sample_list()
    removed = rl.remove(2)
    assert removed.title == "The Hobbit"
    assert len(rl.books) == 2
    with pytest.raises(KeyError):
        rl.get(2)


def test_search_matches_title_and_author_case_insensitively():
    rl = sample_list()
    assert [b.title for b in rl.search("dune")] == ["Dune"]
    assert [b.title for b in rl.search("TOLKIEN")] == ["The Hobbit"]
    assert len(rl.search("")) == 3
    assert rl.search("nonexistent") == []


def test_filter_by_status():
    rl = sample_list()
    assert [b.title for b in rl.filter_by_status("finished")] == ["Dune"]
    assert [b.title for b in rl.filter_by_status("in_progress")] == ["The Hobbit"]
    assert [b.title for b in rl.filter_by_status("not_started")] == ["Clean Code"]
    with pytest.raises(ValueError):
        rl.filter_by_status("done")


def test_sorted_by_progress_descending():
    rl = sample_list()
    assert [b.title for b in rl.sorted_by_progress()] == ["Dune", "The Hobbit", "Clean Code"]


def test_stats_for_sample_list():
    stats = sample_list().stats()
    assert stats["books"] == 3
    assert stats["finished"] == 1
    assert stats["in_progress"] == 1
    assert stats["not_started"] == 1
    assert stats["pages_read"] == 567
    assert stats["total_pages"] == 1186


def test_stats_for_empty_list():
    stats = ReadingList().stats()
    assert stats["books"] == 0
    assert stats["overall_percent"] == 0.0


def test_save_and_load_round_trip(tmp_path):
    path = tmp_path / "books.json"
    save_list(sample_list(), path)
    loaded = load_list(path)
    assert [b.title for b in loaded.books] == ["Dune", "The Hobbit", "Clean Code"]
    assert loaded.stats()["pages_read"] == 567
    # next id continues after the loaded books, it does not reuse an id
    assert loaded.add("New Book", "New Author", 100).book_id == 4
    assert json.loads(path.read_text(encoding="utf-8"))["next_id"] == 4


def test_load_missing_file_returns_empty_list(tmp_path):
    assert load_list(tmp_path / "missing.json").books == []
