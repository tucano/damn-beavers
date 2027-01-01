import { expect, it } from 'vitest';
import { openings, preparations, progression, survival } from '../../simulations/experiments.ts';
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
    expect(limited.woodPiles).toBe(2);
    if (limited.reachedFour) expect(limited.fourthLodge).toBeGreaterThan(limited.secondLodge);
    if (plan.strategy === 'research') expect(limited.mills).toBe(3);
  }
});

it('matches starting colonies and counts losses even when later arrivals refill housing', () => {
  for (const plan of preparations) {
    const current = survival(42, false, plan);
    const limited = survival(42, true, plan);
    const { fields, lodges, banks, irrigators } = current;
    expect(limited).toMatchObject({ fields, lodges, banks, irrigators });
    expect(limited.winterStock).toBeLessThanOrEqual(1000 * (1 + plan.stores));
    expect(limited.cleanWinters).toBeLessThanOrEqual(5);
    expect(limited.deaths).toBeGreaterThanOrEqual(limited.winterDeaths);
    expect(limited.springHealth).toBeGreaterThanOrEqual(0);
    expect(limited.springHealth).toBeLessThanOrEqual(100);
    expect(survival(42, true, plan)).toEqual(limited);
  }
});

it('limits production after meals, charges upgrades and preserves food when wood is full', () => {
  const run = createRun(42, true);
  Object.assign(run.state, { berries: 1000, wood: 100, science: 50, mud: 25, workshop: true, survey: 100,
    beavers: ['researcher', 'mudDigger', 'woodGnawer'].map(job => ({ job, health: 100, age: 0 })) });
  run.convert();
  expect(run.state.berries).toBe(1000);
  run.state.fields = 10;
  run.advance(0);
  expect(run.metrics().lostBerries).toBeCloseTo(6);
  expect(run.metrics().lostScience).toBeCloseTo(1.25);
  expect(run.metrics().lostMud).toBeCloseTo(1.25);
  expect(run.metrics().lostWood).toBeCloseTo(0.36);
  for (const key of ['wood', 'berries', 'science', 'mud'] as const) expect(run.expand(key)).toBe(true);
  expect(run.caps).toEqual({ berries: 2000, wood: 200, science: 100, mud: 50 });
  expect(run.state.wood).toBe(40);
  expect(run.price('berries')).toBe(15);
});
