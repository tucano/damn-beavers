import { DEFAULT_GAME_CONFIG, DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '../config/game.ts';
import type { BerryFieldCounts } from '../types/berryField.ts';
import { dayAtTick, getSeason } from './gameTime.ts';

export function irrigationBonusPerTick(fields: number, workers: number, config = DEFAULT_GAME_CONFIG) {
  return Math.min(fields, config.IRRIGATOR_FIELDS * workers) * config.IRRIGATION_PER_FIELD;
}

export function berryHarvestPerTick({ berryFields, protectedFields }: BerryFieldCounts, day: number, irrigators = 0, config = DEFAULT_GAME_CONFIG) {
  const season = getSeason(day, config);
  const winter = day < config.DAYS_IN_YEAR ? config.FIRST_WINTER_YIELD : config.WINTER_YIELD;
  const modifier = season === 'Winter' ? winter : season === 'Spring' ? config.SPRING_YIELD : 1;
  const sheltered = season === 'Winter' ? Math.min(berryFields, protectedFields) : 0;
  return (berryFields - sheltered) * config.BERRY_FIELD_PRODUCTION_PER_TICK * modifier
    + sheltered * config.BERRY_FIELD_PRODUCTION_PER_TICK + irrigationBonusPerTick(berryFields, irrigators, config);
}

export function berryDemandPerTick(population: number, config = DEFAULT_GAME_CONFIG) {
  return population * config.BERRY_CONSUMPTION_PER_TICK;
}

// Everyone present before feeding receives the same fraction of a full ration.
export function shareMeal(berries: number, population: number, config = DEFAULT_GAME_CONFIG) {
  const demand = berryDemandPerTick(population, config);
  const remaining = Math.max(0, berries - demand);
  // Repeated subtraction can leave an exact meal a few decimal places short.
  const missing = demand - berries;
  const shortage = demand > 0 && missing > 1e-9 ? missing / demand : 0;
  return {
    remaining,
    ration: 1 - shortage,
    damage: shortage * config.STARVATION_DAMAGE_PER_TICK,
    recovery: population > 0 && shortage === 0 ? config.HEALTH_RECOVERY_PER_TICK : 0,
  };
}

// An arrival eats for the first time on the following tick.
export function canWelcome(meal: ReturnType<typeof shareMeal>, nextCrop: number, residents: number, config = DEFAULT_GAME_CONFIG) {
  return meal.damage === 0 && shareMeal(meal.remaining + nextCrop, residents + 1, config).damage === 0;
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

export function winterForecast(ticks: number, population: number, fields: BerryFieldCounts, irrigators = 0) {
  const { current, startDay, remainingTicks } = winterWindow(ticks);
  const harvestPerTick = berryHarvestPerTick(fields, startDay, irrigators);
  const demandPerTick = berryDemandPerTick(population);
  return {
    current,
    days: remainingTicks / TICKS_PER_DAY,
    balance: (harvestPerTick - demandPerTick) * remainingTicks,
    harvestPerTick,
    demandPerTick,
  };
}
