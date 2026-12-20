# Day 2 — React: Job Application Tracker Board

A small kanban-style board for tracking job applications, built with
React + Vite. Fitting for a job hunt: every application sits in a column
for its stage, and the header keeps score.

**What it does**
- Add an application (company + role) — it lands in the Applied column
- Move applications between stages: Applied → Screening → Interview →
  Offer, or Rejected
- Remove applications that are no longer relevant
- Header stats: total applications, how many are still active, how many
  reached interview, and the interview rate across active applications
- The board persists in `localStorage`, so it survives a page refresh

**How it is built**
- `src/lib/tracker.js` — all board logic (create / add / move / remove,
  filter by status, summary stats) as pure functions, separate from the
  components
- `src/App.jsx` — the board UI, a small form, and the localStorage sync
- `src/lib/tracker.test.js` — Vitest unit tests for the logic module

**Verified today:** `npm test` — 9 tests passing; `npm run build` —
production build succeeds.

**Practised today:** React state with hooks (`useState`, `useEffect`),
splitting pure logic out of components so it can be unit tested,
immutable list updates, form validation with plain error messages, and
Vitest wired into a Vite project.

**Run it**
```bash
npm install
npm run dev      # local dev server
npm test         # Vitest unit tests
npm run build    # production build
```
