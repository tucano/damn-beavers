import { useProjectStore } from '@/store/projectStore';
import { useLogStore } from '@/store/logStore';
import { buildStorage, getCapacity, useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { afterEach, expect, it, vi } from 'vitest';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useTimeStore } from '@/store/timeStore';
import { useLodgeStore } from '@/store/lodgeStore';
import type { Beaver } from '@/types/beaver';
import {
  BERRY_CAPACITY, BERRY_CONSUMPTION_PER_TICK, DAYS_IN_YEAR, HEALTH_RECOVERY_PER_TICK, MAX_BEAVER_HEALTH,
  DEFAULT_GAME_CONFIG, MUD_CAPACITY, MUD_PER_TICK, SAWMILL_LEVELS, SCIENCE_CAPACITY, SPRING_DAYS, STARVATION_DAMAGE_PER_TICK,
  SUMMER_DAYS, SURVEY_WORK, TICKS_PER_DAY, WINTER_DAYS, WOOD_CAPACITY,
} from '@/config/game';
import { berryHarvestPerTick } from '@/utils/food';
import { woodPerTick } from '@/utils/economy';
import { constructionTicks } from '@/utils/construction';

const springEnd = WINTER_DAYS + SPRING_DAYS;
const boundaries = [WINTER_DAYS, springEnd, springEnd + SUMMER_DAYS, DAYS_IN_YEAR];
const meal = 2 * BERRY_CONSUMPTION_PER_TICK;
const lastWinterDay = { ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY, days: WINTER_DAYS - 1 };

afterEach(() => { vi.restoreAllMocks(); });

it('completes parallel construction on the same ticks live, in a jump and offline', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const run = (mode: 'tick' | 'jump' | 'offline') => {
    useTimeStore.getState().reset();
    useTimeStore.setState(lastWinterDay);
    useCapacityStore.getState().reset();
    useLodgeStore.getState().reset();
    useBeaverStore.getState().reset();
    useProjectStore.getState().reset();
    useLogStore.getState().reset();
    useBerryBushStore.setState({ berryBushes: 6 });
    useBerryStore.setState({ berries: BERRY_CAPACITY });
    useWoodStore.setState({ wood: 100 });
    useLodgeStore.getState().buildLodge();
    buildStorage('berries');
    const clock = useTimeStore.getState();
    const days = 4;
    if (mode === 'jump') clock.advanceDays(days);
    else if (mode === 'offline') {
      useTimeStore.setState({ offlineDays: days });
      clock.resolveAbsence(true);
    } else for (let i = 0; i < days * TICKS_PER_DAY; i++) clock.tick();
    return {
      lodges: useLodgeStore.getState().lodges,
      capacity: getCapacity('berries'),
      berries: useBerryStore.getState().berries,
      history: useLogStore.getState().logs.map(({ tick, event }) => ({ tick, event })),
    };
  };
  const live = run('tick');
  expect(run('jump')).toEqual(live);
  expect(run('offline')).toEqual(live);
  expect(live).toMatchObject({ lodges: 1, capacity: 2 * BERRY_CAPACITY });
  expect(live.history).toMatchObject([
    { tick: lastWinterDay.ticks + constructionTicks('lodge') + 2, event: { kind: 'arrival' } },
    { tick: lastWinterDay.ticks + constructionTicks('lodge') + 1, event: { kind: 'arrival' } },
    { tick: lastWinterDay.ticks + constructionTicks('lodge'), event: { item: 'lodge' } },
    { tick: lastWinterDay.ticks + constructionTicks('berries'), event: { item: 'berries' } },
  ]);
  useCapacityStore.getState().reset();
  useLodgeStore.getState().reset();
});

function simulate(start: number, days: number, jump: boolean, lodges = 0) {
  useTimeStore.setState({ ticks: start * TICKS_PER_DAY, days: start });
  useLodgeStore.setState({ lodges });
  useBerryBushStore.setState({ berryBushes: 6 });
  useBerryStore.setState({ berries: 0 });
  useWoodStore.setState({ wood: 0 });
  useBeaverStore.getState().setBeavers([
    { name: 'Ash', age: 0, birthday: start, health: MAX_BEAVER_HEALTH, job: 'woodGnawer' },
  ]);
  const clock = useTimeStore.getState();
  if (jump) clock.advanceDays(days);
  else for (let i = 0; i < days * TICKS_PER_DAY; i++) clock.tick();
  return {
    beavers: useBeaverStore.getState().beavers,
    berries: useBerryStore.getState().berries,
    wood: useWoodStore.getState().wood,
    days: useTimeStore.getState().days,
  };
}

