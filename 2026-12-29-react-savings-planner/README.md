# Day 10 — React Savings Goal Planner

**Date:** Tuesday 29 December 2026
**Stack:** React (Vite + React 19, Vitest)

A small app that answers a plain question: if I have this much saved,
add this much each month, and earn this interest rate, when do I reach
my goal — and how much of the final balance was interest?

## What it does

- Enter current savings, a monthly contribution, a goal target and an
  annual interest rate.
- Shows progress towards the goal as a percentage bar, the time to the
  goal in years and months, the final balance, how much was put in, and
  how much interest did the rest.
- Lists the balance at each year end, plus a final row when the goal is
  reached part-way through a year.
- If the goal can never be reached on the current settings (no
  contributions and no interest while still short), it says so plainly
  instead of inventing a date.

## What was practised

- Keeping all the maths in a pure, testable module (`src/lib/savings.js`)
  separate from the React components.
- One consistent rule everywhere: interest is applied monthly at the
  annual rate divided by 12, before that month's contribution — and a
  test checks that `monthsToGoal` and `futureValue` agree with each
  other at the boundary month.
- Rounding results to cents on the way out of the pure module, so the
  UI never displays floating-point dust.
- Returning `null` for an unreachable goal rather than a misleading
  number, and handling that case explicitly in both the logic and the UI.
- Controlled inputs with tolerant parsing (`parseAmount` accepts
  "1,200.50" and "$300", and returns `null` for invalid text).

## How to run it

```bash
npm install
npm run dev      # start the dev server
npm test         # run the Vitest suite
npm run build    # production build
```

## Verification

- `npm test`: 20 tests passing (monthly rate conversion, future value
  with and without interest, months-to-goal including the already-there
  and unreachable cases, a cross-check that the two functions agree,
  progress percentage, plan summary and year-end rows, money/month
  formatting, amount parsing).
- `npm run build`: production build verified locally on Node 24.
