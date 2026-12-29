// Pure savings-goal logic. Amounts are plain dollar numbers (not cents);
// every public result that leaves this module is rounded to cents with
// roundToCents so the UI never shows float dust like 1234.5600000001.

export function roundToCents(value) {
  if (!Number.isFinite(value)) {
    throw new Error('value must be a finite number');
  }
  return Math.round(value * 100) / 100;
}

export function monthlyRate(annualRatePercent) {
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    throw new Error('annual rate must be between 0 and 100');
  }
  return annualRatePercent / 100 / 12;
}

function assertAmounts({ current, monthly, target }) {
  if (!Number.isFinite(current) || current < 0) {
    throw new Error('current savings must be a non-negative amount');
  }
  if (monthly !== undefined && (!Number.isFinite(monthly) || monthly < 0)) {
    throw new Error('monthly contribution must be a non-negative amount');
  }
  if (target !== undefined && (!Number.isFinite(target) || target <= 0)) {
    throw new Error('target must be a positive amount');
  }
}

// Balance after `months` months. Each month interest is applied first,
// then the monthly contribution is added — the same order the tests and
// the month-by-month simulation in monthsToGoal use, so they agree.
export function futureValue({ current, monthly, annualRatePercent, months }) {
  assertAmounts({ current, monthly });
  monthlyRate(annualRatePercent); // validates the rate
  if (!Number.isInteger(months) || months < 0) {
    throw new Error('months must be a whole number of at least 0');
  }
  const rate = monthlyRate(annualRatePercent);
  let balance = current;
  for (let i = 0; i < months; i += 1) {
    balance = balance * (1 + rate) + monthly;
  }
  return roundToCents(balance);
}

// First month count at which the balance reaches the target, simulated
// month by month. Returns 0 when the target is already met, and null
// when it is not reached within maxMonths (e.g. no contributions and
// no interest while still short of the target).
export function monthsToGoal({ current, monthly, annualRatePercent, target, maxMonths = 1200 }) {
  assertAmounts({ current, monthly, target });
  const rate = monthlyRate(annualRatePercent);
  if (current >= target) return 0;
  let balance = current;
  for (let month = 1; month <= maxMonths; month += 1) {
    balance = balance * (1 + rate) + monthly;
    if (balance >= target) return month;
  }
  return null;
}

export function progressPercent(current, target) {
  assertAmounts({ current, target });
  if (current >= target) return 100;
  return Math.floor((current / target) * 100);
}

// Full plan for the UI: how long it takes, what was put in, what interest
// added, and the balance at each year end up to the goal (capped list).
export function planSavings({ current, monthly, annualRatePercent, target }) {
  const months = monthsToGoal({ current, monthly, annualRatePercent, target });
  const progress = progressPercent(current, target);
  if (months === null) {
    return {
      months: null,
      finalBalance: null,
      totalContributed: null,
      interestEarned: null,
      progress,
      yearly: [],
    };
  }
  const finalBalance = futureValue({ current, monthly, annualRatePercent, months });
  const totalContributed = roundToCents(current + monthly * months);
  const interestEarned = roundToCents(finalBalance - totalContributed);
  const yearly = [];
  const fullYears = Math.floor(months / 12);
  for (let year = 1; year <= fullYears; year += 1) {
    yearly.push({
      year,
      balance: futureValue({ current, monthly, annualRatePercent, months: year * 12 }),
    });
  }
  if (months % 12 !== 0 || months === 0) {
    if (months > 0) yearly.push({ year: null, balance: finalBalance });
  }
  return { months, finalBalance, totalContributed, interestEarned, progress, yearly };
}

export function formatMonths(totalMonths) {
  if (!Number.isInteger(totalMonths) || totalMonths < 0) {
    throw new Error('months must be a whole number of at least 0');
  }
  if (totalMonths === 0) return 'Already there';
  const years = Math.floor(totalMonths / 12);
  const rest = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} year${years === 1 ? '' : 's'}`);
  if (rest > 0) parts.push(`${rest} month${rest === 1 ? '' : 's'}`);
  return parts.join(' ');
}

export function formatMoney(amount) {
  if (!Number.isFinite(amount)) {
    throw new Error('amount must be a finite number');
  }
  const rounded = roundToCents(amount);
  const sign = rounded < 0 ? '-' : '';
  const [dollars, cents = '00'] = Math.abs(rounded).toFixed(2).split('.');
  const grouped = dollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${grouped}.${cents}`;
}

// Parse a user-typed amount ("1200", "1,200.50", "$300") into a number.
// Returns null for anything that is not a valid non-negative amount.
export function parseAmount(text) {
  if (typeof text !== 'string') return null;
  const trimmed = text.trim().replace(/^\$/, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  return Number(trimmed);
}