it('matches one day of winter ticks with no food in reserve', () => {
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

it('feeds a full lodge through the first year with six bushes and no reserves', () => {
  useTimeStore.getState().reset();
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(2);
  useBerryStore.getState().reset();
  useBerryBushStore.setState({ berryBushes: 6 });
  useTimeStore.getState().advanceDays(DAYS_IN_YEAR);
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([MAX_BEAVER_HEALTH, MAX_BEAVER_HEALTH]);
});

it('allows twenty days to find food before a healthy beaver dies', () => {
  useLodgeStore.getState().reset();
  useBerryBushStore.getState().reset();
  useBerryStore.getState().reset();
  useBeaverStore.getState().reset();
  useBeaverStore.getState().addBeavers(1);
  useTimeStore.getState().advanceDays(19);
  expect(useBeaverStore.getState().beavers[0].health).toBe(5);
  useTimeStore.getState().advanceDays(1);
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
});

it('credits a full final winter day before applying the spring yield', () => {
  useLodgeStore.getState().reset();
  useBeaverStore.getState().reset();
  useTimeStore.setState({ days: WINTER_DAYS - 1, ticks: (WINTER_DAYS - 1) * TICKS_PER_DAY });
  useBerryStore.getState().reset();
  useBerryBushStore.setState({ berryBushes: 1 });
  useTimeStore.getState().advanceDays(1);
  const winter = berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, WINTER_DAYS - 1) * TICKS_PER_DAY;
  expect(useBerryStore.getState().berries).toBeCloseTo(winter);
  useTimeStore.getState().advanceDays(1);
  expect(useBerryStore.getState().berries).toBeCloseTo(winter + berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, WINTER_DAYS) * TICKS_PER_DAY);
});

