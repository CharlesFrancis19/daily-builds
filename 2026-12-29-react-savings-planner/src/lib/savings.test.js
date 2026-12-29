import { describe, expect, it } from 'vitest';
import {
  formatMoney,
  formatMonths,
  futureValue,
  monthlyRate,
  monthsToGoal,
  parseAmount,
  planSavings,
  progressPercent,
} from './savings.js';

describe('monthlyRate', () => {
  it('converts an annual percent to a monthly fraction', () => {
    expect(monthlyRate(0)).toBe(0);
    expect(monthlyRate(12)).toBeCloseTo(0.01, 10);
    expect(monthlyRate(6)).toBeCloseTo(0.005, 10);
  });

  it('rejects out-of-range rates', () => {
    expect(() => monthlyRate(-1)).toThrow();
    expect(() => monthlyRate(101)).toThrow();
  });
});

describe('futureValue', () => {
  it('with no interest is just current plus contributions', () => {
    expect(futureValue({ current: 1000, monthly: 100, annualRatePercent: 0, months: 10 })).toBe(2000);
    expect(futureValue({ current: 500, monthly: 0, annualRatePercent: 0, months: 12 })).toBe(500);
  });

  it('applies interest before each contribution', () => {
    // 1000 at 1% monthly -> 1010, then +100 = 1110 after month 1.
    expect(futureValue({ current: 1000, monthly: 100, annualRatePercent: 12, months: 1 })).toBe(1110);
    expect(futureValue({ current: 1000, monthly: 0, annualRatePercent: 12, months: 2 })).toBe(1020.1);
  });

  it('returns the starting balance for zero months', () => {
    expect(futureValue({ current: 750, monthly: 100, annualRatePercent: 5, months: 0 })).toBe(750);
  });

  it('rejects negative amounts and fractional months', () => {
    expect(() => futureValue({ current: -1, monthly: 0, annualRatePercent: 0, months: 1 })).toThrow();
    expect(() => futureValue({ current: 0, monthly: 0, annualRatePercent: 0, months: 1.5 })).toThrow();
  });
});

describe('monthsToGoal', () => {
  it('returns 0 when the target is already met', () => {
    expect(monthsToGoal({ current: 5000, monthly: 0, annualRatePercent: 0, target: 5000 })).toBe(0);
    expect(monthsToGoal({ current: 6000, monthly: 0, annualRatePercent: 0, target: 5000 })).toBe(0);
  });

  it('counts plain contribution months with no interest', () => {
    expect(monthsToGoal({ current: 0, monthly: 250, annualRatePercent: 0, target: 1000 })).toBe(4);
    expect(monthsToGoal({ current: 100, monthly: 250, annualRatePercent: 0, target: 1000 })).toBe(4);
  });

  it('interest alone can close a small gap', () => {
    // 1000 at 12% annual (1% monthly): 1010 after month 1.
    expect(monthsToGoal({ current: 1000, monthly: 0, annualRatePercent: 12, target: 1005 })).toBe(1);
  });

  it('returns null when the goal is unreachable', () => {
    expect(monthsToGoal({ current: 100, monthly: 0, annualRatePercent: 0, target: 1000 })).toBeNull();
  });

  it('agrees with futureValue at the returned month', () => {
    const input = { current: 200, monthly: 150, annualRatePercent: 4, target: 3000 };
    const months = monthsToGoal(input);
    expect(futureValue({ ...input, months })).toBeGreaterThanOrEqual(3000);
    expect(futureValue({ ...input, months: months - 1 })).toBeLessThan(3000);
  });
});

describe('progressPercent', () => {
  it('floors the percentage and caps at 100', () => {
    expect(progressPercent(250, 1000)).toBe(25);
    expect(progressPercent(333, 1000)).toBe(33);
    expect(progressPercent(1000, 1000)).toBe(100);
    expect(progressPercent(1500, 1000)).toBe(100);
    expect(progressPercent(0, 1000)).toBe(0);
  });
});

describe('planSavings', () => {
  it('summarises a reachable plan with no interest', () => {
    const plan = planSavings({ current: 1000, monthly: 500, annualRatePercent: 0, target: 4000 });
    expect(plan.months).toBe(6);
    expect(plan.finalBalance).toBe(4000);
    expect(plan.totalContributed).toBe(4000);
    expect(plan.interestEarned).toBe(0);
    expect(plan.progress).toBe(25);
  });

  it('splits the final balance into contributions and interest', () => {
    const plan = planSavings({ current: 1000, monthly: 0, annualRatePercent: 12, target: 1010 });
    expect(plan.months).toBe(1);
    expect(plan.totalContributed).toBe(1000);
    expect(plan.interestEarned).toBe(10);
  });

  it('reports an unreachable plan without inventing figures', () => {
    const plan = planSavings({ current: 100, monthly: 0, annualRatePercent: 0, target: 9000 });
    expect(plan.months).toBeNull();
    expect(plan.finalBalance).toBeNull();
    expect(plan.yearly).toEqual([]);
  });

  it('builds year-end balances plus a final partial-year row', () => {
    const plan = planSavings({ current: 0, monthly: 100, annualRatePercent: 0, target: 1500 });
    expect(plan.months).toBe(15);
    expect(plan.yearly).toEqual([
      { year: 1, balance: 1200 },
      { year: null, balance: 1500 },
    ]);
  });
});

describe('formatMonths', () => {
  it('formats months as years and months', () => {
    expect(formatMonths(0)).toBe('Already there');
    expect(formatMonths(1)).toBe('1 month');
    expect(formatMonths(12)).toBe('1 year');
    expect(formatMonths(25)).toBe('2 years 1 month');
  });
});

describe('formatMoney', () => {
  it('formats with commas and two decimals', () => {
    expect(formatMoney(4000)).toBe('$4,000.00');
    expect(formatMoney(1234567.5)).toBe('$1,234,567.50');
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(-250.5)).toBe('-$250.50');
  });
});

describe('parseAmount', () => {
  it('parses plain, comma and dollar-prefixed amounts', () => {
    expect(parseAmount('1200')).toBe(1200);
    expect(parseAmount('1,200.50')).toBe(1200.5);
    expect(parseAmount('$300')).toBe(300);
    expect(parseAmount(' 42.5 ')).toBe(42.5);
  });

  it('returns null for invalid input', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('-10')).toBeNull();
    expect(parseAmount('1.234')).toBeNull();
    expect(parseAmount(100)).toBeNull();
  });
});
