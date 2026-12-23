# Day 4 — C# / .NET: Stock Checker CLI

A small console app for keeping an eye on workshop stock, built with
C# on .NET 8. It tracks quantities against reorder levels so the items
that are about to run out are easy to spot.

**What it does**
- Lists stock items with quantity, reorder level, unit price and total value
- Flags items at or below their reorder level (`low` command, lowest first)
- `search <term>` — case-insensitive search by part of the name
- `add <name> <quantity> <reorderLevel> <unitPrice>` — add an item for the run
- `adjust <name> <delta>` — book stock in or out; refuses to go below zero
- `summary` — item count, total units, low-stock count and total stock value
- The app seeds five sample items each run; the inventory logic itself is
  a separate, testable class

**How it is built**
- `src/StockChecker/StockItem.cs` — an item with validation (no empty
  names, no negative quantity, reorder level or price)
- `src/StockChecker/Inventory.cs` — add / remove / find / adjust / search /
  low-stock / summary as a plain class, separate from the console UI
- `src/StockChecker/Program.cs` — the CLI commands over a seeded inventory
- `tests/StockChecker.Tests/InventoryTests.cs` — xUnit tests for the
  inventory logic (10 tests)

**Verified today — honestly:**
- The .NET 8 SDK was not on this machine, so it was installed first
  (8.0.428); the solution builds cleanly with `dotnet build`.
- The console app was run and checked: `list`, `low`, `search batt` and
  `summary` (5 items, 94 units, 2 low stock, $610.67 total value) all
  produce the expected output.
- `dotnet test` could **not** be completed on this machine: the VSTest
  test host never connects (its diagnostic log shows the local socket
  channel receiving corrupted, non-JSON data, which appears to be this
  environment's proxy interfering — the same proxy that breaks other
  local Git tooling here). The tests were not faked as passing.
- Instead, every assertion from the xUnit suite was run through a
  temporary console harness against the same `Inventory` code:
  **10 passed, 0 failed**. The xUnit suite is in the repo and should run
  normally with `dotnet test` on a regular machine.

**Practised today:** C# records-style modelling with a validated class,
LINQ queries (`Where`, `OrderBy`, `Sum`), exception-based guard clauses,
tuple return values for a summary, top-level statements for a CLI, and
splitting logic out of the console front end so it can be unit tested.

**Run it**
```bash
dotnet run --project src/StockChecker -- list
dotnet run --project src/StockChecker -- low
dotnet run --project src/StockChecker -- summary
dotnet run --project src/StockChecker -- search batt
dotnet test        # xUnit suite (see verification note above)
```
