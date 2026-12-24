# Day 5 — Java: Habit Streak Tracker

A small Java 17 console app for tracking daily habits against a weekly
target. It records check-ins by date, works out current streaks, and
tells you which habits are on target for the week.

**What it does**
- Tracks habits with a name and a target of 1–7 days per week
- `checkIn` records a day once — checking in twice on the same day does not double-count
- Streaks: consecutive completed days ending on a given date, stopping at the first gap
- Weekly view: completions in the 7 days ending on a date, and whether the target was met
- Tracker summary: total check-ins across all habits and how many are on target
- The CLI seeds three habits (Morning walk, Code practice, Read 20 minutes)
  with recent check-ins so `list`, `summary`, `streak <name>` and `ontarget`
  produce real output straight away

**How it is built**
- `src/main/java/nz/charles/habits/Habit.java` — one habit: validation
  (no blank names, target 1–7), check-ins held in a `Set<LocalDate>`,
  streak and weekly-count logic
- `src/main/java/nz/charles/habits/HabitTracker.java` — add / find /
  remove / check-in across habits, case-insensitive names, sorted listing
  and summary counts, separate from the console UI
- `src/main/java/nz/charles/habits/Main.java` — the CLI commands over a
  seeded tracker
- `src/test/java/nz/charles/habits/HabitTrackerTest.java` — a plain-Java
  test harness (21 checks, no external test dependency to download)

**Verified today**
- Java was not on this machine, so Temurin OpenJDK 17.0.21 was installed
  first and used for everything below.
- All sources compile cleanly with `javac -encoding UTF-8`.
- The test harness ran for real: **21 passed, 0 failed**.
- The console app was run and checked: `list` (Code practice — 5
  check-ins, streak 5; Morning walk — streak 3), `summary` (3 habits,
  10 total check-ins, 0 on target this week — none of the seeded habits
  has reached its weekly target yet, which is the correct count),
  `streak "Code practice"` (5 days) and `ontarget` (no output, matching
  the summary) all produce the expected output.
- One fix during the build: an em dash in a format string failed to
  compile under this machine's US-ASCII default encoding; it was replaced
  with a plain hyphen and the build scripts pass `-encoding UTF-8`.

**Practised today:** Java records-free class design with guard clauses,
`java.time.LocalDate` date arithmetic, `Set` semantics for de-duplicating
check-ins, `Optional` for lookups, streams for filtering/counting/sorting,
and switch expressions for CLI dispatch.

**Run it** (needs a JDK 17+ on PATH)
```bash
./run.sh list
./run.sh summary
./run.sh streak "Code practice"
./run.sh ontarget
./test.sh        # 21-check test harness
```
