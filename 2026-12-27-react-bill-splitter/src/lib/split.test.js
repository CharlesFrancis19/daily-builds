import { describe, expect, it } from 'vitest';
import { formatMoney, parseDollarsToCents, splitBill, splitEvenly, tipCentsFor } from './split.js';

describe('tipCentsFor', () => {
  it('calculates a percentage tip rounded to the nearest cent', () => {
    expect(tipCentsFor(5000, 10)).toBe(500);
    expect(tipCentsFor(4321, 15)).toBe(648);
  });

  it('allows a zero tip', () => {
    expect(tipCentsFor(5000, 0)).toBe(0);
  });

  it('rejects negative totals and out-of-range tips', () => {
    expect(() => tipCentsFor(-1, 10)).toThrow();
    expect(() => tipCentsFor(5000, 101)).toThrow();
    expect(() => tipCentsFor(5000, -5)).toThrow();
  });
});

describe('splitEvenly', () => {
  it('splits an even amount into equal shares', () => {
    expect(splitEvenly(9000, 3)).toEqual([3000, 3000, 3000]);
  });

  it('hands leftover cents one each to the first shares', () => {
    expect(splitEvenly(1000, 3)).toEqual([334, 333, 333]);
    expect(splitEvenly(101, 4)).toEqual([26, 25, 25, 25]);
  });

  it('shares always sum back to the original amount', () => {
    for (const [amount, people] of [[1, 7], [9999, 6], [12345, 11], [0, 4]]) {
      const shares = splitEvenly(amount, people);
      expect(shares).toHaveLength(people);
      expect(shares.reduce((a, b) => a + b, 0)).toBe(amount);
    }
  });

  it('gives a single person the whole amount', () => {
    expect(splitEvenly(4250, 1)).toEqual([4250]);
  });

  it('rejects zero people and fractional cents', () => {
    expect(() => splitEvenly(1000, 0)).toThrow();
    expect(() => splitEvenly(1000, 2.5)).toThrow();
    expect(() => splitEvenly(10.5, 2)).toThrow();
  });
});

describe('splitBill', () => {
  it('adds the tip before splitting', () => {
    const result = splitBill({ totalCents: 6000, tipPercent: 10, people: 3 });
    expect(result.tipCents).toBe(600);
    expect(result.grandTotalCents).toBe(6600);
    expect(result.shares).toEqual([2200, 2200, 2200]);
  });

  it('defaults to no tip', () => {
    const result = splitBill({ totalCents: 3000, people: 2 });
    expect(result.tipCents).toBe(0);
    expect(result.shares).toEqual([1500, 1500]);
  });
});

describe('formatMoney', () => {
  it('formats cents as dollars', () => {
    expect(formatMoney(2200)).toBe('$22.00');
    expect(formatMoney(5)).toBe('$0.05');
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(-150)).toBe('-$1.50');
  });
});

describe('parseDollarsToCents', () => {
  it('parses whole and decimal amounts', () => {
    expect(parseDollarsToCents('42')).toBe(4200);
    expect(parseDollarsToCents('42.5')).toBe(4250);
    expect(parseDollarsToCents('42.50')).toBe(4250);
    expect(parseDollarsToCents('$7.05')).toBe(705);
    expect(parseDollarsToCents(' 12.30 ')).toBe(1230);
  });

  it('returns null for invalid input', () => {
    expect(parseDollarsToCents('')).toBeNull();
    expect(parseDollarsToCents('abc')).toBeNull();
    expect(parseDollarsToCents('-5')).toBeNull();
    expect(parseDollarsToCents('1.234')).toBeNull();
    expect(parseDollarsToCents(42)).toBeNull();
  });
});
