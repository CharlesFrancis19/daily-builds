import { Assignment, Chore, Flatmate } from './models';

/**
 * Pure rota logic — no Angular, no storage — so it can be unit-tested
 * directly. The service and components are thin layers over this.
 */

export interface FlatmateStat {
  flatmateId: string;
  name: string;
  totalEffort: number;
  assignmentCount: number;
  doneCount: number;
  /** Share of the week's total effort, 0–100, one decimal. */
  sharePercent: number;
}

export interface FairnessReport {
  stats: FlatmateStat[];
  totalEffort: number;
  /** Highest flatmate effort minus lowest — the fairness yardstick. */
  spread: number;
  label: string;
}

/**
 * Which days a chore with `timesPerWeek` occurrences lands on.
 * Occurrences are centred in the week so a once-a-week chore lands
 * mid-week and twice-a-week lands Tue/Sat rather than Mon/Mon-adjacent.
 */
export function occurrenceDays(timesPerWeek: number): number[] {
  const n = Math.min(7, Math.max(1, Math.floor(timesPerWeek)));
  const days: number[] = [];
  for (let i = 0; i < n; i++) {
    days.push(Math.min(6, Math.floor(((i + 0.5) * 7) / n)));
  }
  return days;
}

interface Slot {
  choreId: string;
  dayIndex: number;
  effort: number;
}

/**
 * Generate a week's rota. Slots (one per chore occurrence) are dealt
 * out hardest-first; each goes to the flatmate with the lowest score,
 * where score = current effort load, plus a penalty of twice the
 * slot's effort if that flatmate already has the same chore this week.
 * That keeps totals even *and* stops one person getting stuck with
 * the same job every time. Ties break on fewer assignments, then on
 * flatmate order, so the result is deterministic.
 */
export function generateRota(flatmates: Flatmate[], chores: Chore[]): Assignment[] {
  if (flatmates.length === 0) {
    return [];
  }

  const slots: Slot[] = [];
  for (const chore of chores) {
    for (const dayIndex of occurrenceDays(chore.timesPerWeek)) {
      slots.push({ choreId: chore.id, dayIndex, effort: chore.effort });
    }
  }
  // Hardest first; choreId tie-break keeps it deterministic.
  slots.sort((a, b) => b.effort - a.effort || a.choreId.localeCompare(b.choreId));

  const load = new Map<string, number>(flatmates.map((f) => [f.id, 0]));
  const count = new Map<string, number>(flatmates.map((f) => [f.id, 0]));
  const hasChore = new Map<string, Set<string>>(flatmates.map((f) => [f.id, new Set<string>()]));

  const assignments: Assignment[] = slots.map((slot, i) => {
    let best = flatmates[0];
    let bestScore = Number.POSITIVE_INFINITY;
    let bestCount = Number.POSITIVE_INFINITY;
    for (const f of flatmates) {
      const penalty = hasChore.get(f.id)!.has(slot.choreId) ? slot.effort * 2 : 0;
      const score = load.get(f.id)! + penalty;
      const c = count.get(f.id)!;
      if (score < bestScore || (score === bestScore && c < bestCount)) {
        best = f;
        bestScore = score;
        bestCount = c;
      }
    }
    load.set(best.id, load.get(best.id)! + slot.effort);
    count.set(best.id, count.get(best.id)! + 1);
    hasChore.get(best.id)!.add(slot.choreId);
    return {
      id: `a${i + 1}`,
      choreId: slot.choreId,
      flatmateId: best.id,
      dayIndex: slot.dayIndex,
      done: false,
    };
  });

  // Present the week in day order, hardest job first within a day.
  const effortOf = new Map(chores.map((c) => [c.id, c.effort]));
  assignments.sort(
    (a, b) => a.dayIndex - b.dayIndex || (effortOf.get(b.choreId) ?? 0) - (effortOf.get(a.choreId) ?? 0),
  );
  return assignments;
}

/** Per-flatmate effort totals, shares and an overall fairness verdict. */
export function fairnessReport(
  flatmates: Flatmate[],
  chores: Chore[],
  assignments: Assignment[],
): FairnessReport {
  const effortOf = new Map(chores.map((c) => [c.id, c.effort]));
  const nameOf = new Map(flatmates.map((f) => [f.id, f.name]));
  const totalEffort = assignments.reduce((sum, a) => sum + (effortOf.get(a.choreId) ?? 0), 0);

  const stats: FlatmateStat[] = flatmates.map((f) => {
    const mine = assignments.filter((a) => a.flatmateId === f.id);
    const effort = mine.reduce((sum, a) => sum + (effortOf.get(a.choreId) ?? 0), 0);
    return {
      flatmateId: f.id,
      name: nameOf.get(f.id) ?? f.id,
      totalEffort: effort,
      assignmentCount: mine.length,
      doneCount: mine.filter((a) => a.done).length,
      sharePercent: totalEffort === 0 ? 0 : Math.round((effort / totalEffort) * 1000) / 10,
    };
  });

  const efforts = stats.map((s) => s.totalEffort);
  const spread = efforts.length === 0 ? 0 : Math.max(...efforts) - Math.min(...efforts);
  let label: string;
  if (assignments.length === 0) {
    label = 'No rota generated yet';
  } else if (spread <= 1) {
    label = 'Excellent — loads are even';
  } else if (spread <= 3) {
    label = 'Good — close to even';
  } else if (spread <= 5) {
    label = 'A bit uneven — check the big jobs';
  } else {
    label = 'Uneven — add flatmates or split the big jobs';
  }
  return { stats, totalEffort, spread, label };
}

/** Overall done-tracking for the week. */
export function completion(assignments: Assignment[]): { done: number; total: number; percent: number } {
  const total = assignments.length;
  const done = assignments.filter((a) => a.done).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}
