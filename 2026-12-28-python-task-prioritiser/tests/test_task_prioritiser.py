import json
import sys
from datetime import date
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from task_prioritiser import Task, TaskList, due_bonus, load, main, quadrant, save

TODAY = date(2026, 12, 28)


def make(title="Task", importance=3, urgency=3, **kwargs):
    return Task(title=title, importance=importance, urgency=urgency, **kwargs)


def test_title_is_stripped_and_must_not_be_empty():
    assert make(title="  Write CV  ").title == "Write CV"
    with pytest.raises(ValueError):
        make(title="   ")


@pytest.mark.parametrize("value", [0, 6, -1])
def test_ratings_must_be_between_1_and_5(value):
    with pytest.raises(ValueError):
        make(importance=value)
    with pytest.raises(ValueError):
        make(urgency=value)


def test_ratings_must_be_whole_numbers():
    with pytest.raises(ValueError):
        make(importance=True)
    with pytest.raises(ValueError):
        make(urgency=2.5)


def test_estimate_must_be_positive_whole_minutes():
    with pytest.raises(ValueError):
        make(estimate_minutes=0)
    with pytest.raises(ValueError):
        make(estimate_minutes=-10)


def test_due_date_must_be_iso_format():
    with pytest.raises(ValueError):
        make(due="28/12/2026")
    assert make(due="2026-12-30").due == "2026-12-30"
    assert make(due=None).due is None


@pytest.mark.parametrize(
    "due,expected",
    [
        (None, 0),
        (date(2026, 12, 27), 10),  # overdue
        (date(2026, 12, 28), 8),  # today
        (date(2026, 12, 30), 5),  # within 2 days
        (date(2027, 1, 3), 2),  # within 7 days
        (date(2027, 1, 20), 0),  # further out
    ],
)
def test_due_bonus_bands(due, expected):
    assert due_bonus(due, TODAY) == expected


def test_score_combines_importance_urgency_and_due_bonus():
    # importance 4 * 2 + urgency 5 * 3 + due today 8 = 31
    task = make(importance=4, urgency=5, due="2026-12-28")
    assert task.score(TODAY) == 31
    # Same ratings with no due date score 8 less.
    assert make(importance=4, urgency=5).score(TODAY) == 23


@pytest.mark.parametrize(
    "importance,urgency,expected",
    [
        (5, 5, "do"),
        (3, 3, "do"),
        (5, 1, "schedule"),
        (1, 5, "delegate"),
        (2, 2, "drop"),
    ],
)
def test_quadrants(importance, urgency, expected):
    assert quadrant(importance, urgency) == expected


def test_ids_keep_incrementing_after_round_trip(tmp_path):
    task_list = TaskList()
    task_list.add(make(title="One"))
    task_list.add(make(title="Two"))
    path = tmp_path / "tasks.json"
    save(task_list, path)
    loaded = load(path)
    assert [t.id for t in loaded.tasks] == [1, 2]
    assert loaded.add(make(title="Three")).id == 3
    assert json.loads(path.read_text())["next_id"] == 3


def test_ranked_puts_highest_score_first_and_skips_done():
    task_list = TaskList()
    low = task_list.add(make(title="Low", importance=1, urgency=1))
    high = task_list.add(make(title="High", importance=5, urgency=5))
    task_list.add(make(title="Finished", importance=5, urgency=5))
    task_list.complete(3)
    assert [t.id for t in task_list.ranked(TODAY)] == [high.id, low.id]


def test_ranked_ties_break_by_earlier_due_date():
    task_list = TaskList()
    later = task_list.add(make(title="Later", due="2027-02-01"))
    sooner = task_list.add(make(title="Sooner", due="2027-01-15"))
    # Both get no due bonus, so the earlier due date wins the tie.
    assert task_list.ranked(TODAY)[0].id == sooner.id
    assert later.id != sooner.id


def test_complete_and_delete_and_missing_id():
    task_list = TaskList()
    task = task_list.add(make())
    assert task_list.complete(task.id).done is True
    assert task_list.delete(task.id).id == task.id
    with pytest.raises(KeyError):
        task_list.get(99)


def test_overdue_only_counts_open_tasks():
    task_list = TaskList()
    open_task = task_list.add(make(title="Late", due="2026-12-20"))
    done_task = task_list.add(make(title="Late but done", due="2026-12-20"))
    task_list.complete(done_task.id)
    assert open_task.is_overdue(TODAY) is True
    assert done_task.is_overdue(TODAY) is False
    assert task_list.summary(TODAY)["overdue"] == 1


def test_search_is_case_insensitive():
    task_list = TaskList()
    task_list.add(make(title="Fix CV formatting"))
    task_list.add(make(title="Book dentist"))
    assert [t.title for t in task_list.search("cv")] == ["Fix CV formatting"]
    assert len(task_list.search("  ")) == 2


def test_summary_counts_quadrants_and_open_estimate():
    task_list = TaskList()
    task_list.add(make(title="Do it", importance=5, urgency=5, estimate_minutes=20))
    task_list.add(make(title="Plan it", importance=5, urgency=1, estimate_minutes=40))
    done = task_list.add(make(title="Done", estimate_minutes=99))
    task_list.complete(done.id)
    info = task_list.summary(TODAY)
    assert info["total"] == 3 and info["open"] == 2 and info["done"] == 1
    assert info["open_estimate_minutes"] == 60
    assert info["by_quadrant"] == {"do": 1, "schedule": 1, "delegate": 0, "drop": 0}


def test_load_missing_file_is_empty_and_bad_json_raises(tmp_path):
    assert load(tmp_path / "missing.json").tasks == []
    bad = tmp_path / "bad.json"
    bad.write_text("{not json")
    with pytest.raises(ValueError):
        load(bad)


def test_cli_add_list_done_summary(tmp_path, capsys):
    path = str(tmp_path / "tasks.json")
    assert main(["--file", path, "add", "Ship report", "--importance", "5",
                 "--urgency", "4", "--due", "2026-12-28"], today=TODAY) == 0
    assert main(["--file", path, "list"], today=TODAY) == 0
    out = capsys.readouterr().out
    assert "Ship report" in out and "score 30" in out
    assert main(["--file", path, "done", "1"], today=TODAY) == 0
    assert main(["--file", path, "summary"], today=TODAY) == 0
    out = capsys.readouterr().out
    assert "Open: 0" in out


def test_cli_rejects_bad_rating_and_missing_id(tmp_path, capsys):
    path = str(tmp_path / "tasks.json")
    assert main(["--file", path, "add", "Nope", "--importance", "9",
                 "--urgency", "3"], today=TODAY) == 1
    assert main(["--file", path, "done", "42"], today=TODAY) == 1
    assert "Error:" in capsys.readouterr().err
