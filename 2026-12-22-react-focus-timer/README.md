# Day 3 — Focus Timer (React)

A small Pomodoro-style focus timer built with Vite + React: work in
25-minute focus blocks, take a 5-minute short break, and earn a
15-minute long break after every four focus sessions.

## What it does

- Start, pause and reset a countdown for the current phase
- Switch between Focus, Short break and Long break tabs
- When a phase finishes, the timer moves to the correct next phase and
  stops, ready to start when you are
- Records completed focus sessions and total focused minutes, saved to
  `localStorage` so the count survives a page refresh
- Lets you name the task you are working on (also saved)
- Shows the remaining time in the browser tab title and a progress bar
  for the current phase

## What was practised

- Keeping all timer rules in a pure module (`src/lib/timer.js`) so the
  phase machine — countdown, phase transitions, long-break rule — is
  testable without rendering anything
- React state with `useState` and side effects with `useEffect`
  (one-second interval, `localStorage` sync, document title)
- Vitest unit tests for the state machine, including edge cases like
  ticking while paused and the fourth-session long break

## How to run it

```bash
npm install
npm run dev      # start the dev server
npm test         # 15 Vitest tests
npm run build    # production build
```

Verified locally on 22 December 2026: 15/15 tests passing, production
build successful, oxlint clean.
