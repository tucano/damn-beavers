import { DEFAULT_GAME_CONFIG, DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '../config/game.ts';
import type { BerryBushCounts } from '../types/berryBush.ts';
import { dayAtTick, getSeason } from './gameTime.ts';

export function irrigationBonusPerTick(bushes: number, coverage: number, config = DEFAULT_GAME_CONFIG) {
  return Math.min(bushes, coverage) * config.IRRIGATION_PER_BUSH;
}

export function berryHarvestPerTick({ berryBushes, protectedBushes }: BerryBushCounts, day: number, irrigatedBushes = 0, config = DEFAULT_GAME_CONFIG) {
  const season = getSeason(day, config);
  const winter = day < config.DAYS_IN_YEAR ? config.FIRST_WINTER_YIELD : config.WINTER_YIELD;
  const modifier = season === 'Winter' ? winter : season === 'Spring' ? config.SPRING_YIELD : 1;
  const sheltered = season === 'Winter' ? Math.min(berryBushes, protectedBushes) : 0;
  return (berryBushes - sheltered) * config.BERRY_BUSH_PRODUCTION_PER_TICK * modifier
    + sheltered * config.BERRY_BUSH_PRODUCTION_PER_TICK + irrigationBonusPerTick(berryBushes, irrigatedBushes, config);
}

export function berryDemandPerTick(population: number, config = DEFAULT_GAME_CONFIG) {
  return population * config.BERRY_CONSUMPTION_PER_TICK;
}

const MEAL_EPSILON = 1e-9;

export function colonyMeal(berries: number, population: number, config = DEFAULT_GAME_CONFIG) {
  const demand = berryDemandPerTick(population, config);
  const shortage = demand - berries > MEAL_EPSILON;
  return {
    remaining: Math.max(0, berries - demand),
    shortage,
    fed: shortage ? Math.floor((berries + MEAL_EPSILON) / config.BERRY_CONSUMPTION_PER_TICK) : population,
  };
}

// Earlier residents take their full meal first. Only the next resident can receive a partial meal.
export function hungerDamage(berries: number, position: number, config = DEFAULT_GAME_CONFIG) {
  const ration = config.BERRY_CONSUMPTION_PER_TICK;
  const missing = (position + 1) * ration - berries;
  return missing > MEAL_EPSILON ? Math.min(1, missing / ration) * config.STARVATION_DAMAGE_PER_TICK : 0;
}

// An arrival eats for the first time on the following tick.
export function canWelcome(meal: ReturnType<typeof colonyMeal>, nextCrop: number, residents: number, config = DEFAULT_GAME_CONFIG) {
  return !meal.shortage && !colonyMeal(meal.remaining + nextCrop, residents + 1, config).shortage;
}

// Outside winter, plan for the next year. During winter use the current harvest.
export function winterWindow(ticks: number) {
  const day = dayAtTick(ticks);
  const yearStart = day - day % DAYS_IN_YEAR;
  const elapsed = ticks % (DAYS_IN_YEAR * TICKS_PER_DAY);
  const winterTicks = WINTER_DAYS * TICKS_PER_DAY;
  const current = elapsed < winterTicks;
  return {
    current,
    startDay: current ? yearStart : yearStart + DAYS_IN_YEAR,
    remainingTicks: current ? winterTicks - elapsed : winterTicks,
  };
}

export function winterForecast(ticks: number, population: number, bushes: BerryBushCounts, irrigatedBushes = 0) {
  const { current, startDay, remainingTicks } = winterWindow(ticks);
  const harvestPerTick = berryHarvestPerTick(bushes, startDay, irrigatedBushes);
  const demandPerTick = berryDemandPerTick(population);
  return {
    current,
    days: remainingTicks / TICKS_PER_DAY,
    balance: (harvestPerTick - demandPerTick) * remainingTicks,
    harvestPerTick,
    demandPerTick,
  };
}
