import { afterEach, expect, it, vi } from 'vitest';
import { BEAVER_NAMES } from '@/config/names';
import { getRandomBeaverName } from '@/utils/beaverNames';

afterEach(() => vi.restoreAllMocks());

it('can select the first and last names in the list', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(1 - Number.EPSILON);

    expect(getRandomBeaverName()).toBe(BEAVER_NAMES[0]);
    expect(getRandomBeaverName()).toBe(BEAVER_NAMES.at(-1));
});
