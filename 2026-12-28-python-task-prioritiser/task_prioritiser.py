"""Task prioritiser CLI.

Stores tasks in a single JSON file and ranks open tasks by a simple,
explainable score: importance and urgency (1-5 each) plus a bonus that
grows as the due date approaches. Each task also maps to an Eisenhower
quadrant (do / schedule / delegate / drop) from its importance and
urgency, so the score and the quadrant can be checked against each other.
"""

from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict, dataclass, field
from datetime import date
from pathlib import Path


def _check_rating(name: str, value: int) -> None:
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{name} must be a whole number between 1 and 5")
    if not 1 <= value <= 5:
        raise ValueError(f"{name} must be between 1 and 5, got {value}")


def parse_due(text: str | None) -> date | None:
    """Parse an ISO date (YYYY-MM-DD), returning None for no due date."""
    if text is None or text == "":
        return None
    try:
        return date.fromisoformat(text)
    except ValueError:
        raise ValueError(f"due date must be YYYY-MM-DD, got {text!r}") from None


def due_bonus(due: date | None, today: date) -> int:
    """Points added for a due date: overdue and imminent work scores more."""
    if due is None:
        return 0
    days = (due - today).days
    if days < 0:
        return 10
    if days == 0:
        return 8
    if days <= 2:
        return 5
    if days <= 7:
        return 2
    return 0


def quadrant(importance: int, urgency: int) -> str:
    """Eisenhower quadrant: high means a rating of 3, 4 or 5."""
    important = importance >= 3
    urgent = urgency >= 3
    if important and urgent:
        return "do"
    if important:
        return "schedule"
    if urgent:
        return "delegate"
    return "drop"


@dataclass
class Task:
    title: str
    importance: int
    urgency: int
    due: str | None = None
    estimate_minutes: int = 30
    done: bool = False
    id: int = 0

    def __post_init__(self) -> None:
        if not self.title or not self.title.strip():
            raise ValueError("title must not be empty")
        self.title = self.title.strip()
        _check_rating("importance", self.importance)
        _check_rating("urgency", self.urgency)
        # Validate (and normalise) the due date by round-tripping it.
        parsed = parse_due(self.due)
        self.due = parsed.isoformat() if parsed else None
        if isinstance(self.estimate_minutes, bool) or not isinstance(
            self.estimate_minutes, int
        ):
            raise ValueError("estimate_minutes must be a whole number of minutes")
        if self.estimate_minutes <= 0:
            raise ValueError("estimate_minutes must be greater than 0")

    def due_date(self) -> date | None:
        return parse_due(self.due)

    def is_overdue(self, today: date) -> bool:
        due = self.due_date()
        return not self.done and due is not None and due < today

    def score(self, today: date) -> int:
        """Importance counts once, urgency counts heavier, due date adds a bonus."""
        return (
            self.importance * 2
            + self.urgency * 3
            + due_bonus(self.due_date(), today)
        )

    def quadrant(self) -> str:
        return quadrant(self.importance, self.urgency)


@dataclass
class TaskList:
    tasks: list[Task] = field(default_factory=list)
    _next_id: int = 1

    def add(self, task: Task) -> Task:
        task.id = self._next_id
        self._next_id += 1
        self.tasks.append(task)
        return task

    def get(self, task_id: int) -> Task:
        for task in self.tasks:
            if task.id == task_id:
                return task
        raise KeyError(f"no task with id {task_id}")

    def complete(self, task_id: int) -> Task:
        task = self.get(task_id)
        task.done = True
        return task

    def delete(self, task_id: int) -> Task:
        task = self.get(task_id)
        self.tasks.remove(task)
        return task

    def open_tasks(self) -> list[Task]:
        return [t for t in self.tasks if not t.done]

    def ranked(self, today: date) -> list[Task]:
        """Open tasks, highest score first; ties broken by due date, then id."""
        return sorted(
            self.open_tasks(),
            key=lambda t: (-t.score(today), t.due or "9999-12-31", t.id),
        )

    def search(self, query: str) -> list[Task]:
        needle = query.strip().lower()
        if not needle:
            return list(self.tasks)
        return [t for t in self.tasks if needle in t.title.lower()]

    def by_quadrant(self, name: str) -> list[Task]:
        return [t for t in self.open_tasks() if t.quadrant() == name]

    def summary(self, today: date) -> dict:
        open_tasks = self.open_tasks()
        return {
            "total": len(self.tasks),
            "open": len(open_tasks),
            "done": len(self.tasks) - len(open_tasks),
            "overdue": sum(1 for t in open_tasks if t.is_overdue(today)),
            "open_estimate_minutes": sum(t.estimate_minutes for t in open_tasks),
            "by_quadrant": {
                name: len(self.by_quadrant(name))
                for name in ("do", "schedule", "delegate", "drop")
            },
        }

    def to_dict(self) -> dict:
        return {
            "next_id": self._next_id,
            "tasks": [asdict(t) for t in self.tasks],
        }

    @classmethod
    def from_dict(cls, data: dict) -> "TaskList":
        tasks = [Task(**item) for item in data.get("tasks", [])]
        next_id = data.get("next_id")
        if not isinstance(next_id, int) or next_id <= 0:
            next_id = (max((t.id for t in tasks), default=0) + 1)
        return cls(tasks=tasks, _next_id=next_id)


