# Day 11 — C# / .NET: Invoice Calculator CLI

A small console app for working out an invoice properly: line items, a
percentage discount, NZ GST at 15%, and whether the invoice is overdue.
Built with C# on .NET 8.

**What it does**
- `show` — prints the seeded invoice: line items, subtotal, GST and total due
- `discount <percent>` — applies a whole-invoice discount, then shows the
  invoice with GST worked out on the discounted amount
- `add <description> <quantity> <unitPrice>` — adds a line for the run, then shows it
- `status [yyyy-MM-dd]` — says whether the invoice is overdue on that date
  (defaults to today) and by how many days
- `gst-content` — recovers the GST portion of the GST-inclusive total
  (total × 3/23 at 15%)
- Money is rounded to cents with `MidpointRounding.AwayFromZero`, the usual
  invoice convention

**How it is built**
- `src/InvoiceCalculator/InvoiceItem.cs` — a validated line item (no empty
  description, positive quantity, no negative price) with its line total
- `src/InvoiceCalculator/Invoice.cs` — the invoice itself: items, discount,
  subtotal, GST, total, overdue checks and GST-content, all as a plain
  class separate from the console UI
- `src/InvoiceCalculator/Program.cs` — the CLI commands over a seeded
  invoice for "Willow Creek Farm"
- `tests/InvoiceCalculator.Tests/InvoiceTests.cs` — xUnit tests for the
  invoice logic (13 tests, 32 assertions)

**Verified today — honestly:**
- Built with the .NET 8 SDK (8.0.428) found on this machine at
  `~/workspace/.dotnet`: `dotnet build` succeeds with 0 warnings, 0 errors.
  (Note: `~/dotnet-sdk/dotnet` is an empty file on this machine and does
  nothing — the working SDK is the one above.)
- The console app was run and checked: `show` ($406.50 subtotal, $60.98 GST,
  $467.48 total), `discount 10` ($40.65 off, $54.88 GST, $420.73 total),
  `status 2027-01-10` (overdue by 7 days) and `gst-content` ($60.98) all
  produce the expected output, matching hand-checked figures.
- `dotnet test` could **not** be completed on this machine: the VSTest
  test host never connects (it times out after 90 seconds — the same
  local-proxy issue recorded on Day 4). The tests were not faked as passing.
- Instead, every assertion from the xUnit suite was run through a
  temporary console harness against the same `Invoice` code:
  **32 passed, 0 failed**. The xUnit suite is in the repo and should run
  normally with `dotnet test` on a regular machine.

**Practised today:** decimal money maths and rounding modes, guard clauses
with argument exceptions, `DateOnly` date arithmetic (`DayNumber`),
computed properties over a private list exposed as `IReadOnlyList`,
string interpolation with format specifiers for currency output, and
splitting the domain logic out of the console front end so it can be
unit tested.

**Run it**
```bash
dotnet run --project src/InvoiceCalculator -- show
dotnet run --project src/InvoiceCalculator -- discount 10
dotnet run --project src/InvoiceCalculator -- status 2027-01-10
dotnet run --project src/InvoiceCalculator -- gst-content
dotnet test        # xUnit suite (see verification note above)
```
