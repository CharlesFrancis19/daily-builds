import { describe, it, expect } from 'vitest';
import {
  createApplication,
  addApplication,
  moveApplication,
  removeApplication,
  applicationsByStatus,
  computeStats,
} from './tracker';

const now = new Date('2026-12-21T09:00:00Z');

describe('createApplication', () => {
  it('trims fields and defaults to the applied status', () => {
    const app = createApplication({ company: ' Rocket Lab ', role: ' Software Engineer ' }, now);
    expect(app.company).toBe('Rocket Lab');
    expect(app.role).toBe('Software Engineer');
    expect(app.status).toBe('applied');
    expect(app.appliedOn).toBe('2026-12-21');
    expect(app.id).toBeTruthy();
  });

  it('rejects a missing company or role', () => {
    expect(() => createApplication({ company: '', role: 'Dev' }, now)).toThrow('Company is required');
    expect(() => createApplication({ company: 'Acme', role: ' ' }, now)).toThrow('Role is required');
  });

  it('rejects an unknown status', () => {
    expect(() => createApplication({ company: 'Acme', role: 'Dev', status: 'ghosted' }, now)).toThrow(
      'Unknown status',
    );
  });
});

describe('board operations', () => {
  const seed = [
    createApplication({ company: 'Acme', role: 'Dev' }, now),
    createApplication({ company: 'Beta', role: 'Analyst', status: 'interview' }, now),
  ];

  it('adds without mutating the original list', () => {
    const next = addApplication(seed, { company: 'Core', role: 'QA' }, now);
    expect(next).toHaveLength(3);
    expect(seed).toHaveLength(2);
  });

  it('moves an application to a new status', () => {
    const moved = moveApplication(seed, seed[0].id, 'screening');
    expect(moved[0].status).toBe('screening');
    expect(seed[0].status).toBe('applied');
  });

  it('removes an application by id', () => {
    const next = removeApplication(seed, seed[1].id);
    expect(next).toHaveLength(1);
    expect(next[0].company).toBe('Acme');
  });

  it('filters applications by status', () => {
    expect(applicationsByStatus(seed, 'interview')).toHaveLength(1);
    expect(applicationsByStatus(seed, 'offer')).toHaveLength(0);
  });
});

describe('computeStats', () => {
  it('counts totals, active applications and interview rate', () => {
    const list = [
      createApplication({ company: 'A', role: 'Dev' }, now),
      createApplication({ company: 'B', role: 'Dev', status: 'interview' }, now),
      createApplication({ company: 'C', role: 'Dev', status: 'offer' }, now),
      createApplication({ company: 'D', role: 'Dev', status: 'rejected' }, now),
    ];
    const stats = computeStats(list);
    expect(stats.total).toBe(4);
    expect(stats.byStatus).toEqual({ applied: 1, screening: 0, interview: 1, offer: 1, rejected: 1 });
    expect(stats.active).toBe(3);
    expect(stats.reachedInterview).toBe(2);
    expect(stats.interviewRate).toBe(67);
  });

  it('handles an empty board', () => {
    const stats = computeStats([]);
    expect(stats.total).toBe(0);
    expect(stats.interviewRate).toBe(0);
  });
});
