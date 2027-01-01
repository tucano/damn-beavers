import { useProjectStore } from '@/store/useProjectStore';
import { useLogStore } from '@/store/useLogStore';
import { useMudStore } from '@/store/useMudStore';
import { afterEach, expect, it, vi } from 'vitest';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useWoodStore } from '@/store/useWoodStore';
import { DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';

afterEach(() => { vi.restoreAllMocks(); });

function simulate(start: number, days: number, jump: boolean, lodges = 0) {
  useTimeStore.setState({ ticks: start * TICKS_PER_DAY, days: start });
  useLodgeStore.setState({ lodges });
  useBerryFieldStore.setState({ berryFields: 6 });
  useBerryStore.setState({ berries: 0 });
  useWoodStore.setState({ wood: 0 });
  useBeaverStore.getState().setBeavers([
    { name: 'Ash', age: 0, birthday: start, health: 100, job: 'woodGnawer' },
  ]);
  const clock = useTimeStore.getState();
  if (jump) clock.increaseDays(days);
  else for (let i = 0; i < days * TICKS_PER_DAY; i++) clock.tick();
  return {
    beavers: useBeaverStore.getState().beavers,
    berries: useBerryStore.getState().berries,
    wood: useWoodStore.getState().wood,
    days: useTimeStore.getState().days,
  };
}

it('matches ten winter ticks with no food in reserve', () => {
  expect(simulate(0, 1, true)).toEqual(simulate(0, 1, false));
});

it.each([WINTER_DAYS, DAYS_IN_YEAR])('matches individual ticks across day %i', boundary => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const result = simulate(boundary - 1, 2, true, 1);
  expect(result).toEqual(simulate(boundary - 1, 2, false, 1));
  expect(result.beavers[1]).toMatchObject({ birthday: boundary - 1, age: 2 });
});

it('dates arrivals from the simulated day, even on a five-day jump', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const result = simulate(WINTER_DAYS, 5, true, 1);
  expect(result.beavers[1]).toMatchObject({ birthday: WINTER_DAYS, age: 5 });
});

it('feeds a full lodge through the first year with six fields and no reserves', () => {
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(2);
  useBerryStore.getState().reset();
  useBerryFieldStore.setState({ berryFields: 6 });
  useTimeStore.getState().increaseDays(DAYS_IN_YEAR);
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([100, 100]);
});

it('allows twenty days to find food before a healthy beaver dies', () => {
  useLodgeStore.getState().reset();
  useBerryFieldStore.getState().reset();
  useBerryStore.getState().reset();
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(1);
  useTimeStore.getState().increaseDays(19);
  expect(useBeaverStore.getState().beavers[0].health).toBe(5);
  useTimeStore.getState().increaseDays(1);
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
});

it('credits a full final winter day before applying the spring yield', () => {
  useLodgeStore.getState().reset();
  useBeaverStore.getState().reset();
  useTimeStore.setState({ days: WINTER_DAYS - 1, ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY });
  useBerryStore.getState().reset();
  useBerryFieldStore.setState({ berryFields: 1 });
  useTimeStore.getState().increaseDays(1);
  expect(useBerryStore.getState().berries).toBeCloseTo(3.15);
  useTimeStore.getState().increaseDays(1);
  expect(useBerryStore.getState().berries).toBeCloseTo(3.15 + 9.45);
});

