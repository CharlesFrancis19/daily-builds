# Day 8 — React Bill Splitter

**Date:** Sunday 27 December 2026
**Stack:** React (Vite + React 19, Vitest)

A small app for splitting a shared bill — restaurant meals, flat dinners,
group gifts — fairly between any number of people, tip included.

## What it does

- Enter the bill total, pick a tip (0%, 10%, 15% or 20%) and set how many
  people are splitting.
- Shows the tip amount, the grand total, and what each person pays.
- All money is handled in integer cents. When the total does not divide
  evenly, the leftover cents go one each to the first shares, so shares
  differ by at most one cent and always add up exactly to the grand total
  — no float rounding drift and no missing cent.

## What was practised

- Keeping money maths in a pure, testable module (`src/lib/split.js`)
  separate from the React components.
- Integer-cents arithmetic instead of floating-point dollars.
- Parsing and validating user-typed amounts (`parseDollarsToCents` returns
  `null` for invalid input rather than throwing in the UI path).
- Controlled inputs and derived state with `useMemo` in React.
- Vitest unit tests for the pure logic, including a sum-invariant check
  across several amount/people combinations.

## How to run it

```bash
npm install
npm run dev      # start the dev server
npm test         # run the Vitest suite
npm run build    # production build
```

## Verification

- `npm test`: 13 tests passing (tip calculation, even/uneven splits,
  sum invariant, money formatting, amount parsing, input validation).
- `npm run build`: production build verified locally on Node 24.
