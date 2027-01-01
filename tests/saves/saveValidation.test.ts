import { expect, it, vi } from 'vitest';
import { readSave } from '@/saves/saveValidation';

it.each([
  [{ workshop: true }, true, 0, false],
  [{ workshop: true, protectedFields: 3 }, true, 3, false],
  [{ workshop: true, protectedFields: -1 }, true, 0, true],
  [{ workshop: 'true', protectedFields: 3 }, false, 0, true],
  [{ workshop: false, protectedFields: 0 }, false, 0, false],
] as const)('restores project data safely from %j', (state, workshop, protectedFields, damaged) => {
  const report = vi.fn();
  const raw = JSON.stringify({ state: { ...state, reset: 'invalid' } });
  expect(readSave('project-storage', raw, report)?.state).toEqual({ workshop, protectedFields, survey: null, sawmill: 0, science: 0, stored: 0, irrigation: false, storage: false });
  expect(report).toHaveBeenCalledTimes(Number(damaged));
});

it('keeps digger assignments when restoring a healthy roster', () => {
  const report = vi.fn();
  const state = { beavers: [{ name: 'Ash', age: 2, health: 100, birthday: 0, job: 'mudDigger' }] };
  expect(readSave('beaver-storage', JSON.stringify({ state }), report)?.state).toEqual(state);
  expect(report).not.toHaveBeenCalled();
});

it.each([
  [{ survey: 100, science: 7.5, irrigation: true, storage: true, stored: 1200 }, 7.5, 1200, false],
  [{ survey: 100, science: -1, irrigation: 'yes', storage: false, stored: 40 }, 0, 0, true],
  [{ survey: 100, storage: true, stored: 2001 }, 0, 0, true],
  [{ survey: 101, storage: true, stored: 20 }, 0, 0, true],
] as const)('checks survey and research data %j', (values, science, stored, damaged) => {
  const report = vi.fn();
  const raw = JSON.stringify({ state: { workshop: true, ...values } });
  expect(readSave('project-storage', raw, report)?.state).toMatchObject({ science, stored });
  expect(report.mock.calls.length > 0).toBe(damaged);
});

it.each([0, 1, 3, -1, 1.5, 4])('validates sawmill level %i', sawmill => {
  const report = vi.fn();
  const raw = JSON.stringify({ state: { workshop: true, survey: 100, sawmill } });
  const valid = [0, 1, 3].includes(sawmill);
  expect(readSave('project-storage', raw, report)?.state).toMatchObject({ sawmill: valid ? sawmill : 0 });
  expect(report).toHaveBeenCalledTimes(valid ? 0 : 1);
});

it('restores valid storage counts without hydrating invalid levels or actions', () => {
  const report = vi.fn();
  const raw = JSON.stringify({ state: {
    buildings: { berries: 2, wood: 1.5, mud: -1, science: 9999 }, reset: 'invalid',
  } });
  expect(readSave('capacity-storage', raw, report)?.state).toEqual({
    buildings: { berries: 2, wood: 0, mud: 0, science: 0 },
  });
  expect(report).toHaveBeenCalled();
});