def load(path: Path) -> TaskList:
    if not path.exists():
        return TaskList()
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError(f"{path} is not valid JSON: {exc}") from exc
    return TaskList.from_dict(data)


def save(task_list: TaskList, path: Path) -> None:
    path.write_text(
        json.dumps(task_list.to_dict(), indent=2) + "\n", encoding="utf-8"
    )


def format_task(task: Task, today: date) -> str:
    mark = "x" if task.done else " "
    due = task.due or "no due date"
    overdue = " OVERDUE" if task.is_overdue(today) else ""
    return (
        f"[{mark}] #{task.id} {task.title} "
        f"(score {task.score(today)}, {task.quadrant()}, due {due}, "
        f"~{task.estimate_minutes} min){overdue}"
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Prioritise a small task list.")
    parser.add_argument("--file", default="tasks.json", help="JSON data file")
    sub = parser.add_subparsers(dest="command", required=True)

    add = sub.add_parser("add", help="add a task")
    add.add_argument("title")
    add.add_argument("--importance", type=int, required=True)
    add.add_argument("--urgency", type=int, required=True)
    add.add_argument("--due", default=None, help="YYYY-MM-DD")
    add.add_argument("--estimate", type=int, default=30, help="minutes")

    sub.add_parser("list", help="list open tasks, highest score first")
    sub.add_parser("all", help="list every task, including completed ones")

    done = sub.add_parser("done", help="mark a task complete")
    done.add_argument("id", type=int)

    delete = sub.add_parser("delete", help="delete a task")
    delete.add_argument("id", type=int)

    search = sub.add_parser("search", help="search titles (case-insensitive)")
    search.add_argument("query")

    by_q = sub.add_parser("quadrant", help="list open tasks in one quadrant")
    by_q.add_argument("name", choices=["do", "schedule", "delegate", "drop"])

    sub.add_parser("summary", help="counts, overdue tasks and open estimate")
    return parser


def main(argv: list[str] | None = None, today: date | None = None) -> int:
    today = today or date.today()
    args = build_parser().parse_args(argv)
    path = Path(args.file)
    try:
        task_list = load(path)
        if args.command == "add":
            task = task_list.add(
                Task(
                    title=args.title,
                    importance=args.importance,
                    urgency=args.urgency,
                    due=args.due,
                    estimate_minutes=args.estimate,
                )
            )
            save(task_list, path)
            print(f"Added: {format_task(task, today)}")
        elif args.command == "list":
            ranked = task_list.ranked(today)
            if not ranked:
                print("No open tasks.")
            for task in ranked:
                print(format_task(task, today))
        elif args.command == "all":
            if not task_list.tasks:
                print("No tasks.")
            for task in sorted(task_list.tasks, key=lambda t: t.id):
                print(format_task(task, today))
        elif args.command == "done":
            task = task_list.complete(args.id)
            save(task_list, path)
            print(f"Completed: {format_task(task, today)}")
        elif args.command == "delete":
            task = task_list.delete(args.id)
            save(task_list, path)
            print(f"Deleted: #{task.id} {task.title}")
        elif args.command == "search":
            matches = task_list.search(args.query)
            if not matches:
                print("No matching tasks.")
            for task in matches:
                print(format_task(task, today))
        elif args.command == "quadrant":
            matches = task_list.by_quadrant(args.name)
            if not matches:
                print(f"No open tasks in quadrant {args.name!r}.")
            for task in matches:
                print(format_task(task, today))
        elif args.command == "summary":
            info = task_list.summary(today)
            print(f"Total: {info['total']}  Open: {info['open']}  Done: {info['done']}")
            print(f"Overdue open tasks: {info['overdue']}")
            print(f"Open estimate: {info['open_estimate_minutes']} min")
            counts = info["by_quadrant"]
            print(
                "Open by quadrant: "
                + ", ".join(f"{name} {counts[name]}" for name in counts)
            )
    except (ValueError, KeyError) as exc:
        message = exc.args[0] if exc.args else str(exc)
        print(f"Error: {message}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
