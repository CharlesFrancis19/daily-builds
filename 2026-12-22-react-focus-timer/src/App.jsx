import { useEffect, useState } from 'react';
import {
  PHASES,
  createTimer,
  focusMinutesCompleted,
  formatTime,
  progress,
  resetPhase,
  startPause,
  switchPhase,
  tick,
} from './lib/timer';
import './App.css';

const STORAGE_KEY = 'focus-timer-v1';

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (typeof saved?.completedFocusSessions !== 'number') return null;
    return saved;
  } catch {
    return null;
  }
}

export default function App() {
  const [timer, setTimer] = useState(() => {
    const base = createTimer();
    const saved = loadSaved();
    return saved ? { ...base, completedFocusSessions: saved.completedFocusSessions } : base;
  });
  const [task, setTask] = useState(() => loadSaved()?.task ?? '');

  useEffect(() => {
    if (!timer.running) return undefined;
    const id = setInterval(() => setTimer((current) => tick(current)), 1000);
    return () => clearInterval(id);
  }, [timer.running]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ completedFocusSessions: timer.completedFocusSessions, task }),
    );
  }, [timer.completedFocusSessions, task]);

  useEffect(() => {
    document.title = `${formatTime(timer.secondsLeft)} · ${PHASES[timer.phaseId].label} — Focus Timer`;
  }, [timer.secondsLeft, timer.phaseId]);

  const pct = Math.round(progress(timer) * 100);

  return (
    <main className="app">
      <header>
        <h1>Focus Timer</h1>
        <p className="tagline">Work in 25-minute blocks. Rest on purpose.</p>
      </header>

      <div className="phase-tabs" role="tablist" aria-label="Timer phase">
        {Object.values(PHASES).map((phase) => (
          <button
            key={phase.id}
            type="button"
            role="tab"
            aria-selected={timer.phaseId === phase.id}
            className={timer.phaseId === phase.id ? 'tab active' : 'tab'}
            onClick={() => setTimer((current) => switchPhase(current, phase.id))}
          >
            {phase.label}
          </button>
        ))}
      </div>

      <section className="timer-card">
        <p className="phase-label">{PHASES[timer.phaseId].label}</p>
        <p className="clock">{formatTime(timer.secondsLeft)}</p>
        <div className="progress-track" aria-label={`${pct}% of this phase elapsed`}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <label className="task-label">
          What are you working on?
          <input
            type="text"
            value={task}
            onChange={(event) => setTask(event.target.value)}
            placeholder="e.g. Finish the API homework"
          />
        </label>

        <div className="controls">
          <button type="button" className="primary" onClick={() => setTimer(startPause)}>
            {timer.running ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={() => setTimer(resetPhase)}>
            Reset
          </button>
        </div>
      </section>

      <p className="stats">
        {timer.completedFocusSessions} focus session
        {timer.completedFocusSessions === 1 ? '' : 's'} completed ·{' '}
        {focusMinutesCompleted(timer)} minutes of focused work
      </p>
      {timer.completedFocusSessions > 0 && (
        <button
          type="button"
          className="clear"
          onClick={() => setTimer((current) => ({ ...current, completedFocusSessions: 0 }))}
        >
          Clear today's count
        </button>
      )}
    </main>
  );
}
