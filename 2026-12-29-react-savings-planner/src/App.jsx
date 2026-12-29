import { useMemo, useState } from 'react';
import { formatMoney, formatMonths, parseAmount, planSavings } from './lib/savings.js';
import './App.css';

export default function App() {
  const [currentText, setCurrentText] = useState('1500');
  const [monthlyText, setMonthlyText] = useState('400');
  const [targetText, setTargetText] = useState('10000');
  const [rateText, setRateText] = useState('4.5');

  const current = parseAmount(currentText);
  const monthly = parseAmount(monthlyText);
  const target = parseAmount(targetText);
  const rate = rateText.trim() === '' ? null : Number(rateText);

  const plan = useMemo(() => {
    if (current === null || monthly === null || target === null || target <= 0) return null;
    if (rate === null || !Number.isFinite(rate) || rate < 0 || rate > 100) return null;
    try {
      return planSavings({ current, monthly, annualRatePercent: rate, target });
    } catch {
      return null;
    }
  }, [current, monthly, target, rate]);

  return (
    <main className="app">
      <h1>Savings Goal Planner</h1>
      <p className="tagline">How long until a savings goal is reached — contributions and interest included.</p>

      <section className="controls">
        <label>
          Current savings ($)
          <input inputMode="decimal" value={currentText} onChange={(e) => setCurrentText(e.target.value)} />
        </label>
        <label>
          Monthly contribution ($)
          <input inputMode="decimal" value={monthlyText} onChange={(e) => setMonthlyText(e.target.value)} />
        </label>
        <label>
          Goal target ($)
          <input inputMode="decimal" value={targetText} onChange={(e) => setTargetText(e.target.value)} />
        </label>
        <label>
          Annual interest rate (%)
          <input inputMode="decimal" value={rateText} onChange={(e) => setRateText(e.target.value)} />
        </label>
      </section>

      {plan ? (
        <section className="result">
          <div className="progress-track" aria-label={`Progress ${plan.progress}%`}>
            <div className="progress-fill" style={{ width: `${plan.progress}%` }} />
          </div>
          <p className="progress-label">{plan.progress}% of the way there</p>

          {plan.months === null ? (
            <p className="error">
              This goal is not reached on the current settings — add a monthly contribution or check the figures.
            </p>
          ) : (
            <>
              <dl>
                <div>
                  <dt>Time to goal</dt>
                  <dd>{formatMonths(plan.months)}</dd>
                </div>
                <div>
                  <dt>Final balance</dt>
                  <dd>{formatMoney(plan.finalBalance)}</dd>
                </div>
                <div>
                  <dt>You put in</dt>
                  <dd>{formatMoney(plan.totalContributed)}</dd>
                </div>
                <div>
                  <dt>Interest earned</dt>
                  <dd>{formatMoney(plan.interestEarned)}</dd>
                </div>
              </dl>
              {plan.yearly.length > 0 && (
                <>
                  <h2>Balance along the way</h2>
                  <ul className="yearly">
                    {plan.yearly.map((row, i) => (
                      <li key={i}>
                        <span>{row.year === null ? 'At the goal' : `End of year ${row.year}`}</span>
                        <strong>{formatMoney(row.balance)}</strong>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="note">
                Interest is applied monthly at the annual rate divided by 12, before each month&apos;s contribution.
              </p>
            </>
          )}
        </section>
      ) : (
        <p className="error">Enter valid amounts and a rate between 0% and 100%.</p>
      )}
    </main>
  );
}
