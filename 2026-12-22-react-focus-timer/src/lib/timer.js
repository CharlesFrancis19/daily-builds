// Pure focus-timer logic. The React component only renders this state
// and sends it one-second ticks; every rule lives here so it can be
// tested without a browser.

export const PHASES = {
  focus: { id: 'focus', label: 'Focus', seconds: 25 * 60 },
  shortBreak: { id: 'shortBreak', label: 'Short break', seconds: 5 * 60 },
  longBreak: { id: 'longBreak', label: 'Long break', seconds: 15 * 60 },
};

// A long break follows every fourth completed focus session.
export const SESSIONS_BEFORE_LONG_BREAK = 4;

export function createTimer(phaseId = 'focus') {
  const phase = PHASES[phaseId];
  if (!phase) throw new Error(`Unknown phase: ${phaseId}`);
  return {
    phaseId: phase.id,
    secondsLeft: phase.seconds,
    running: false,
    completedFocusSessions: 0,
  };
}

export function switchPhase(state, phaseId) {
  const fresh = createTimer(phaseId);
  return { ...fresh, completedFocusSessions: state.completedFocusSessions };
}

export function startPause(state) {
  return { ...state, running: !state.running };
}

export function resetPhase(state) {
  return { ...state, secondsLeft: PHASES[state.phaseId].seconds, running: false };
}

// The phase that should follow the one that just finished.
export function nextPhaseId(state) {
  if (state.phaseId !== 'focus') return 'focus';
  const completed = state.completedFocusSessions + 1;
  return completed % SESSIONS_BEFORE_LONG_BREAK === 0 ? 'longBreak' : 'shortBreak';
}

// Advance the timer by one second. When a phase runs out, the timer
// moves to the next phase, stops, and (for focus) records the session.
export function tick(state) {
  if (!state.running) return state;
  if (state.secondsLeft > 1) return { ...state, secondsLeft: state.secondsLeft - 1 };

  const finishedFocus = state.phaseId === 'focus';
  const completedFocusSessions = finishedFocus
    ? state.completedFocusSessions + 1
    : state.completedFocusSessions;
  const next = createTimer(nextPhaseId(state));
  return { ...next, completedFocusSessions };
}

export function progress(state) {
  const total = PHASES[state.phaseId].seconds;
  if (total === 0) return 0;
  return 1 - state.secondsLeft / total;
}

export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function focusMinutesCompleted(state, focusSeconds = PHASES.focus.seconds) {
  return Math.round((state.completedFocusSessions * focusSeconds) / 60);
}
