import { afterEach, expect, it, vi } from 'vitest';
import { BEAVER_NAMES } from '@/config/names';
import { getRandomBeaverName } from '@/utils/beaverNames';

afterEach(() => vi.restoreAllMocks());

it('provides 10,100 unique beaver names', () => {
    expect(BEAVER_NAMES).toHaveLength(10_100);
    expect(new Set(BEAVER_NAMES).size).toBe(BEAVER_NAMES.length);
});

it('can select the first and last names in the list', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(1 - Number.EPSILON);

    expect(getRandomBeaverName()).toBe(BEAVER_NAMES[0]);
    expect(getRandomBeaverName()).toBe(BEAVER_NAMES.at(-1));
});
