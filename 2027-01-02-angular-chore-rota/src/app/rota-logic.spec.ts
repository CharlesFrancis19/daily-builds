import { Chore, Flatmate } from './models';
import { completion, fairnessReport, generateRota, occurrenceDays } from './rota-logic';

const fm = (id: string, name = id): Flatmate => ({ id, name });
const chore = (id: string, effort: number, timesPerWeek = 1): Chore => ({
  id,
  name: id,
  effort,
  timesPerWeek,
});

describe('occurrenceDays', () => {
  it('centres a once-a-week chore mid-week', () => {
    expect(occurrenceDays(1)).toEqual([3]);
  });

  it('spreads twice a week to Tue/Sat', () => {
    expect(occurrenceDays(2)).toEqual([1, 5]);
  });

  it('spreads three times a week to Tue/Thu/Sat', () => {
    expect(occurrenceDays(3)).toEqual([1, 3, 5]);
  });

  it('covers every day at seven times a week', () => {
    expect(occurrenceDays(7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('clamps out-of-range values into 1..7', () => {
    expect(occurrenceDays(0)).toEqual([3]);
    expect(occurrenceDays(9)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe('generateRota', () => {
  it('returns nothing when there are no flatmates', () => {
    expect(generateRota([], [chore('c1', 3)])).toEqual([]);
  });

  it('creates one assignment per chore occurrence', () => {
    const rota = generateRota([fm('a'), fm('b')], [chore('c1', 2, 2), chore('c2', 4, 3)]);
    expect(rota).toHaveLength(5);
    expect(rota.filter((a) => a.choreId === 'c1')).toHaveLength(2);
    expect(rota.filter((a) => a.choreId === 'c2')).toHaveLength(3);
  });

  it('only assigns to real flatmates, on the chore’s occurrence days', () => {
    const rota = generateRota([fm('a'), fm('b')], [chore('c1', 2, 2)]);
    for (const a of rota) {
      expect(['a', 'b']).toContain(a.flatmateId);
      expect([1, 5]).toContain(a.dayIndex);
      expect(a.done).toBe(false);
    }
  });

  it('is deterministic — same inputs, same rota', () => {
    const flatmates = [fm('a'), fm('b'), fm('c')];
    const chores = [chore('c1', 5), chore('c2', 1, 3), chore('c3', 3, 2)];
    expect(generateRota(flatmates, chores)).toEqual(generateRota(flatmates, chores));
  });

  it('gives the big job and the small job to different people first', () => {
    const rota = generateRota([fm('a'), fm('b')], [chore('big', 5), chore('small', 1)]);
    const big = rota.find((a) => a.choreId === 'big')!;
    const small = rota.find((a) => a.choreId === 'small')!;
    expect(big.flatmateId).not.toBe(small.flatmateId);
  });

  it('alternates a daily chore instead of dumping it on one person', () => {
    const rota = generateRota([fm('a'), fm('b')], [chore('dishes', 2, 7)]);
    const counts = ['a', 'b'].map((id) => rota.filter((a) => a.flatmateId === id).length);
    expect(Math.max(...counts)).toBeLessThanOrEqual(4);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(3);
  });

  it('keeps the effort spread tight for a typical flat', () => {
    const flatmates = [fm('a'), fm('b'), fm('c'), fm('d')];
    const chores = [
      chore('kitchen', 3, 2),
      chore('bathroom', 4, 1),
      chore('vacuum', 3, 1),
      chore('bins', 1, 1),
      chore('cook', 3, 3),
      chore('wipe', 1, 2),
    ];
    const rota = generateRota(flatmates, chores);
    const report = fairnessReport(flatmates, chores, rota);
    expect(report.spread).toBeLessThanOrEqual(2);
  });
});

describe('fairnessReport', () => {
  it('totals effort and shares per flatmate', () => {
    const flatmates = [fm('a', 'Ana'), fm('b', 'Ben')];
    const chores = [chore('c1', 4), chore('c2', 2)];
    const rota = generateRota(flatmates, chores);
    const report = fairnessReport(flatmates, chores, rota);
    expect(report.totalEffort).toBe(6);
    const ana = report.stats.find((s) => s.flatmateId === 'a')!;
    const ben = report.stats.find((s) => s.flatmateId === 'b')!;
    expect(ana.totalEffort).toBe(4);
    expect(ben.totalEffort).toBe(2);
    expect(ana.sharePercent).toBe(66.7);
    expect(ben.sharePercent).toBe(33.3);
    expect(report.spread).toBe(2);
  });

  it('counts done assignments per flatmate', () => {
    const flatmates = [fm('a'), fm('b')];
    const chores = [chore('c1', 2, 2)];
    const rota = generateRota(flatmates, chores).map((a, i) => ({ ...a, done: i === 0 }));
    const report = fairnessReport(flatmates, chores, rota);
    expect(report.stats.reduce((n, s) => n + s.doneCount, 0)).toBe(1);
  });

  it('handles an empty week', () => {
    const report = fairnessReport([fm('a')], [chore('c1', 3)], []);
    expect(report.totalEffort).toBe(0);
    expect(report.spread).toBe(0);
    expect(report.label).toBe('No rota generated yet');
    expect(report.stats[0].sharePercent).toBe(0);
  });
});

describe('completion', () => {
  it('reports done, total and rounded percent', () => {
    const assignments = [
      { id: '1', choreId: 'c', flatmateId: 'a', dayIndex: 0, done: true },
      { id: '2', choreId: 'c', flatmateId: 'a', dayIndex: 1, done: true },
      { id: '3', choreId: 'c', flatmateId: 'a', dayIndex: 2, done: false },
    ];
    expect(completion(assignments)).toEqual({ done: 2, total: 3, percent: 67 });
  });

  it('is 0% for an empty week', () => {
    expect(completion([])).toEqual({ done: 0, total: 0, percent: 0 });
  });
});
