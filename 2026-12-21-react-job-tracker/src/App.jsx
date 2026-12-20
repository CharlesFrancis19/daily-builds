import { useEffect, useState } from 'react';
import {
  STATUSES,
  addApplication,
  moveApplication,
  removeApplication,
  applicationsByStatus,
  computeStats,
} from './lib/tracker';
import './App.css';

const STORAGE_KEY = 'job-tracker-board-v1';

const SEED = [
  { id: 'seed-1', company: 'Example Energy', role: 'Software Engineer', status: 'interview', appliedOn: '2026-12-12' },
  { id: 'seed-2', company: 'Example Health', role: 'Data Analyst', status: 'applied', appliedOn: '2026-12-18' },
  { id: 'seed-3', company: 'Example Finance', role: 'Junior Developer', status: 'screening', appliedOn: '2026-12-15' },
];

function loadBoard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupted storage falls through to the seed board
  }
  return SEED;
}

export default function App() {
  const [applications, setApplications] = useState(loadBoard);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  const stats = computeStats(applications);

  function handleAdd(event) {
    event.preventDefault();
    try {
      setApplications((list) => addApplication(list, { company, role }));
      setCompany('');
      setRole('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app">
      <header>
        <h1>Job Application Tracker</h1>
        <p className="stats">
          {stats.total} applications · {stats.active} active · {stats.reachedInterview} reached
          interview ({stats.interviewRate}% of active)
        </p>
      </header>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company"
          aria-label="Company"
        />
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role"
          aria-label="Role"
        />
        <button type="submit">Add application</button>
        {error && <span className="error">{error}</span>}
      </form>

      <section className="board">
        {STATUSES.map((status) => (
          <div className="column" key={status.id}>
            <h2>
              {status.label} ({applicationsByStatus(applications, status.id).length})
            </h2>
            {applicationsByStatus(applications, status.id).map((app) => (
              <article className="card" key={app.id}>
                <strong>{app.company}</strong>
                <span>{app.role}</span>
                <small>Applied {app.appliedOn}</small>
                <div className="card-actions">
                  <select
                    value={app.status}
                    onChange={(e) =>
                      setApplications((list) => moveApplication(list, app.id, e.target.value))
                    }
                    aria-label={`Move ${app.company} to another stage`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setApplications((list) => removeApplication(list, app.id))}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        ))}
      </section>
    </main>
  );
}
