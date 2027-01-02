// Preserve the original arrival threshold exactly at the original tick resolution.
const referenceArrival = { ticksPerDay: 10, chancePerTick: 0.0175, growthRatio: 0.75 };
const defaultArrivalChancePerDay = -Math.expm1(
  referenceArrival.ticksPerDay * Math.log1p(-referenceArrival.chancePerTick),
);

// Shared balance for the browser, simulations and generated guides.
export const DEFAULT_GAME_SETTINGS = Object.freeze({
  TICKS_PER_DAY: 10,

  // Daily food and health
  BERRY_CONSUMPTION_PER_DAY: 9.5,
  MAX_BEAVER_HEALTH: 100,
  STARVATION_DAMAGE_PER_DAY: 5,
  HEALTH_RECOVERY_PER_DAY: 0.25,
  WORK_HEALTH_THRESHOLD: 0.5,
  FIRST_WINTER_YIELD: 0.5,
  WINTER_YIELD: 0.25,
  SPRING_YIELD: 1,

  // Season lengths
  WINTER_DAYS: 100,
  SPRING_DAYS: 100,
  SUMMER_DAYS: 100,
  AUTUMN_DAYS: 100,

  // Clock and offline progress
  GAME_DAY_MS: 1000,
  OFFLINE_MIN_DAYS: 10,

  // Buildings & Production
  BERRIES_PER_WOOD: 100,
  WOOD_RESERVE_DAYS: 10,
  BERRY_BUSH_BASE_COST: 10,
  BERRY_BUSH_PRICE_RATIO: 1.18,
  BERRY_BUSH_PRODUCTION_PER_DAY: 6.3,

  LODGE_BASE_COST_WOOD: 50,
  LODGE_PRICE_RATIO: 1.75,
  LODGE_CAPACITY: 2,
  BEAVER_ARRIVAL_CHANCE_PER_DAY: defaultArrivalChancePerDay,
  WOOD_GNAWER_PRODUCTION_PER_DAY: 0.18,

  MUD_PER_DAY: 1.25,
  MUD_DIGGER_WOOD_PER_DAY: 0.1,
  BUSH_PROTECTION_BASE_DAYS: 6,
  BUSH_PROTECTION_PRICE_RATIO: 1.15,
  SAWMILL_LEVELS: 3,
  SAWMILL_MULTIPLIER: 1.5,
  SAWMILL_BASE_WOOD: 25,
  SAWMILL_BASE_SCIENCE: 10,
  SAWMILL_PRICE_RATIO: 2,
  SAWMILL_MIN_LODGES: 2,
  WORKSHOP_COST: 25,
  WORKSHOP_MULTIPLIER: 2,

  SURVEY_WOOD: 15,
  SURVEY_MUD: 5,
  SURVEY_DAYS: 20,
  SURVEY_FAILURE_CHANCE: 0.2,
  SURVEY_INJURY_HEALTH: 25,

  SCIENCE_PER_DAY: 1.25,
  RESEARCH_COST: 10,
  IRRIGATOR_BUSHES: 3,
  IRRIGATION_PER_BUSH_PER_DAY: 3.15,
  IRRIGATION_WOOD_PER_BUSH: 2,
  IRRIGATION_MUD_PER_BUSH: 1,

  // Each building adds one initial capacity of its resource.
  BERRY_CAPACITY: 1000,
  WOOD_CAPACITY: 100,
  MUD_CAPACITY: 25,
  SCIENCE_CAPACITY: 50,
  BERRY_STORE_WOOD: 10,
  WOOD_PILE_WOOD: 15,
  MUD_PIT_WOOD: 10,
  LIBRARY_WOOD: 25,
  STORAGE_PRICE_RATIO: 1.5,

  LODGE_BUILD_DAYS: 3,
  WORKSHOP_BUILD_DAYS: 2,
  SAWMILL_BUILD_DAYS: 3,
  RIVERBANK_BUILD_DAYS: 1,
  STORAGE_BUILD_DAYS: 2,
});

export type GameSettings = { -readonly [Key in keyof typeof DEFAULT_GAME_SETTINGS]: number };

