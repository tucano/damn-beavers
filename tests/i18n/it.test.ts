import { expect, it } from 'vitest';
import { formatBeaverAge, formatGameTime } from '@/utils/gameTimeHelper';
import { it as italian } from '@/i18n/it';

it('localizes dates and ages at season and year boundaries', () => {
  expect(formatGameTime(100, italian)).toBe('Anno 1 - Primavera - Giorno 1');
  expect(formatGameTime(400, italian)).toBe('Anno 2 - Inverno - Giorno 1');
  expect(formatBeaverAge(401, italian)).toBe('1 anno e 1 giorno');
  expect(formatBeaverAge(802, italian)).toBe('2 anni e 2 giorni');
});

it('preserves precision and near-threshold warnings', () => {
  expect(italian.formatRate(1.575)).toBe('1,575');
  expect(italian.formatBalance(9.999)).toBe('<10,00');
  expect(italian.formatPercent(99.999)).toBe('>99,99%');
});

it('translates saved events while preserving names and unknown entries', () => {
  expect(italian.log('Beaver Ash dies for starvation')).toBe('Il castoro Ash è morto di fame');
  expect(italian.log('A new beaver has joined the colony!')).toContain('nuovo castoro');
  expect(italian.log('Custom event')).toBe('Custom event');
});
