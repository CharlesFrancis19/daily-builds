// Core logic for the job application tracker board.
// Kept separate from the React components so it can be unit tested
// without rendering anything.

export const STATUSES = [
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' },
];

export const STATUS_IDS = STATUSES.map((s) => s.id);

let counter = 0;

export function createApplication({ company, role, status = 'applied' }, now = new Date()) {
  const cleanCompany = String(company ?? '').trim();
  const cleanRole = String(role ?? '').trim();
  if (!cleanCompany) throw new Error('Company is required');
  if (!cleanRole) throw new Error('Role is required');
  if (!STATUS_IDS.includes(status)) throw new Error(`Unknown status: ${status}`);
  counter += 1;
  return {
    id: `app-${now.getTime()}-${counter}`,
    company: cleanCompany,
    role: cleanRole,
    status,
    appliedOn: now.toISOString().slice(0, 10),
  };
}

export function addApplication(list, input, now) {
  return [...list, createApplication(input, now)];
}

export function moveApplication(list, id, nextStatus) {
  if (!STATUS_IDS.includes(nextStatus)) throw new Error(`Unknown status: ${nextStatus}`);
  return list.map((app) => (app.id === id ? { ...app, status: nextStatus } : app));
}

export function removeApplication(list, id) {
  return list.filter((app) => app.id !== id);
}

export function applicationsByStatus(list, status) {
  return list.filter((app) => app.status === status);
}

// Summary numbers for the header strip: totals per stage plus how many
// applications are still live (not rejected) and how many reached interview.
export function computeStats(list) {
  const byStatus = Object.fromEntries(STATUS_IDS.map((id) => [id, 0]));
  for (const app of list) {
    if (app.status in byStatus) byStatus[app.status] += 1;
  }
  const total = list.length;
  const active = total - byStatus.rejected;
  const reachedInterview = byStatus.interview + byStatus.offer;
  const interviewRate = active > 0 ? Math.round((reachedInterview / active) * 100) : 0;
  return { total, byStatus, active, reachedInterview, interviewRate };
}