export function createGameConfig(overrides: Partial<GameSettings> = {}) {
  const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS };
  for (const key of Object.keys(settings) as (keyof GameSettings)[]) {
    const value = overrides[key];
    if (value !== undefined) settings[key] = value;
  }

  const daysInYear = settings.WINTER_DAYS + settings.SPRING_DAYS + settings.SUMMER_DAYS + settings.AUTUMN_DAYS;
  const { TICKS_PER_DAY: ticksPerDay, BEAVER_ARRIVAL_CHANCE_PER_DAY: arrivalChancePerDay } = settings;
  if (!Number.isSafeInteger(ticksPerDay) || ticksPerDay < 1) {
    throw new RangeError('TICKS_PER_DAY must be a positive safe integer.');
  }
  if (!(arrivalChancePerDay >= 0 && arrivalChancePerDay <= 1)) {
    throw new RangeError('BEAVER_ARRIVAL_CHANCE_PER_DAY must be between 0 and 1.');
  }
  if (!(settings.SURVEY_FAILURE_CHANCE >= 0 && settings.SURVEY_FAILURE_CHANCE <= 1)) {
    throw new RangeError('SURVEY_FAILURE_CHANCE must be between 0 and 1.');
  }

  // The chance of no arrival over the day is the product of the no-arrival chances per tick.
  const arrivalChancePerTick = ticksPerDay === referenceArrival.ticksPerDay
    && arrivalChancePerDay === defaultArrivalChancePerDay
    ? referenceArrival.chancePerTick
    : -Math.expm1(Math.log1p(-arrivalChancePerDay) / ticksPerDay);

  return Object.freeze({
    ...settings,
    BERRY_CONSUMPTION_PER_TICK: settings.BERRY_CONSUMPTION_PER_DAY / ticksPerDay,
    STARVATION_DAMAGE_PER_TICK: settings.STARVATION_DAMAGE_PER_DAY / ticksPerDay,
    HEALTH_RECOVERY_PER_TICK: settings.HEALTH_RECOVERY_PER_DAY / ticksPerDay,
    BERRY_BUSH_PRODUCTION_PER_TICK: settings.BERRY_BUSH_PRODUCTION_PER_DAY / ticksPerDay,
    WOOD_GNAWER_PRODUCTION_PER_TICK: settings.WOOD_GNAWER_PRODUCTION_PER_DAY / ticksPerDay,
    MUD_PER_TICK: settings.MUD_PER_DAY / ticksPerDay,
    MUD_DIGGER_WOOD_PER_TICK: settings.MUD_DIGGER_WOOD_PER_DAY / ticksPerDay,
    SCIENCE_PER_TICK: settings.SCIENCE_PER_DAY / ticksPerDay,
    IRRIGATION_PER_BUSH: settings.IRRIGATION_PER_BUSH_PER_DAY / ticksPerDay,
    BEAVER_ARRIVAL_CHANCE_PER_TICK: arrivalChancePerTick,
    // Legacy values for callers that read the former base rate and growth multiplier.
    BEAVER_ARRIVAL_RATE: arrivalChancePerTick / (1 + referenceArrival.growthRatio),
    BEAVER_GROWTH_RATIO: referenceArrival.growthRatio,

    DAYS_IN_YEAR: daysInYear,
    OFFLINE_MAX_DAYS: daysInYear,
    GAME_TICK_TIME: settings.GAME_DAY_MS / ticksPerDay,
    SURVEY_WORK: settings.SURVEY_DAYS * ticksPerDay,
  });
}

export type GameConfig = ReturnType<typeof createGameConfig>;
export const DEFAULT_GAME_CONFIG = createGameConfig();

// Existing consumers use the default configuration through these named exports.
export const {
  TICKS_PER_DAY,
  BERRY_CONSUMPTION_PER_TICK,
  MAX_BEAVER_HEALTH,
  STARVATION_DAMAGE_PER_TICK,
  HEALTH_RECOVERY_PER_TICK,
  FIRST_WINTER_YIELD,
  WINTER_YIELD,
  SPRING_YIELD,
  WINTER_DAYS,
  SPRING_DAYS,
  SUMMER_DAYS,
  AUTUMN_DAYS,
  DAYS_IN_YEAR,
  OFFLINE_MIN_DAYS,
  OFFLINE_MAX_DAYS,
  GAME_TICK_TIME,
  BERRIES_PER_WOOD,
  WOOD_RESERVE_DAYS,
  BERRY_BUSH_BASE_COST,
  BERRY_BUSH_PRICE_RATIO,
  BERRY_BUSH_PRODUCTION_PER_TICK,
  LODGE_BASE_COST_WOOD,
  LODGE_PRICE_RATIO,
  LODGE_CAPACITY,
  BEAVER_ARRIVAL_CHANCE_PER_TICK,
  BEAVER_ARRIVAL_RATE,
  BEAVER_GROWTH_RATIO,
  WOOD_GNAWER_PRODUCTION_PER_TICK,
  MUD_PER_TICK,
  BUSH_PROTECTION_BASE_DAYS,
  BUSH_PROTECTION_PRICE_RATIO,
  SAWMILL_LEVELS,
  SAWMILL_MULTIPLIER,
  SAWMILL_BASE_WOOD,
  SAWMILL_BASE_SCIENCE,
  SAWMILL_PRICE_RATIO,
  SAWMILL_MIN_LODGES,
  WORKSHOP_COST,
  WORKSHOP_MULTIPLIER,
  SURVEY_WOOD,
  SURVEY_MUD,
  SURVEY_WORK,
  SCIENCE_PER_TICK,
  RESEARCH_COST,
  IRRIGATOR_BUSHES,
  IRRIGATION_PER_BUSH,
  BERRY_CAPACITY,
  WOOD_CAPACITY,
  MUD_CAPACITY,
  SCIENCE_CAPACITY,
  BERRY_STORE_WOOD,
  WOOD_PILE_WOOD,
  MUD_PIT_WOOD,
  LIBRARY_WOOD,
  STORAGE_PRICE_RATIO,
} = DEFAULT_GAME_CONFIG;
