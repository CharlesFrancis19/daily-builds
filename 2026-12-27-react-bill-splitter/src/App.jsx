import { useMemo, useState } from 'react';
import { formatMoney, parseDollarsToCents, splitBill } from './lib/split.js';
import './App.css';

const TIP_OPTIONS = [0, 10, 15, 20];

export default function App() {
  const [billText, setBillText] = useState('86.40');
  const [tipPercent, setTipPercent] = useState(15);
  const [people, setPeople] = useState(4);

  const totalCents = parseDollarsToCents(billText);

  const result = useMemo(() => {
    if (totalCents === null || !Number.isInteger(people) || people < 1) return null;
    try {
      return splitBill({ totalCents, tipPercent, people });
    } catch {
      return null;
    }
  }, [totalCents, tipPercent, people]);

  return (
    <main className="app">
      <h1>Bill Splitter</h1>
      <p className="tagline">Split a shared bill and tip fairly — down to the last cent.</p>

      <section className="controls">
        <label>
          Bill total ($)
          <input
            inputMode="decimal"
            value={billText}
            onChange={(e) => setBillText(e.target.value)}
            placeholder="0.00"
          />
        </label>

        <div className="tip-row" role="group" aria-label="Tip percent">
          <span>Tip</span>
          {TIP_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={option === tipPercent ? 'chip active' : 'chip'}
              onClick={() => setTipPercent(option)}
            >
              {option}%
            </button>
          ))}
        </div>

        <label>
          People
          <input
            type="number"
            min="1"
            max="50"
            step="1"
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
          />
        </label>
      </section>

      {result ? (
        <section className="result">
          <dl>
            <div>
              <dt>Tip</dt>
              <dd>{formatMoney(result.tipCents)}</dd>
            </div>
            <div>
              <dt>Grand total</dt>
              <dd>{formatMoney(result.grandTotalCents)}</dd>
            </div>
          </dl>
          <h2>Each person pays</h2>
          <ul className="shares">
            {result.shares.map((share, i) => (
              <li key={i}>
                <span>Person {i + 1}</span>
                <strong>{formatMoney(share)}</strong>
              </li>
            ))}
          </ul>
          <p className="note">
            Shares differ by at most one cent, so they always add up to the grand total.
          </p>
        </section>
      ) : (
        <p className="error">Enter a valid bill total and at least one person.</p>
      )}
    </main>
  );
}
