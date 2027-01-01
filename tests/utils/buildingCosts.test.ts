import { expect, it } from 'vitest';
import { berryFieldCost, protectionCost } from '@/utils/buildingCosts';

it('computes each exponential price from the unrounded base', () => {
  expect([0, 5, 11, 19].map(owned => berryFieldCost(owned))).toEqual([10, 22, 61, 232]);
  expect(Array.from({ length: 10 }, (_, n) => protectionCost(n)))
    .toEqual([7.5, 8.75, 10, 12.5, 13.75, 16.25, 17.5, 20, 23.75, 27.5]);
});
