// Pure bill-splitting logic. All money is handled in integer cents so
// shares always add up exactly to the grand total — no float drift.

export function tipCentsFor(totalCents, tipPercent) {
  if (!Number.isFinite(totalCents) || totalCents < 0) {
    throw new Error('total must be a non-negative amount');
  }
  if (!Number.isFinite(tipPercent) || tipPercent < 0 || tipPercent > 100) {
    throw new Error('tip percent must be between 0 and 100');
  }
  return Math.round((totalCents * tipPercent) / 100);
}

// Split an amount in cents into `people` shares that differ by at most
// one cent. The leftover cents go one each to the first shares, so the
// shares always sum back to the original amount.
export function splitEvenly(amountCents, people) {
  if (!Number.isInteger(people) || people < 1) {
    throw new Error('people must be a whole number of at least 1');
  }
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new Error('amount must be a non-negative whole number of cents');
  }
  const base = Math.floor(amountCents / people);
  const remainder = amountCents - base * people;
  return Array.from({ length: people }, (_, i) => base + (i < remainder ? 1 : 0));
}

export function splitBill({ totalCents, tipPercent = 0, people }) {
  const tipCents = tipCentsFor(totalCents, tipPercent);
  const grandTotalCents = totalCents + tipCents;
  const shares = splitEvenly(grandTotalCents, people);
  return { tipCents, grandTotalCents, shares };
}

export function formatMoney(cents) {
  if (!Number.isInteger(cents)) {
    throw new Error('cents must be a whole number');
  }
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rest}`;
}

// Parse a user-typed dollar string ("42", "42.5", "42.50") into cents.
// Returns null when the text is not a valid non-negative amount.
export function parseDollarsToCents(text) {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim().replace(/^\$/, '');
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [dollars, cents = ''] = trimmed.split('.');
  return Number(dollars) * 100 + Number(cents.padEnd(2, '0'));
}
