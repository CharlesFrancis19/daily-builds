import { describe, expect, it } from 'vitest';
import {
  PHASES,
  createTimer,
  focusMinutesCompleted,
  formatTime,
  nextPhaseId,
  progress,
  resetPhase,
  startPause,
  switchPhase,
  tick,
} from './timer';

describe('createTimer', () => {
  it('starts on a paused 25-minute focus phase by default', () => {
    const timer = createTimer();
    expect(timer.phaseId).toBe('focus');
    expect(timer.secondsLeft).toBe(25 * 60);
    expect(timer.running).toBe(false);
    expect(timer.completedFocusSessions).toBe(0);
  });

  it('can start on a break phase', () => {
    expect(createTimer('shortBreak').secondsLeft).toBe(5 * 60);
    expect(createTimer('longBreak').secondsLeft).toBe(15 * 60);
  });

  it('rejects an unknown phase', () => {
    expect(() => createTimer('lunch')).toThrow('Unknown phase');
  });
});

describe('tick', () => {
  it('does nothing while paused', () => {
    const timer = createTimer();
    expect(tick(timer)).toBe(timer);
  });

  it('counts down one second while running', () => {
    const timer = { ...createTimer(), running: true };
    expect(tick(timer).secondsLeft).toBe(25 * 60 - 1);
  });

  it('moves from a finished focus session to a short break and records it', () => {
    const timer = { ...createTimer(), running: true, secondsLeft: 1 };
    const next = tick(timer);
    expect(next.phaseId).toBe('shortBreak');
    expect(next.secondsLeft).toBe(PHASES.shortBreak.seconds);
    expect(next.running).toBe(false);
    expect(next.completedFocusSessions).toBe(1);
  });

  it('gives a long break after the fourth focus session', () => {
    const timer = { ...createTimer(), running: true, secondsLeft: 1, completedFocusSessions: 3 };
    const next = tick(timer);
    expect(next.phaseId).toBe('longBreak');
    expect(next.completedFocusSessions).toBe(4);
  });

  it('returns to focus after a break without recording a session', () => {
    const timer = { ...createTimer('shortBreak'), running: true, secondsLeft: 1, completedFocusSessions: 2 };
    const next = tick(timer);
    expect(next.phaseId).toBe('focus');
    expect(next.completedFocusSessions).toBe(2);
  });
});

describe('controls', () => {
  it('startPause toggles the running flag', () => {
    const timer = createTimer();
    expect(startPause(timer).running).toBe(true);
    expect(startPause(startPause(timer)).running).toBe(false);
  });

  it('resetPhase restores the full phase length and pauses', () => {
    const timer = { ...createTimer(), running: true, secondsLeft: 42 };
    const reset = resetPhase(timer);
    expect(reset.secondsLeft).toBe(25 * 60);
    expect(reset.running).toBe(false);
  });

  it('switchPhase keeps the completed session count', () => {
    const timer = { ...createTimer(), completedFocusSessions: 3 };
    const switched = switchPhase(timer, 'longBreak');
    expect(switched.phaseId).toBe('longBreak');
    expect(switched.completedFocusSessions).toBe(3);
  });

  it('nextPhaseId follows focus, break, focus', () => {
    expect(nextPhaseId(createTimer())).toBe('shortBreak');
    expect(nextPhaseId(createTimer('shortBreak'))).toBe('focus');
    expect(nextPhaseId(createTimer('longBreak'))).toBe('focus');
  });
});

describe('display helpers', () => {
  it('formats seconds as mm:ss', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(25 * 60)).toBe('25:00');
    expect(formatTime(-5)).toBe('00:00');
  });

  it('reports progress through the current phase', () => {
    expect(progress(createTimer())).toBe(0);
    const halfway = { ...createTimer(), secondsLeft: (25 * 60) / 2 };
    expect(progress(halfway)).toBe(0.5);
  });

  it('converts completed sessions to focused minutes', () => {
    const timer = { ...createTimer(), completedFocusSessions: 3 };
    expect(focusMinutesCompleted(timer)).toBe(75);
  });
});
