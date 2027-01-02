import { TestBed } from '@angular/core/testing';
import { RotaService } from './rota.service';

describe('RotaService', () => {
  let service: RotaService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(RotaService);
  });

  it('seeds a starter flat with a generated rota', () => {
    expect(service.flatmates()).toHaveLength(4);
    expect(service.chores()).toHaveLength(6);
    expect(service.assignments()).toHaveLength(10);
  });

  it('adds a flatmate, trimming the name and ignoring blanks', () => {
    service.addFlatmate('  Priya  ');
    service.addFlatmate('   ');
    const names = service.flatmates().map((f) => f.name);
    expect(names).toContain('Priya');
    expect(names).toHaveLength(5);
  });

  it('clamps chore effort and frequency into range', () => {
    service.addChore('Deep clean', 9, 0);
    const added = service.chores().find((c) => c.name === 'Deep clean')!;
    expect(added.effort).toBe(5);
    expect(added.timesPerWeek).toBe(1);
  });

  it('removing a flatmate also removes their assignments', () => {
    const target = service.flatmates()[0];
    service.removeFlatmate(target.id);
    expect(service.flatmates()).toHaveLength(3);
    expect(service.assignments().some((a) => a.flatmateId === target.id)).toBe(false);
  });

  it('removing a chore also removes its assignments', () => {
    const target = service.chores()[0];
    service.removeChore(target.id);
    expect(service.assignments().some((a) => a.choreId === target.id)).toBe(false);
  });

  it('toggleDone flips one assignment and progress follows', () => {
    const first = service.assignments()[0];
    service.toggleDone(first.id);
    expect(service.assignments().find((a) => a.id === first.id)!.done).toBe(true);
    expect(service.progress().done).toBe(1);
    service.toggleDone(first.id);
    expect(service.progress().done).toBe(0);
  });

  it('resetWeek clears ticks but keeps the rota', () => {
    const first = service.assignments()[0];
    service.toggleDone(first.id);
    service.resetWeek();
    expect(service.progress().done).toBe(0);
    expect(service.assignments()).toHaveLength(10);
  });

  it('generate replaces the rota for the current flatmates and chores', () => {
    service.addFlatmate('Priya');
    service.generate();
    expect(service.assignments()).toHaveLength(10);
    expect(new Set(service.assignments().map((a) => a.flatmateId)).size).toBeGreaterThan(1);
  });

  it('persists state so a fresh service instance reloads it', () => {
    service.addFlatmate('Priya');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(RotaService);
    expect(reloaded.flatmates().map((f) => f.name)).toContain('Priya');
  });
});
