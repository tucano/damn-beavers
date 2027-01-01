import {
  BERRY_CONSUMPTION_PER_TICK, MAX_BEAVER_HEALTH, MUD_PER_TICK, SAWMILL_LEVELS, SCIENCE_PER_TICK,
  SURVEY_WORK, TICKS_PER_DAY, WOOD_CAPACITY,
} from '../../src/config/game.ts';
import { harvestPerTick } from '../../src/utils/berryYield.ts';
import { lodgeCost } from '../../src/utils/buildingCosts.ts';
import { woodPerTick } from '../../src/utils/economy.ts';
import { capacity, resources, storageCost } from '../../src/utils/storage.ts';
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
    const { fields, lodges, banks, irrigators } = current;
    expect(limited).toMatchObject({ fields, lodges, banks, irrigators });
    expect(limited.winterStock).toBeLessThanOrEqual(capacity('berries', plan.stores));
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
  run.state.fields = 10;
  run.advance(0);
  expect(run.metrics().lostBerries).toBeCloseTo((harvestPerTick(run.state.fields, 0) - 3 * BERRY_CONSUMPTION_PER_TICK) * TICKS_PER_DAY);
  expect(run.metrics().lostScience).toBeCloseTo(SCIENCE_PER_TICK * TICKS_PER_DAY);
  expect(run.metrics().lostMud).toBeCloseTo(MUD_PER_TICK * TICKS_PER_DAY);
  expect(run.metrics().lostWood).toBeCloseTo(woodPerTick(run.state) * TICKS_PER_DAY);
  let wood = run.state.wood;
  for (const key of resources) {
    wood -= storageCost(key, 0);
    expect(run.expand(key)).toBe(true);
    expect(run.caps[key]).toBe(capacity(key, 1));
    expect(run.price(key)).toBe(storageCost(key, 1));
  }
  expect(run.state.wood).toBe(wood);
});
