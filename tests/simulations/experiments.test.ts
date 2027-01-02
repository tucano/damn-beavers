import {
  BERRY_CONSUMPTION_PER_TICK, MAX_BEAVER_HEALTH, SAWMILL_LEVELS, SCIENCE_PER_TICK,
  SURVEY_WORK, TICKS_PER_DAY, WOOD_CAPACITY, createGameConfig,
} from '../../src/config/game.ts';
import { berryHarvestPerTick } from '../../src/utils/food.ts';
import { lodgeCost } from '../../src/utils/buildingCosts.ts';
import { woodPerTick } from '../../src/utils/economy.ts';
import { storageCapacity, resources, storageCost } from '../../src/utils/storage.ts';
import { expect, it } from 'vitest';
import { openings, preparations, progression, survival, survivalYears } from '../../simulations/experiments.ts';
import { createRun } from '../../simulations/model.ts';

it('replays paired openings and requires wood capacity before larger lodges', () => {
  for (const plan of openings) {
    const current = progression(42, false, plan);
    const limited = progression(42, true, plan);
    expect(progression(42, true, plan)).toEqual(limited);
    expect(current.storageWood).toBe(0);
    expect(current.lostBerries).toBe(0);
    expect(limited.firstLodge).toBeGreaterThanOrEqual(current.firstLodge);
    expect(limited.firstLodge).toBeLessThan(limited.secondLodge);
    expect(limited.woodPiles).toBe(Math.ceil(lodgeCost(3) / WOOD_CAPACITY) - 1);
    if (limited.reachedFour) expect(limited.fourthLodge).toBeGreaterThan(limited.secondLodge);
    if (plan.strategy === 'research') expect(limited.mills).toBe(SAWMILL_LEVELS);
  }
});

it('matches starting colonies and counts losses even when later arrivals refill housing', () => {
  for (const plan of preparations) {
    const current = survival(42, false, plan);
    const limited = survival(42, true, plan);
    const { bushes, lodges, banks, irrigators } = current;
    expect(limited).toMatchObject({ bushes, lodges, banks, irrigators });
    expect(limited.winterStock).toBeLessThanOrEqual(storageCapacity('berries', plan.stores));
    expect(limited.cleanWinters).toBeLessThanOrEqual(survivalYears);
    expect(limited.deaths).toBeGreaterThanOrEqual(limited.winterDeaths);
    expect(limited.springHealth).toBeGreaterThanOrEqual(0);
    expect(limited.springHealth).toBeLessThanOrEqual(MAX_BEAVER_HEALTH);
    expect(survival(42, true, plan)).toEqual(limited);
  }
});

it('limits production after meals, charges upgrades and preserves food when wood is full', () => {
  const run = createRun(42, true);
  Object.assign(run.state, { ...run.caps, workshop: true, survey: SURVEY_WORK,
    beavers: ['researcher', 'mudDigger', 'woodGnawer'].map(job => ({ job, health: MAX_BEAVER_HEALTH, age: 0 })) });
  run.convert();
  expect(run.state.berries).toBe(run.caps.berries);
  run.state.berryBushes = 10;
  run.advance(0);
  expect(run.metrics().lostBerries).toBeCloseTo((berryHarvestPerTick(run.state, 0) - 3 * BERRY_CONSUMPTION_PER_TICK) * TICKS_PER_DAY);
  expect(run.metrics().lostScience).toBeCloseTo(SCIENCE_PER_TICK * TICKS_PER_DAY);
  expect(run.metrics().lostMud).toBe(0);
  expect(run.metrics().lostWood).toBeCloseTo(woodPerTick(run.state) * TICKS_PER_DAY);
  let wood = run.state.wood;
  for (const key of resources) {
    wood -= storageCost(key, 0);
    expect(run.expand(key)).toBe(true);
    expect(run.caps[key]).toBe(storageCapacity(key, 0));
    expect(run.price(key)).toBe(storageCost(key, 0));
  }
  expect(run.state.wood).toBe(wood);
  run.advance(1);
  run.advance(2);
  for (const key of resources) expect(run.caps[key]).toBe(storageCapacity(key, 1));
});

