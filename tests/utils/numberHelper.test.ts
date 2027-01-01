import { describe, it, expect } from 'vitest';
import { formatBalance, formatPercent, formatResource } from '@/utils/numberHelper';

describe('numberHelper', () => {
  describe('formatResource', () => {
    it('formats integers to 2 decimal places', () => {
      expect(formatResource(10)).toBe('10.00');
    });

    it('formats floats to 2 decimal places', () => {
      expect(formatResource(10.123)).toBe('10.12');
      expect(formatResource(10.126)).toBe('10.13');
    });

    it('handles zero', () => {
      expect(formatResource(0)).toBe('0.00');
    });

    it('handles negative numbers', () => {
      expect(formatResource(-5.5)).toBe('-5.50');
    });
  });
});

it('distinguishes affordable balances from rounded purchase thresholds', () => {
  expect(formatBalance(99.999)).toBe('<100.00');
  expect(formatBalance(100)).toBe('100.00');
  expect(formatBalance(10.126)).toBe('10.13');
});

it('rounds fractional health without showing a living beaver as dead or fully healed', () => {
  expect(formatPercent(0)).toBe('0%');
  expect(formatPercent(0.001)).toBe('<0.01%');
  expect(formatPercent(99.632352941)).toBe('99.63%');
  expect(formatPercent(99.999)).toBe('>99.99%');
  expect(formatPercent(100)).toBe('100%');
});
