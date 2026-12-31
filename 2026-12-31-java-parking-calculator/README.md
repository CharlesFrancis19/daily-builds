# Day 12 — Java: Parking Fee Calculator

A small Java 17 console app that works out what a parking stay costs:
a free grace period, per-started-hour billing, different weekday and
weekend rates, a daily cap, and a flat lost-ticket fee.

**What it does**
- First 15 minutes are free (grace period); a 15-minute stay costs $0.00
- After that, time bills per started hour — 16 minutes bills 1 hour,
  76 minutes bills 2 hours
- Rates: $3.50/hour on weekdays, $2.50/hour at weekends
- Daily cap per started 24-hour block: $25.00 weekdays, $18.00 weekends,
  so an 8-hour weekday stay (8 × $3.50 = $28.00) is cut back to $25.00,
  and a 25-hour weekday stay caps at two days ($50.00)
- Lost ticket is a flat $40.00
- All money is handled in cents (`long`), never floating point, so fees
  do not pick up rounding errors
- CLI commands: `fee <minutes> <weekday|weekend>`, `hours <minutes>`,
  `lost`, `rates`, and `demo` (the default with no arguments)

**How it is built**
- `src/main/java/nz/charles/parking/DayType.java` — weekday/weekend enum
  with a forgiving parser (accepts `fri`, `Saturday`, and similar)
- `src/main/java/nz/charles/parking/ParkingCalculator.java` — the pure
  fee logic: billable minutes, billed hours, billed 24-hour blocks,
  capped fee, cap detection, and cent formatting, separate from the CLI
- `src/main/java/nz/charles/parking/Main.java` — the CLI commands over
  the calculator, with a seeded demo of worked examples
- `src/test/java/nz/charles/parking/ParkingCalculatorTest.java` — a
  plain-Java test harness (30 checks, no external test dependency)

**Verified today**
- Compiled and run with the Temurin OpenJDK 17.0.21 already on this
  machine (`~/workspace/toolchains/`); `java` is not on the default
  PATH, so the JDK bin folder was added for the build.
- All sources compile cleanly with `javac -encoding UTF-8`.
- The test harness ran for real: **30 passed, 0 failed**.
- The console app was run and checked: `demo` (10 min $0.00 both rates;
  130 min $7.00 weekday / $5.00 weekend; 480 min capped at $25.00 /
  $18.00; 1500 min capped at $50.00 / $36.00), `fee 480 weekday`
  ($25.00, daily cap applied), `fee 130 weekend` ($5.00), `lost`
  ($40.00) and `rates` all produce the expected output.

**Practised today:** integer ceiling arithmetic for started hours and
started days, money-in-cents design, guard clauses and validation,
enum parsing with switch expressions, and keeping calculation logic
pure and separate from console I/O so it can be tested directly.

**Run it** (needs a JDK 17+ on PATH)
```bash
./run.sh demo
./run.sh fee 480 weekday
./run.sh fee 130 weekend
./run.sh lost
./run.sh rates
./test.sh        # 30-check test harness
```