it.each([100, 200, 300, 400])('matches accelerated batches with single ticks across day %i', boundary => {
  function run(batch: boolean) {
    const ticks = boundary * TICKS_PER_DAY - 7;
    useTimeStore.setState({ ticks, days: boundary - 1 });
    useLodgeStore.getState().reset();
    useBerryFieldStore.setState({ berryFields: 2 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().setBeavers([
      { name: 'Ash', age: 8, birthday: boundary - 9, health: 100, job: 'woodGnawer' },
      { name: 'Fir', age: 3, birthday: boundary - 4, health: 1 },
    ]);
    const clock = useTimeStore.getState();
    if (batch) clock.advanceTicks(23);
    else for (let i = 0; i < 23; i++) clock.tick();
    return {
      ticks: useTimeStore.getState().ticks,
      days: useTimeStore.getState().days,
      berries: useBerryStore.getState().berries,
      wood: useWoodStore.getState().wood,
      beavers: useBeaverStore.getState().beavers,
    };
  }
  expect(run(true)).toEqual(run(false));
});

it('matches a day jump when starvation delays a replacement until the next full meal', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  function run(jump: boolean) {
    useTimeStore.getState().reset();
    useLodgeStore.setState({ lodges: 1 });
    useBerryFieldStore.setState({ berryFields: 5 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().setBeavers([
      { name: 'Ash', age: 0, birthday: 0, health: 100 },
      { name: 'Fir', age: 0, birthday: 0, health: 0.03, job: 'woodGnawer' },
    ]);
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(1);
    else for (let i = 0; i < TICKS_PER_DAY; i++) clock.tick();
    return {
      beavers: useBeaverStore.getState().beavers,
      wood: useWoodStore.getState().wood,
      berries: useBerryStore.getState().berries,
    };
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result.wood).toBe(0);
  // The lone survivor heals on tick two and keeps 0.725 berries.
  // Eight meals for two consume that surplus before the final shortage.
  const damage = 0.5 * (8 * (1.7 - 1.575) - 0.725) / 1.7;
  expect(result.beavers[0].health).toBeCloseTo(100 - damage, 10);
  expect(result.beavers[1]).toMatchObject({ birthday: 0, age: 1 });
  expect(result.beavers[1].health).toBeCloseTo(100 - damage, 10);
});

it.each([
  [0, -0.5, 0],
  [0.425, -0.375, 0],
  [0.85, -0.25, 0],
  [1.275, -0.125, 0],
  [1.7, 0.05, 0],
  [2.7, 0.05, 1],
])('shares %s berries equally regardless of roster order, health or job', (food, healthChange, leftover) => {
  const roster = [
    { name: 'Ash', age: 1, birthday: 0, health: 100, job: 'woodGnawer' },
    { name: 'Fir', age: 1, birthday: 0, health: 42 },
  ];
  for (const order of [roster, [...roster].reverse()]) {
    useTimeStore.getState().reset();
    useLodgeStore.getState().reset();
    useBerryFieldStore.getState().reset();
    useBerryStore.setState({ berries: food });
    useBeaverStore.getState().setBeavers(order);
    useTimeStore.getState().tick();
    expect(useBerryStore.getState().berries).toBeCloseTo(leftover, 10);
    const survivors = useBeaverStore.getState().beavers;
    expect(survivors).toHaveLength(2);
    for (const beaver of survivors) {
      const initial = beaver.name === 'Ash' ? 100 : 42;
      expect(beaver.health).toBeCloseTo(Math.min(100, initial + healthChange), 10);
    }
  }
});

it('matches a jump from winter shortage into spring recovery', () => {
  function run(jump: boolean) {
    useTimeStore.setState({ ticks: (WINTER_DAYS - 2) * TICKS_PER_DAY, days: WINTER_DAYS - 2 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryFieldStore.setState({ berryFields: 5 });
    useBerryStore.setState({ berries: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(3);
    else for (let i = 0; i < 3 * TICKS_PER_DAY; i++) clock.tick();
    return {
      berries: useBerryStore.getState().berries,
      health: useBeaverStore.getState().beavers.map(b => b.health),
    };
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result.berries).toBeCloseTo(30.25);
  expect(result.health).toHaveLength(2);
  for (const health of result.health) expect(health).toBeCloseTo(99.764705882, 8);
});

it('applies the same lethal half-ration to all workers before production', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryFieldStore.getState().reset();
  useBerryStore.setState({ berries: 0.85 });
  useWoodStore.setState({ wood: 0 });
  useBeaverStore.getState().setBeavers(['Ash', 'Fir'].map(name => ({
    name, birthday: 0, age: 0, health: 0.25, job: 'woodGnawer',
  })));
  useTimeStore.getState().tick();
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
  expect(useWoodStore.getState().wood).toBe(0);
  expect(useBerryStore.getState().berries).toBe(0);
});

it('heals gradually from stored meals, stops on a short ration and resumes without extra food', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryFieldStore.getState().reset();
  useBeaverStore.getState().setBeavers([
    { name: 'Ash', age: 0, birthday: 0, health: 50, job: 'woodGnawer' },
    { name: 'Fir', age: 0, birthday: 0, health: 50 },
  ]);
  const clock = useTimeStore.getState();
  const health = () => useBeaverStore.getState().beavers.map(b => b.health);
  useBerryStore.setState({ berries: 2.55 });
  clock.tick();
  expect(health()).toEqual([50.05, 50.05]);
  expect(useBerryStore.getState().berries).toBeCloseTo(0.85);
  clock.tick();
  expect(health()).toEqual([49.8, 49.8]);
  expect(useBerryStore.getState().berries).toBe(0);
  useBerryStore.setState({ berries: 17 });
  clock.increaseDays(1);
  for (const value of health()) expect(value).toBeCloseTo(50.3, 10);
  expect(useBerryStore.getState().berries).toBeCloseTo(0);
});

it('caps recovery exactly at full health and leaves healthy beavers unchanged', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryFieldStore.getState().reset();
  useBerryStore.setState({ berries: 100 });
  useBeaverStore.getState().setBeavers([99.98, 99.5, 100].map(health => ({
    name: 'Ash', age: 0, birthday: 0, health,
  })));
  const clock = useTimeStore.getState();
  clock.tick();
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([100, 99.55, 100]);
  clock.advanceTicks(TICKS_PER_DAY - 1);
  const roster = useBeaverStore.getState().beavers;
  expect(roster.map(b => b.health)).toEqual([100, 100, 100]);
  clock.tick();
  expect(useBeaverStore.getState().beavers).toBe(roster);
});

it.each([100, 200, 300, 400])('matches protected crops and jobs across day %i', boundary => {
  function run(jump: boolean) {
    useProjectStore.setState({ workshop: true, protectedFields: 1 });
    useMudStore.getState().reset();
    useWoodStore.getState().reset();
    useBerryStore.getState().reset();
    useLodgeStore.setState({ lodges: 1 });
    useBerryFieldStore.setState({ berryFields: 6 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('woodGnawer', 1);
    useBeaverStore.getState().assignJob('mudDigger', 1);
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY });
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    return [useBerryStore.getState().berries, useWoodStore.getState().wood, useMudStore.getState().mud];
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result[1]).toBeCloseTo(0.72);
  expect(result[2]).toBe(2.5);
  if (boundary === 100) expect(result[0]).toBeCloseTo(22.05 + 56.7 - 34);
  useProjectStore.getState().reset();
});

it('waits through incomplete meals and welcomes a resident on spring recovery', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  function run(jump: boolean) {
    useTimeStore.setState({ ticks: 990, days: 99 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryFieldStore.setState({ berryFields: 2 });
    useBerryStore.setState({ berries: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(1);
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(1);
    else for (let i = 0; i < TICKS_PER_DAY; i++) clock.tick();
    expect(useBeaverStore.getState().beavers).toHaveLength(1);
    clock.tick();
    return useBeaverStore.getState().beavers.map(({ age, health, birthday }) => ({ age, health, birthday }));
  }
  const result = run(true);
  expect(result).toHaveLength(2);
  expect(result[1].birthday).toBe(100);
  expect(result).toEqual(run(false));
});

it('does not refill an empty lodge after starvation without food', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  useLodgeStore.setState({ lodges: 1 });
  useBerryFieldStore.setState({ berryFields: 0 });
  useBerryStore.setState({ berries: 0 });
  useBeaverStore.getState().setBeavers([{ name: 'Ash', health: 0.1, birthday: 0, age: 1 }]);
  useLogStore.getState().reset();
  useTimeStore.getState().increaseDays(2);
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
  expect(useLogStore.getState().logs.map(entry => entry.type)).toEqual(['error']);
});

it('completes a survey once across a season change and releases surviving workers', () => {
  function run(jump: boolean) {
    useProjectStore.setState({ workshop: true, survey: 78 });
    useTimeStore.setState({ ticks: 990, days: 99 });
    useBerryFieldStore.setState({ berryFields: 6 });
    useLodgeStore.setState({ lodges: 1 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('surveyor', 2);
    useLogStore.getState().reset();
    if (jump) useTimeStore.getState().increaseDays(2);
    else for (let i = 0; i < 20; i++) useTimeStore.getState().tick();
    expect(useProjectStore.getState().survey).toBe(100);
    expect(useLogStore.getState().logs).toHaveLength(1);
    expect(useBeaverStore.getState().beavers.every(b => !b.job)).toBe(true);
  }
  run(false);
  run(true);
  useProjectStore.getState().reset();
});

it.each([400, 800])('applies harsh winter after the last autumn tick at day %i, including catch-up', boundary => {
  function run(mode: 'tick' | 'jump' | 'offline') {
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY, isPaused: false });
    useProjectStore.getState().reset();
    useProjectStore.setState({ workshop: true, survey: 100, sawmill: 3, protectedFields: 1 });
    useBerryFieldStore.setState({ berryFields: 3 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('woodGnawer', 2);
    const clock = useTimeStore.getState();
    if (mode === 'tick') {
      for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    } else if (mode === 'jump') clock.increaseDays(2);
    else {
      useTimeStore.setState({ offlineDays: 2 });
      clock.resolveAbsence(true);
    }
    return {
      berries: useBerryStore.getState().berries, wood: useWoodStore.getState().wood,
      health: useBeaverStore.getState().beavers.map(b => b.health),
    };
  }
  const result = run('tick');
  expect(run('jump')).toEqual(result);
  expect(run('offline')).toEqual(result);
  expect(result.wood).toBeCloseTo(4.86);
  expect(result.berries).toBe(0);
  for (const hp of result.health) expect(hp).toBeCloseTo(100 - 5 * (34 - 18.9 - 9.45) / 17);
});

it('limits each tick before a harsh winter and preserves a legacy surplus without growing it', () => {
  function run(jump: boolean) {
    const start = DAYS_IN_YEAR - 1;
    useTimeStore.setState({ ticks: start * TICKS_PER_DAY, days: start });
    useLodgeStore.setState({ lodges: 2 });
    useProjectStore.getState().reset();
    useProjectStore.setState({ workshop: true, survey: 100, science: 49.9 });
    useBerryStore.setState({ berries: 999 });
    useWoodStore.setState({ wood: 120 });
    useMudStore.setState({ mud: 24.9 });
    useBerryFieldStore.setState({ berryFields: 6 });
    useBeaverStore.getState().setBeavers(['researcher', 'woodGnawer', 'mudDigger', 'woodGnawer'].map(job =>
      ({ name: job, age: 0, birthday: start, health: 100, job })));
    const clock = useTimeStore.getState();
    if (jump) clock.increaseDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    return {
      berries: useBerryStore.getState().berries, wood: useWoodStore.getState().wood,
      mud: useMudStore.getState().mud, science: useProjectStore.getState().science,
    };
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result).toMatchObject({ wood: 120, mud: 25, science: 50 });
  expect(result.berries).toBeCloseTo(1000 + 6 * 1.575 - 34);
});
