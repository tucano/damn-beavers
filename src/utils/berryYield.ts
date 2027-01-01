import {
  BERRY_CONSUMPTION_PER_TICK, BERRY_FIELD_PRODUCTION_PER_TICK, HEALTH_RECOVERY_PER_TICK,
  DAYS_IN_YEAR, FIRST_WINTER_YIELD, SPRING_YIELD, STARVATION_DAMAGE_PER_TICK, WINTER_YIELD, IRRIGATION_PER_FIELD, IRRIGATOR_FIELDS,
} from '../config/game.ts';
import { getSeason } from './gameTimeHelper.ts';

export function irrigationBonus(fields: number, workers: number) {
  return Math.min(fields, IRRIGATOR_FIELDS * workers) * IRRIGATION_PER_FIELD;
}

export function harvestPerTick(fields: number, day: number, protectedFields = 0, irrigators = 0) {
  const season = getSeason(day);
  const winter = day < DAYS_IN_YEAR ? FIRST_WINTER_YIELD : WINTER_YIELD;
  const modifier = season === 'Winter' ? winter : season === 'Spring' ? SPRING_YIELD : 1;
  const sheltered = season === 'Winter' ? Math.min(fields, protectedFields) : 0;
  return (fields - sheltered) * BERRY_FIELD_PRODUCTION_PER_TICK * modifier
    + sheltered * BERRY_FIELD_PRODUCTION_PER_TICK + irrigationBonus(fields, irrigators);
}

// Everyone present before feeding receives the same fraction of a full ration.
export function shareMeal(berries: number, population: number) {
  const demand = population * BERRY_CONSUMPTION_PER_TICK;
  const remaining = Math.max(0, berries - demand);
  // Repeated subtraction can leave an exact meal a few decimal places short.
  const missing = demand - berries;
  const shortage = demand > 0 && missing > 1e-9 ? missing / demand : 0;
  return {
    remaining,
    ration: 1 - shortage,
    damage: shortage * STARVATION_DAMAGE_PER_TICK,
    recovery: population > 0 && shortage === 0 ? HEALTH_RECOVERY_PER_TICK : 0,
  };
}

// An arrival eats for the first time on the following tick.
export function canWelcome(meal: ReturnType<typeof shareMeal>, nextCrop: number, residents: number) {
  return meal.damage === 0 && shareMeal(meal.remaining + nextCrop, residents + 1).damage === 0;
}