it.each(boundaries)('matches accelerated batches with single ticks across day %i', boundary => {
  function run(batch: boolean) {
    const ticks = boundary * TICKS_PER_DAY - 7;
    useTimeStore.setState({ ticks, days: boundary - 1 });
    useLodgeStore.getState().reset();
    useBerryBushStore.setState({ berryBushes: 2 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().setBeavers([
      { name: 'Ash', age: 8, birthday: boundary - 9, health: MAX_BEAVER_HEALTH, job: 'woodGnawer' },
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
    useBerryBushStore.setState({ berryBushes: 5 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().setBeavers([
      { name: 'Ash', age: 0, birthday: 0, health: MAX_BEAVER_HEALTH },
      { name: 'Fir', age: 0, birthday: 0, health: 0.03, job: 'woodGnawer' },
    ]);
    const clock = useTimeStore.getState();
    if (jump) clock.advanceDays(1);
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
  const crop = berryHarvestPerTick({ berryBushes: 5, protectedBushes: 0 }, 0);
  const deficit = (TICKS_PER_DAY - 2) * (meal - crop) - (crop - BERRY_CONSUMPTION_PER_TICK);
  expect(result.beavers[0].health).toBe(MAX_BEAVER_HEALTH);
  expect(result.beavers[1]).toMatchObject({ birthday: 0, age: 1 });
  expect(result.beavers[1].health).toBeCloseTo(MAX_BEAVER_HEALTH - STARVATION_DAMAGE_PER_TICK * deficit / BERRY_CONSUMPTION_PER_TICK, 10);
});

it.each([
  [0, -STARVATION_DAMAGE_PER_TICK, -STARVATION_DAMAGE_PER_TICK, 0],
  [meal / 4, -STARVATION_DAMAGE_PER_TICK / 2, -STARVATION_DAMAGE_PER_TICK, 0],
  [meal / 2, HEALTH_RECOVERY_PER_TICK, -STARVATION_DAMAGE_PER_TICK, 0],
  [meal * 0.75, HEALTH_RECOVERY_PER_TICK, -STARVATION_DAMAGE_PER_TICK / 2, 0],
  [meal, HEALTH_RECOVERY_PER_TICK, HEALTH_RECOVERY_PER_TICK, 0],
  [meal + 1, HEALTH_RECOVERY_PER_TICK, HEALTH_RECOVERY_PER_TICK, 1],
])('feeds in roster order with %s berries', (food, firstChange, secondChange, leftover) => {
  const roster: Beaver[] = [
    { name: 'Ash', age: 1, birthday: 0, health: MAX_BEAVER_HEALTH, job: 'woodGnawer' },
    { name: 'Fir', age: 1, birthday: 0, health: 42 },
  ];
  for (const order of [roster, [...roster].reverse()]) {
    useTimeStore.getState().reset();
    useLodgeStore.getState().reset();
    useBerryBushStore.getState().reset();
    useBerryStore.setState({ berries: food });
    useBeaverStore.getState().setBeavers(order);
    useTimeStore.getState().tick();
    expect(useBerryStore.getState().berries).toBeCloseTo(leftover, 10);
    const survivors = useBeaverStore.getState().beavers;
    expect(survivors).toHaveLength(2);
    for (const [index, beaver] of survivors.entries()) {
      const healthChange = index === 0 ? firstChange : secondChange;
      const initial = beaver.name === 'Ash' ? MAX_BEAVER_HEALTH : 42;
      expect(beaver.health).toBeCloseTo(Math.min(MAX_BEAVER_HEALTH, initial + healthChange), 10);
    }
  }
});

it('matches a jump from winter shortage into spring recovery', () => {
  function run(jump: boolean) {
    useTimeStore.setState({ ticks: (WINTER_DAYS - 2) * TICKS_PER_DAY, days: WINTER_DAYS - 2 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryBushStore.setState({ berryBushes: 5 });
    useBerryStore.setState({ berries: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    const clock = useTimeStore.getState();
    if (jump) clock.advanceDays(3);
    else for (let i = 0; i < 3 * TICKS_PER_DAY; i++) clock.tick();
    return {
      berries: useBerryStore.getState().berries,
      health: useBeaverStore.getState().beavers.map(({ health }) => health),
    };
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  const winterDeficit = meal - berryHarvestPerTick({ berryBushes: 5, protectedBushes: 0 }, 0);
  const damage = 2 * TICKS_PER_DAY * STARVATION_DAMAGE_PER_TICK * winterDeficit / BERRY_CONSUMPTION_PER_TICK;
  const recovery = TICKS_PER_DAY * HEALTH_RECOVERY_PER_TICK;
  expect(result.berries).toBeCloseTo((berryHarvestPerTick({ berryBushes: 5, protectedBushes: 0 }, WINTER_DAYS) - meal) * TICKS_PER_DAY);
  expect(result.health[0]).toBe(MAX_BEAVER_HEALTH);
  expect(result.health[1]).toBeCloseTo(MAX_BEAVER_HEALTH - damage + recovery, 8);
});

it('logs at most one starvation death per tick, starting with the weakest', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryBushStore.getState().reset();
  useBerryStore.setState({ berries: 0 });
  useWoodStore.setState({ wood: 0 });
  useLogStore.getState().reset();
  const resident = { birthday: 0, age: 0, health: 0.2, job: 'woodGnawer' as const };
  useBeaverStore.getState().setBeavers([
    { ...resident, name: 'Ash' },
    { ...resident, name: 'Fir', health: 0.1 },
  ]);
  useTimeStore.getState().tick();
  expect(useBeaverStore.getState().beavers).toMatchObject([{ name: 'Ash' }]);
  expect(useBeaverStore.getState().beavers[0].health).toBeGreaterThan(0);
  expect(useWoodStore.getState().wood).toBe(0);
  expect(useBerryStore.getState().berries).toBe(0);
  useTimeStore.getState().tick();
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
  expect(useLogStore.getState().logs).toMatchObject([
    { event: { kind: 'starvation', name: 'Ash' }, tick: 2 },
    { event: { kind: 'starvation', name: 'Fir' }, tick: 1 },
  ]);
});

it('pauses every job below half health and resumes the same assignments after recovery', () => {
  const start = WINTER_DAYS;
  const clock = useTimeStore.getState();
  useTimeStore.setState({ days: start, ticks: start * TICKS_PER_DAY });
  useLodgeStore.setState({ lodges: 3 });
  useBerryBushStore.setState({ berryBushes: 3 });
  useBerryStore.setState({ berries: 100 });
  useWoodStore.setState({ wood: 0 });
  useMudStore.setState({ mud: 0 });
  useProjectStore.setState({ workshop: true, survey: SURVEY_WORK, science: 0, irrigation: true, irrigatedBushes: 3 });
  const jobs = ['woodGnawer', 'mudDigger', 'researcher', 'irrigator'] as const;
  useBeaverStore.getState().setBeavers(jobs.map(job => ({
    name: job, age: 0, birthday: start, health: 50 - 2 * HEALTH_RECOVERY_PER_TICK, job,
  })));
  vi.spyOn(Math, 'random').mockReturnValue(0.5);

  const bushes = { berryBushes: 3, protectedBushes: 0 };
  const harvest = berryHarvestPerTick(bushes, start);
  const consumption = jobs.length * BERRY_CONSUMPTION_PER_TICK;
  clock.tick();
  expect(useBerryStore.getState().berries).toBeCloseTo(100 + harvest - consumption);
  expect(useWoodStore.getState().wood).toBe(0);
  expect(useMudStore.getState().mud).toBe(0);
  expect(useProjectStore.getState().science).toBe(0);
  expect(useBeaverStore.getState().beavers.map(beaver => beaver.job)).toEqual(jobs);

  clock.tick();
  expect(useBeaverStore.getState().beavers.every(beaver => beaver.health >= 50)).toBe(true);
  expect(useWoodStore.getState().wood).toBeCloseTo(woodPerTick({ workshop: true, sawmill: 0 }) - DEFAULT_GAME_CONFIG.MUD_DIGGER_WOOD_PER_TICK);
  expect(useMudStore.getState().mud).toBe(MUD_PER_TICK);
  expect(useProjectStore.getState().science).toBeGreaterThan(0);
  clock.tick();
  expect(useBerryStore.getState().berries).toBeCloseTo(100 + 2 * harvest + berryHarvestPerTick(bushes, start, 3) - 3 * consumption);

  useProjectStore.setState({ survey: 0 });
  useBeaverStore.getState().setBeavers([{ name: 'Surveyor', age: 0, birthday: start, health: 49, job: 'surveyor' }]);
  clock.tick();
  expect(useProjectStore.getState().survey).toBe(0);
  useBeaverStore.getState().setBeavers([{ name: 'Surveyor', age: 0, birthday: start, health: 50, job: 'surveyor' }]);
  clock.tick();
  expect(useProjectStore.getState().survey).toBe(1);
  useProjectStore.getState().reset();
});

it('heals gradually on full meals, stops on a short ration and resumes without extra food', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryBushStore.getState().reset();
  useBeaverStore.getState().setBeavers([
    { name: 'Ash', age: 0, birthday: 0, health: 50, job: 'woodGnawer' },
    { name: 'Fir', age: 0, birthday: 0, health: 50 },
  ]);
  const clock = useTimeStore.getState();
  const health = () => useBeaverStore.getState().beavers.map(b => b.health);
  useBerryStore.setState({ berries: meal * 1.5 });
  clock.tick();
  expect(health()).toEqual(Array(2).fill(50 + HEALTH_RECOVERY_PER_TICK));
  expect(useBerryStore.getState().berries).toBeCloseTo(meal / 2);
  clock.tick();
  const first = 50 + 2 * HEALTH_RECOVERY_PER_TICK;
  const second = 50 + HEALTH_RECOVERY_PER_TICK - STARVATION_DAMAGE_PER_TICK;
  expect(health()[0]).toBeCloseTo(first, 10);
  expect(health()[1]).toBeCloseTo(second, 10);
  expect(useBerryStore.getState().berries).toBe(0);
  useBerryStore.setState({ berries: meal * TICKS_PER_DAY });
  clock.advanceDays(1);
  expect(health()[0]).toBeCloseTo(first + HEALTH_RECOVERY_PER_TICK * TICKS_PER_DAY, 10);
  expect(health()[1]).toBeCloseTo(second + HEALTH_RECOVERY_PER_TICK * TICKS_PER_DAY, 10);
  expect(useBerryStore.getState().berries).toBeCloseTo(0);
});

it('caps recovery exactly at full health and leaves healthy beavers unchanged', () => {
  useTimeStore.getState().reset();
  useLodgeStore.getState().reset();
  useBerryBushStore.getState().reset();
  useBerryStore.setState({ berries: 100 });
  const almostFull = MAX_BEAVER_HEALTH - HEALTH_RECOVERY_PER_TICK / 2;
  const oneDayShort = MAX_BEAVER_HEALTH - TICKS_PER_DAY * HEALTH_RECOVERY_PER_TICK;
  useBeaverStore.getState().setBeavers([almostFull, oneDayShort, MAX_BEAVER_HEALTH].map(health => ({
    name: 'Ash', age: 0, birthday: 0, health,
  })));
  const clock = useTimeStore.getState();
  clock.tick();
  expect(useBeaverStore.getState().beavers.map(b => b.health)).toEqual([MAX_BEAVER_HEALTH, oneDayShort + HEALTH_RECOVERY_PER_TICK, MAX_BEAVER_HEALTH]);
  clock.advanceTicks(TICKS_PER_DAY - 1);
  const roster = useBeaverStore.getState().beavers;
  expect(roster.map(b => b.health)).toEqual(Array(3).fill(MAX_BEAVER_HEALTH));
  clock.tick();
  expect(useBeaverStore.getState().beavers).toBe(roster);
});

it.each(boundaries)('matches protected crops and jobs across day %i', boundary => {
  function run(jump: boolean) {
    useProjectStore.setState({ workshop: true, protectedBushes: 1 });
    useMudStore.getState().reset();
    useWoodStore.getState().reset();
    useBerryStore.getState().reset();
    useLodgeStore.setState({ lodges: 1 });
    useBerryBushStore.setState({ berryBushes: 6 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('woodGnawer', 1);
    useBeaverStore.getState().assignJob('mudDigger', 1);
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY });
    const clock = useTimeStore.getState();
    if (jump) clock.advanceDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    return [useBerryStore.getState().berries, useWoodStore.getState().wood, useMudStore.getState().mud];
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result[1]).toBeCloseTo(2 * TICKS_PER_DAY * (woodPerTick({ workshop: true, sawmill: 0 }) - DEFAULT_GAME_CONFIG.MUD_DIGGER_WOOD_PER_TICK));
  expect(result[2]).toBeCloseTo(2 * TICKS_PER_DAY * MUD_PER_TICK);
  if (boundary === WINTER_DAYS) expect(result[0]).toBeCloseTo((berryHarvestPerTick({ berryBushes: 6, protectedBushes: 1 }, 0) + berryHarvestPerTick({ berryBushes: 6, protectedBushes: 0 }, boundary) - 2 * meal) * TICKS_PER_DAY);
  useProjectStore.getState().reset();
});

it('waits through incomplete meals and welcomes a resident on spring recovery', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  function run(jump: boolean) {
    useTimeStore.setState(lastWinterDay);
    useLodgeStore.setState({ lodges: 1 });
    useBerryBushStore.setState({ berryBushes: 3 });
    useBerryStore.setState({ berries: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(1);
    const clock = useTimeStore.getState();
    if (jump) clock.advanceDays(1);
    else for (let i = 0; i < TICKS_PER_DAY; i++) clock.tick();
    expect(useBeaverStore.getState().beavers).toHaveLength(1);
    clock.tick();
    return useBeaverStore.getState().beavers.map(({ age, health, birthday }) => ({ age, health, birthday }));
  }
  const result = run(true);
  expect(result).toHaveLength(2);
  expect(result[1].birthday).toBe(WINTER_DAYS);
  expect(result).toEqual(run(false));
});

it('does not refill an empty lodge after starvation without food', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  useLodgeStore.setState({ lodges: 1 });
  useBerryBushStore.setState({ berryBushes: 0 });
  useBerryStore.setState({ berries: 0 });
  useBeaverStore.getState().setBeavers([{ name: 'Ash', health: 0.1, birthday: 0, age: 1 }]);
  useLogStore.getState().reset();
  useTimeStore.getState().advanceDays(2);
  expect(useBeaverStore.getState().beavers).toHaveLength(0);
  expect(useLogStore.getState().logs.map(entry => entry.type)).toEqual(['error']);
});

it('completes a survey once across a season change and releases surviving workers', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  function run(jump: boolean) {
    useProjectStore.setState({ workshop: true, survey: SURVEY_WORK - 2 * (TICKS_PER_DAY + 1) });
    useTimeStore.setState(lastWinterDay);
    useBerryBushStore.setState({ berryBushes: 6 });
    useLodgeStore.setState({ lodges: 1 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('surveyor', 2);
    useLogStore.getState().reset();
    if (jump) useTimeStore.getState().advanceDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) useTimeStore.getState().tick();
    expect(useProjectStore.getState().survey).toBe(SURVEY_WORK);
    expect(useLogStore.getState().logs).toMatchObject([
      { event: { kind: 'surveyCompleted', surveyors: 2 }, tick: WINTER_DAYS * TICKS_PER_DAY + 1 },
    ]);
    expect(useBeaverStore.getState().beavers.every(b => !b.job)).toBe(true);
  }
  run(false);
  run(true);
  useProjectStore.getState().reset();
});

it('injures the lead Surveyor on failure and lets the crew retry without paying again', () => {
  const roll = vi.spyOn(Math, 'random');
  const run = (mode: 'tick' | 'offline') => {
    roll.mockReturnValue(0);
    useTimeStore.getState().reset();
    useTimeStore.setState(lastWinterDay);
    useProjectStore.getState().reset();
    useProjectStore.setState({ workshop: true, survey: SURVEY_WORK - 2 * TICKS_PER_DAY });
    useBerryBushStore.setState({ berryBushes: 7 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryStore.setState({ berries: 100 });
    useWoodStore.setState({ wood: 30 });
    useMudStore.setState({ mud: 5 });
    useBeaverStore.getState().setBeavers([
      { name: 'Ash', health: 64, age: 99, birthday: 0, job: 'surveyor' },
      { name: 'Fir', health: 100, age: 99, birthday: 0, job: 'surveyor' },
    ]);
    useLogStore.getState().reset();
    const clock = useTimeStore.getState();
    if (mode === 'offline') {
      useTimeStore.setState({ offlineDays: 1 });
      clock.resolveAbsence(true);
    } else for (let i = 0; i < TICKS_PER_DAY; i++) clock.tick();
    expect(useProjectStore.getState()).toMatchObject({ survey: 0, surveyFailed: true });
    expect(useLogStore.getState().logs).toMatchObject([
      { tick: WINTER_DAYS * TICKS_PER_DAY, event: { kind: 'surveyFailed', name: 'Ash', injury: 25 } },
    ]);
    const residents = useBeaverStore.getState().beavers;
    expect(residents[0].health).toBeCloseTo(39.25);
    expect(residents[1].health).toBe(100);
    expect(residents.map(resident => resident.job)).toEqual([undefined, undefined]);

    useProjectStore.getState().startSurvey();
    useProjectStore.getState().researchIrrigation();
    expect(useProjectStore.getState().irrigation).toBe(false);
    useBeaverStore.getState().assignJob('surveyor', 2);
    expect(useBeaverStore.getState().beavers.map(resident => resident.job)).toEqual([undefined, 'surveyor']);
    roll.mockReturnValue(0.5);
    clock.advanceTicks(SURVEY_WORK - 1);
    expect(useProjectStore.getState()).toMatchObject({ survey: SURVEY_WORK - 1, surveyFailed: false });
    clock.tick();
    expect(useProjectStore.getState()).toMatchObject({ survey: SURVEY_WORK, surveyFailed: false });
    expect(useLogStore.getState().logs.map(log => log.event?.kind)).toEqual(['surveyCompleted', 'surveyFailed']);
    expect(useWoodStore.getState().wood).toBe(30);
    expect(useMudStore.getState().mud).toBe(5);
    return useBeaverStore.getState().beavers;
  };
  expect(run('offline')).toEqual(run('tick'));
  useProjectStore.getState().reset();
});

it.each([DAYS_IN_YEAR, 2 * DAYS_IN_YEAR])('applies harsh winter after the last autumn tick at day %i, including catch-up', boundary => {
  function run(mode: 'tick' | 'jump' | 'offline') {
    useTimeStore.setState({ days: boundary - 1, ticks: (boundary - 1) * TICKS_PER_DAY, isPaused: false });
    useProjectStore.getState().reset();
    useProjectStore.setState({ workshop: true, survey: SURVEY_WORK, sawmill: SAWMILL_LEVELS, protectedBushes: 1 });
    useBerryBushStore.setState({ berryBushes: 3 });
    useLodgeStore.setState({ lodges: 1 });
    useBerryStore.setState({ berries: 0 });
    useWoodStore.setState({ wood: 0 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('woodGnawer', 2);
    const clock = useTimeStore.getState();
    if (mode === 'tick') {
      for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    } else if (mode === 'jump') clock.advanceDays(2);
    else {
      useTimeStore.setState({ offlineDays: 2 });
      clock.resolveAbsence(true);
    }
    return {
      berries: useBerryStore.getState().berries, wood: useWoodStore.getState().wood,
      health: useBeaverStore.getState().beavers.map(({ health }) => health),
    };
  }
  const result = run('tick');
  expect(run('jump')).toEqual(result);
  expect(run('offline')).toEqual(result);
  expect(result.wood).toBeCloseTo(4 * TICKS_PER_DAY * woodPerTick({ workshop: true, sawmill: SAWMILL_LEVELS }));
  expect(result.berries).toBe(0);
  const bushes = { berryBushes: 3, protectedBushes: 1 };
  const autumnCrop = berryHarvestPerTick(bushes, boundary - 1);
  const winterCrop = berryHarvestPerTick(bushes, boundary);
  const ration = BERRY_CONSUMPTION_PER_TICK;
  const damage = TICKS_PER_DAY * STARVATION_DAMAGE_PER_TICK;
  expect(result.health[0]).toBeCloseTo(MAX_BEAVER_HEALTH - damage * (ration - winterCrop) / ration);
  expect(result.health[1]).toBeCloseTo(MAX_BEAVER_HEALTH - damage * (1 + (meal - autumnCrop) / ration));
});

it('limits each tick before a harsh winter and preserves a legacy surplus without growing it', () => {
  function run(jump: boolean) {
    const start = DAYS_IN_YEAR - 1;
    useTimeStore.setState({ ticks: start * TICKS_PER_DAY, days: start });
    useLodgeStore.setState({ lodges: 2 });
    useProjectStore.getState().reset();
    useProjectStore.setState({ workshop: true, survey: SURVEY_WORK, science: SCIENCE_CAPACITY - 0.1 });
    useBerryStore.setState({ berries: BERRY_CAPACITY - 1 });
    useWoodStore.setState({ wood: WOOD_CAPACITY + 20 });
    useMudStore.setState({ mud: MUD_CAPACITY - 0.1 });
    useBerryBushStore.setState({ berryBushes: 7 });
    const jobs = ['researcher', 'woodGnawer', 'mudDigger', 'woodGnawer'] as const;
    useBeaverStore.getState().setBeavers(jobs.map(job =>
      ({ name: job, age: 0, birthday: start, health: MAX_BEAVER_HEALTH, job })));
    const clock = useTimeStore.getState();
    if (jump) clock.advanceDays(2);
    else for (let i = 0; i < 2 * TICKS_PER_DAY; i++) clock.tick();
    return {
      berries: useBerryStore.getState().berries, wood: useWoodStore.getState().wood,
      mud: useMudStore.getState().mud, science: useProjectStore.getState().science,
    };
  }
  const result = run(true);
  expect(result).toEqual(run(false));
  expect(result).toMatchObject({ wood: WOOD_CAPACITY + 20, mud: MUD_CAPACITY, science: SCIENCE_CAPACITY });
  expect(result.berries).toBeCloseTo(BERRY_CAPACITY + (berryHarvestPerTick({ berryBushes: 7, protectedBushes: 0 }, DAYS_IN_YEAR) - 2 * meal) * TICKS_PER_DAY);
});
