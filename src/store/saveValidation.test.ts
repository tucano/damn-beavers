import { expect, it, vi } from 'vitest';
import { readSave } from './saveValidation';

it.each([
  [{ workshop: true }, true, 0, false],
  [{ workshop: true, protectedFields: 3 }, true, 3, false],
  [{ workshop: true, protectedFields: -1 }, true, 0, true],
  [{ workshop: 'true', protectedFields: 3 }, false, 0, true],
  [{ workshop: false, protectedFields: 0 }, false, 0, false],
] as const)('restores project data safely from %j', (state, workshop, protectedFields, damaged) => {
  const report = vi.fn();
  const raw = JSON.stringify({ state: { ...state, reset: 'invalid' } });
  expect(readSave('project-storage', raw, report)?.state).toEqual({ workshop, protectedFields, survey: null });
  expect(report).toHaveBeenCalledTimes(Number(damaged));
});

it('keeps digger assignments when restoring a healthy roster', () => {
  const report = vi.fn();
  const state = { beavers: [{ name: 'Ash', age: 2, health: 100, birthday: 0, job: 'mudDigger' }] };
  expect(readSave('beaver-storage', JSON.stringify({ state }), report)?.state).toEqual(state);
  expect(report).not.toHaveBeenCalled();
});
