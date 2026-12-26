"""Reading tracker CLI — track books, page progress and reading stats.

Storage is a single JSON file. All rules (validation, status, progress,
filtering and stats) live in small pure helpers / the ReadingList class
so they can be tested without touching the filesystem or the CLI.
"""
from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict, dataclass, field
from pathlib import Path


def derive_status(pages_read: int, total_pages: int) -> str:
    if pages_read <= 0:
        return "not_started"
    if pages_read >= total_pages:
        return "finished"
    return "in_progress"


def progress_percent(pages_read: int, total_pages: int) -> float:
    if total_pages <= 0:
        return 0.0
    return round(min(pages_read, total_pages) / total_pages * 100, 1)


@dataclass
class Book:
    title: str
    author: str
    total_pages: int
    pages_read: int = 0
    book_id: int = 0

    def __post_init__(self) -> None:
        self.title = self.title.strip()
        self.author = self.author.strip()
        if not self.title:
            raise ValueError("title must not be empty")
        if not self.author:
            raise ValueError("author must not be empty")
        if self.total_pages <= 0:
            raise ValueError("total_pages must be positive")
        if not 0 <= self.pages_read <= self.total_pages:
            raise ValueError("pages_read must be between 0 and total_pages")

    @property
    def status(self) -> str:
        return derive_status(self.pages_read, self.total_pages)

    @property
    def percent(self) -> float:
        return progress_percent(self.pages_read, self.total_pages)

    @property
    def pages_left(self) -> int:
        return self.total_pages - self.pages_read


@dataclass
class ReadingList:
    books: list[Book] = field(default_factory=list)
    _next_id: int = 1

    def add(self, title: str, author: str, total_pages: int, pages_read: int = 0) -> Book:
        book = Book(title=title, author=author, total_pages=total_pages,
                    pages_read=pages_read, book_id=self._next_id)
        self._next_id += 1
        self.books.append(book)
        return book

    def get(self, book_id: int) -> Book:
        for book in self.books:
            if book.book_id == book_id:
                return book
        raise KeyError(f"no book with id {book_id}")

    def remove(self, book_id: int) -> Book:
        book = self.get(book_id)
        self.books.remove(book)
        return book

    def update_progress(self, book_id: int, pages_read: int) -> Book:
        book = self.get(book_id)
        if not 0 <= pages_read <= book.total_pages:
            raise ValueError("pages_read must be between 0 and total_pages")
        book.pages_read = pages_read
        return book

    def search(self, query: str) -> list[Book]:
        q = query.strip().lower()
        if not q:
            return list(self.books)
        return [b for b in self.books if q in b.title.lower() or q in b.author.lower()]

    def filter_by_status(self, status: str) -> list[Book]:
        if status not in ("not_started", "in_progress", "finished"):
            raise ValueError(f"unknown status: {status}")
        return [b for b in self.books if b.status == status]

    def sorted_by_progress(self) -> list[Book]:
        return sorted(self.books, key=lambda b: b.percent, reverse=True)

    def stats(self) -> dict:
        total_pages = sum(b.total_pages for b in self.books)
        pages_read = sum(b.pages_read for b in self.books)
        return {
            "books": len(self.books),
            "finished": len(self.filter_by_status("finished")),
            "in_progress": len(self.filter_by_status("in_progress")),
            "not_started": len(self.filter_by_status("not_started")),
            "pages_read": pages_read,
            "total_pages": total_pages,
            "overall_percent": progress_percent(pages_read, total_pages) if self.books else 0.0,
        }

    def to_dict(self) -> dict:
        return {"next_id": self._next_id, "books": [asdict(b) for b in self.books]}

    @classmethod
    def from_dict(cls, data: dict) -> "ReadingList":
        books = [Book(**item) for item in data.get("books", [])]
        next_id = data.get("next_id") or (max((b.book_id for b in books), default=0) + 1)
        return cls(books=books, _next_id=next_id)


def load_list(path: Path) -> ReadingList:
    if not path.exists():
        return ReadingList()
    return ReadingList.from_dict(json.loads(path.read_text(encoding="utf-8")))


def save_list(reading_list: ReadingList, path: Path) -> None:
    path.write_text(json.dumps(reading_list.to_dict(), indent=2), encoding="utf-8")


def format_book(book: Book) -> str:
    return (f"#{book.book_id} {book.title} — {book.author} | "
            f"{book.pages_read}/{book.total_pages} pages ({book.percent}%) [{book.status}]")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Reading tracker")
    parser.add_argument("--file", default="books.json", help="JSON storage file")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add")
    p_add.add_argument("title"); p_add.add_argument("author")
    p_add.add_argument("total_pages", type=int); p_add.add_argument("--read", type=int, default=0)

    sub.add_parser("list")
    p_up = sub.add_parser("update"); p_up.add_argument("book_id", type=int); p_up.add_argument("pages_read", type=int)
    p_rm = sub.add_parser("remove"); p_rm.add_argument("book_id", type=int)
    p_search = sub.add_parser("search"); p_search.add_argument("query")
    p_filter = sub.add_parser("filter"); p_filter.add_argument("status")
    sub.add_parser("stats")

    args = parser.parse_args(argv)
    path = Path(args.file)
    reading_list = load_list(path)
    try:
        if args.command == "add":
            book = reading_list.add(args.title, args.author, args.total_pages, args.read)
            save_list(reading_list, path); print(f"Added: {format_book(book)}")
        elif args.command == "list":
            for book in reading_list.books:
                print(format_book(book))
            if not reading_list.books:
                print("No books yet.")
        elif args.command == "update":
            book = reading_list.update_progress(args.book_id, args.pages_read)
            save_list(reading_list, path); print(f"Updated: {format_book(book)}")
        elif args.command == "remove":
            book = reading_list.remove(args.book_id)
            save_list(reading_list, path); print(f"Removed: {book.title}")
        elif args.command == "search":
            for book in reading_list.search(args.query):
                print(format_book(book))
        elif args.command == "filter":
            for book in reading_list.filter_by_status(args.status):
                print(format_book(book))
        elif args.command == "stats":
            for key, value in reading_list.stats().items():
                print(f"{key}: {value}")
    except (ValueError, KeyError) as exc:
        print(f"Error: {exc}", file=sys.stderr); return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