it('uses the run configuration for tick timing, seasonal harvest, feeding and work', () => {
  const config = createGameConfig({
    TICKS_PER_DAY: 2, WINTER_DAYS: 1, FIRST_WINTER_YIELD: 0.5, SPRING_YIELD: 2,
    BERRY_BUSH_PRODUCTION_PER_DAY: 8, BERRY_CONSUMPTION_PER_DAY: 2,
    WOOD_GNAWER_PRODUCTION_PER_DAY: 6, WORKSHOP_MULTIPLIER: 2, MAX_BEAVER_HEALTH: 40,
  });
  const run = createRun(42, true, config);
  run.state.workshop = true;
  run.state.beavers = [{ name: 'Ash', birthday: 0, age: 0, health: 40, job: 'woodGnawer' }];
  run.advance(0);
  expect(run.state).toMatchObject({ berries: 2, wood: 12, beavers: [{ age: 1, health: 40 }] });
  run.advance(1);
  expect(run.state).toMatchObject({ berries: 16, wood: 24, beavers: [{ age: 2, health: 40 }] });
  expect(createRun(42, true).caps.berries).toBe(storageCapacity('berries', 0));
});

it('uses custom capacities, prices and meal reserves when spending resources', () => {
  const config = createGameConfig({
    WOOD_CAPACITY: 15, BERRY_CAPACITY: 30, WOOD_PILE_WOOD: 5, STORAGE_PRICE_RATIO: 2,
    BERRIES_PER_WOOD: 5, TICKS_PER_DAY: 2, WOOD_RESERVE_DAYS: 1,
    LODGE_CAPACITY: 3, BERRY_CONSUMPTION_PER_DAY: 4,
  });
  const run = createRun(42, true, config);
  expect(run.caps).toMatchObject({ berries: 30, wood: 15 });
  run.state.berries = 29;
  run.convert();
  expect(run.state).toMatchObject({ berries: 14, wood: 3 });
  expect(run.expand('wood')).toBe(false);
  run.state.wood = 5;
  expect(run.expand('wood')).toBe(true);
  expect(run.caps.wood).toBe(15);
  run.advance(0);
  run.advance(1);
  expect(run.caps.wood).toBe(30);
  expect(run.price('wood')).toBe(10);
});

it('uses the custom calendar and purchase costs in progression', () => {
  const config = createGameConfig({
    TICKS_PER_DAY: 1, WINTER_DAYS: 1, SPRING_DAYS: 1, SUMMER_DAYS: 1,
    BERRY_BUSH_PRODUCTION_PER_DAY: 10, FIRST_WINTER_YIELD: 1, BERRY_BUSH_BASE_COST: 1,
    BERRIES_PER_WOOD: 1, WOOD_RESERVE_DAYS: 0, LODGE_BASE_COST_WOOD: 1, WORKSHOP_COST: 1,
    BEAVER_ARRIVAL_CHANCE_PER_DAY: 0, AUTUMN_DAYS: 6,
  });
  const result = progression(42, true, { ...openings[0], bushes: 2 }, config);
  expect(result).toMatchObject({ bushes: 2, firstLodge: 5, workshop: 7, secondLodge: 0, berriesDay: 20 });
});

it('keeps survival metrics finite when the colony is empty before the second winter', () => {
  const config = createGameConfig({
    FIRST_WINTER_YIELD: 0, SPRING_YIELD: 0, BERRY_BUSH_PRODUCTION_PER_DAY: 0,
    STARVATION_DAMAGE_PER_DAY: 100 * TICKS_PER_DAY, BEAVER_ARRIVAL_CHANCE_PER_DAY: 0,
  });
  const result = survival(42, true, preparations[0], config);
  expect(result).toMatchObject({ residents: 0, wiped: 1, springHealth: 0, recovered: 0 });
});

it.each([3, 10, 20])('keeps daily colony balances across a season change at %i ticks per day', ticks => {
  const config = createGameConfig({
    TICKS_PER_DAY: ticks, WINTER_DAYS: 1, BEAVER_ARRIVAL_CHANCE_PER_DAY: 0,
    BERRY_BUSH_PRODUCTION_PER_DAY: 12, BERRY_CONSUMPTION_PER_DAY: 2,
    FIRST_WINTER_YIELD: 0.5, SPRING_YIELD: 1.5, WOOD_GNAWER_PRODUCTION_PER_DAY: 3,
  });
  const run = createRun(42, true, config);
  run.state.beavers = [{ name: 'Ash', birthday: 0, age: 0, health: MAX_BEAVER_HEALTH, job: 'woodGnawer' }];
  run.advance(0);
  expect(run.state.berries).toBeCloseTo(4, 12);
  run.advance(1);
  expect(run.state.berries).toBeCloseTo(20, 12);
  expect(run.state.wood).toBeCloseTo(6, 12);
  expect(run.state.beavers[0]).toMatchObject({ age: 2, health: MAX_BEAVER_HEALTH });
});
