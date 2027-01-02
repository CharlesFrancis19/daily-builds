# Day 14 — Angular Flat Chore Rota

An Angular app for splitting housework fairly in a flat: manage flatmates
and chores, generate a week's rota that balances the load by effort, tick
jobs off on a week board, and see a fairness breakdown.

## What it does

- Flatmates and chores are fully editable: chores carry effort points
  (1–5) and a times-per-week frequency (1–7).
- "Generate fair rota" deals every chore occurrence out hardest-first.
  Each job goes to whoever has the lowest effort load so far, with a
  penalty for giving someone the same chore twice in a week — so the
  totals stay even and nobody gets stuck with the bathroom every time.
- Occurrences are spread across the week: a once-a-week chore lands
  mid-week, twice-a-week lands Tue/Sat, three times lands Tue/Thu/Sat.
- The week board shows one column per day; ticking a job marks it done
  and updates the week's progress.
- The fairness panel shows each flatmate's effort total, share of the
  week, done count, and the spread between the highest and lowest load
  with a plain-English verdict.
- State persists in localStorage; "New week" keeps the rota and clears
  the ticks.

## What was practised

- Keeping the rota maths in a pure TypeScript module (`rota-logic.ts`)
  separate from Angular, so the fairness algorithm is unit-tested
  directly — the same pattern as the earlier days' logic/UI split.
- Standalone components (App shell, week board, fairness stats) with a
  signal-based service for state and computed signals for the report.
- Template-driven forms with `ngModel` for the add-flatmate/add-chore
  panels, and the new `@for`/`@let` template syntax.
- Jest with jest-preset-angular (27 tests) instead of the default Karma
  setup, so the suite runs headless anywhere.

## How to run

```bash
npm install
npm start          # ng serve — http://localhost:4200
npm test           # Jest suite
npm run build      # production build
```

Verified locally with Node 24 / Angular 20.3: production build succeeds
and all 27 Jest tests pass (rota logic, service behaviour, and a
component test that renders the seeded board).

## Layout

- `src/app/models.ts` — Flatmate, Chore and Assignment types.
- `src/app/rota-logic.ts` — pure logic: occurrence-day spreading, the
  fair rotation generator, fairness report and completion stats.
- `src/app/rota.service.ts` — signal-based state, CRUD, localStorage
  persistence and seed data.
- `src/app/week-board/` — the seven-day board with done tick-boxes.
- `src/app/fairness-stats/` — per-flatmate effort shares and verdict.
- `src/app/app.ts` / `app.html` — the shell: setup panels, actions,
  board and stats.
- `src/app/*.spec.ts` — Jest tests for the logic, the service and the
  rendered app.
