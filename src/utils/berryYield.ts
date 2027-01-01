import { DEFAULT_GAME_CONFIG } from '../config/game.ts';
import { getSeason } from './gameTimeHelper.ts';

export function irrigationBonus(fields: number, workers: number, config = DEFAULT_GAME_CONFIG) {
  return Math.min(fields, config.IRRIGATOR_FIELDS * workers) * config.IRRIGATION_PER_FIELD;
}

export function harvestPerTick(fields: number, day: number, protectedFields = 0, irrigators = 0, config = DEFAULT_GAME_CONFIG) {
  const season = getSeason(day, config);
  const winter = day < config.DAYS_IN_YEAR ? config.FIRST_WINTER_YIELD : config.WINTER_YIELD;
  const modifier = season === 'Winter' ? winter : season === 'Spring' ? config.SPRING_YIELD : 1;
  const sheltered = season === 'Winter' ? Math.min(fields, protectedFields) : 0;
  return (fields - sheltered) * config.BERRY_FIELD_PRODUCTION_PER_TICK * modifier
    + sheltered * config.BERRY_FIELD_PRODUCTION_PER_TICK + irrigationBonus(fields, irrigators, config);
}

// Everyone present before feeding receives the same fraction of a full ration.
export function shareMeal(berries: number, population: number, config = DEFAULT_GAME_CONFIG) {
  const demand = population * config.BERRY_CONSUMPTION_PER_TICK;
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
