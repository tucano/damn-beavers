import { beforeEach, expect, it } from 'vitest';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { getCapacity, useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { useProjectStore } from '@/store/projectStore';
import { TICKS_PER_DAY, SURVEY_WORK } from '@/config/game';

function setup() {
  useTimeStore.getState().reset();
  useProjectStore.getState().reset();
  useProjectStore.setState({ workshop: true, survey: SURVEY_WORK });
  useBerryBushStore.setState({ berryBushes: 6 });
  useBerryStore.setState({ berries: 0 });
  useWoodStore.getState().reset();
  useMudStore.getState().reset();
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(4);
}
beforeEach(setup);

it('feeds four residents for winter with two irrigators or enough berry stocks', () => {
  useBerryBushStore.setState({ berryBushes: 7 });
  useProjectStore.setState({ irrigation: true, irrigatedBushes: 6 });
  useBeaverStore.getState().assignJob('irrigator', 2);
  useTimeStore.getState().advanceDays(100);
  expect(useBerryStore.getState().berries).toBeCloseTo(295);
  expect(useBeaverStore.getState().beavers.every(b => b.health === 100)).toBe(true);
  setup();
  useBerryStore.setState({ berries: 1910 });
  useTimeStore.getState().advanceDays(100);
  expect(useBerryStore.getState().berries).toBeCloseTo(0);
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([100, 100, 100, 100]);
});

it.each([100, 200, 300, 400])('matches research and irrigation across day %i', boundary => {
  function run(mode: 'tick' | 'jump' | 'offline') {
    setup();
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY });
    useProjectStore.setState({ irrigation: true });
    useBerryStore.setState({ berries: 20 });
    useWoodStore.setState({ wood: 2 });
    useMudStore.setState({ mud: 1 });
    useBeaverStore.getState().assignJob('irrigator', 1);
    useBeaverStore.getState().assignJob('researcher', 2);
    const clock = useTimeStore.getState();
    if (mode === 'jump') clock.advanceDays(2);
    else if (mode === 'tick') for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    else {
      useTimeStore.setState({ offlineDays: 2 });
      clock.resolveAbsence(true);
    }
    const { science, irrigatedBushes } = useProjectStore.getState();
    expect(science).toBe(5);
    expect(irrigatedBushes).toBe(1);
    return [irrigatedBushes, useBerryStore.getState().berries, useWoodStore.getState().wood, useMudStore.getState().mud];
  }
  const individual = run('tick');
  expect(run('jump')).toEqual(individual);
  expect(run('offline')).toEqual(individual);
});

it('uses wood in proportion to the mud collected and stops when the mud pit is full', () => {
  useBeaverStore.getState().assignJob('mudDigger', 1);
  const clock = useTimeStore.getState();
  useWoodStore.setState({ wood: 0.005 });
  clock.advanceTicks(2);
  expect(useMudStore.getState().mud).toBeCloseTo(0.0625, 10);
  expect(useWoodStore.getState().wood).toBe(0);

  const limit = getCapacity('mud');
  useMudStore.setState({ mud: limit - 0.0625 });
  useWoodStore.setState({ wood: 1 });
  clock.advanceTicks(2);
  expect(useMudStore.getState().mud).toBe(limit);
  expect(useWoodStore.getState().wood).toBeCloseTo(0.995, 10);
});

it('builds only funded irrigation for assigned workers and keeps installations after reassignment', () => {
  const clock = useTimeStore.getState();
  const colony = useBeaverStore.getState();
  useProjectStore.setState({ irrigation: true });
  useBerryStore.setState({ berries: 100 });
  useWoodStore.setState({ wood: 7 });
  useMudStore.setState({ mud: 2 });
  colony.assignJob('irrigator', 1);
  clock.tick();
  expect(useProjectStore.getState().irrigatedBushes).toBe(2);
  expect(useWoodStore.getState().wood).toBe(3);
  expect(useMudStore.getState().mud).toBe(0);
  expect(useBerryStore.getState().berries).toBeCloseTo(100 + 1.89 - 3.8, 10);

  clock.tick();
  expect(useWoodStore.getState().wood).toBe(3);
  expect(useBerryStore.getState().berries).toBeCloseTo(100 + 2 * (1.89 - 3.8) + 0.63, 10);
  useMudStore.setState({ mud: 5 });
  clock.tick();
  expect(useProjectStore.getState().irrigatedBushes).toBe(3);
  expect(useWoodStore.getState().wood).toBe(1);
  expect(useMudStore.getState().mud).toBe(4);
  const before = useBerryStore.getState().berries;
  colony.unassignJob('irrigator', 1);
  clock.tick();
  expect(useBerryStore.getState().berries).toBeCloseTo(before + 1.89 - 3.8, 10);
  colony.assignJob('irrigator', 1);
  clock.tick();
  expect(useProjectStore.getState().irrigatedBushes).toBe(3);
  expect(useWoodStore.getState().wood).toBe(1);
  expect(useMudStore.getState().mud).toBe(4);
  expect(useBerryStore.getState().berries).toBeCloseTo(before + 2 * (1.89 - 3.8) + 0.945, 10);
});
