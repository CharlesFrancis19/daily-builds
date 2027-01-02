import { computed, Injectable, signal } from '@angular/core';
import { Assignment, Chore, Flatmate } from './models';
import { completion, fairnessReport, generateRota } from './rota-logic';

const STORAGE_KEY = 'chore-rota-state-v1';

interface StoredState {
  flatmates: Flatmate[];
  chores: Chore[];
  assignments: Assignment[];
}

function seedState(): StoredState {
  const flatmates: Flatmate[] = [
    { id: 'f1', name: 'Mia' },
    { id: 'f2', name: 'Liam' },
    { id: 'f3', name: 'Sophie' },
    { id: 'f4', name: 'Jack' },
  ];
  const chores: Chore[] = [
    { id: 'c1', name: 'Clean the kitchen', effort: 3, timesPerWeek: 2 },
    { id: 'c2', name: 'Bathroom clean', effort: 4, timesPerWeek: 1 },
    { id: 'c3', name: 'Vacuum & mop', effort: 3, timesPerWeek: 1 },
    { id: 'c4', name: 'Bins to the kerb', effort: 1, timesPerWeek: 1 },
    { id: 'c5', name: 'Cook dinner', effort: 3, timesPerWeek: 3 },
    { id: 'c6', name: 'Wipe down surfaces', effort: 1, timesPerWeek: 2 },
  ];
  return { flatmates, chores, assignments: generateRota(flatmates, chores) };
}

/**
 * Holds the flat's state in signals and persists every change to
 * localStorage. All rota maths lives in rota-logic.ts; this service
 * is state, CRUD and persistence only.
 */
@Injectable({ providedIn: 'root' })
export class RotaService {
  readonly flatmates = signal<Flatmate[]>([]);
  readonly chores = signal<Chore[]>([]);
  readonly assignments = signal<Assignment[]>([]);

  readonly report = computed(() => fairnessReport(this.flatmates(), this.chores(), this.assignments()));
  readonly progress = computed(() => completion(this.assignments()));

  private idCounter = 100;

  constructor() {
    const state = this.load() ?? seedState();
    this.flatmates.set(state.flatmates);
    this.chores.set(state.chores);
    this.assignments.set(state.assignments);
    this.save();
  }

  // ---- flatmates ----

  addFlatmate(name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    this.flatmates.update((list) => [...list, { id: this.nextId('f'), name: trimmed }]);
    this.save();
  }

  removeFlatmate(id: string): void {
    this.flatmates.update((list) => list.filter((f) => f.id !== id));
    this.assignments.update((list) => list.filter((a) => a.flatmateId !== id));
    this.save();
  }

  // ---- chores ----

  addChore(name: string, effort: number, timesPerWeek: number): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    const chore: Chore = {
      id: this.nextId('c'),
      name: trimmed,
      effort: Math.min(5, Math.max(1, Math.round(effort) || 1)),
      timesPerWeek: Math.min(7, Math.max(1, Math.round(timesPerWeek) || 1)),
    };
    this.chores.update((list) => [...list, chore]);
    this.save();
  }

  removeChore(id: string): void {
    this.chores.update((list) => list.filter((c) => c.id !== id));
    this.assignments.update((list) => list.filter((a) => a.choreId !== id));
    this.save();
  }

  // ---- rota ----

  generate(): void {
    this.assignments.set(generateRota(this.flatmates(), this.chores()));
    this.save();
  }

  toggleDone(assignmentId: string): void {
    this.assignments.update((list) =>
      list.map((a) => (a.id === assignmentId ? { ...a, done: !a.done } : a)),
    );
    this.save();
  }

  /** Start a fresh week: keep the same rota, clear every done tick. */
  resetWeek(): void {
    this.assignments.update((list) => list.map((a) => ({ ...a, done: false })));
    this.save();
  }

  // ---- lookups used by components ----

  flatmateName(id: string): string {
    return this.flatmates().find((f) => f.id === id)?.name ?? '—';
  }

  chore(id: string): Chore | undefined {
    return this.chores().find((c) => c.id === id);
  }

  // ---- persistence ----

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}${this.idCounter}-${Math.floor(Math.random() * 1e6)}`;
  }

  private load(): StoredState | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredState;
      if (!Array.isArray(parsed.flatmates) || !Array.isArray(parsed.chores)) return null;
      return {
        flatmates: parsed.flatmates,
        chores: parsed.chores,
        assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
      };
    } catch {
      return null;
    }
  }

  private save(): void {
    try {
      const state: StoredState = {
        flatmates: this.flatmates(),
        chores: this.chores(),
        assignments: this.assignments(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode etc.) — the app still works in memory.
    }
  }
}
