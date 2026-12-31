// Game constants
export const TICKS_PER_DAY = 10;

// Resource Consumption (Per Tick)
export const BERRY_CONSUMPTION_PER_TICK = 0.85;
export const MAX_BEAVER_HEALTH = 100;
export const STARVATION_DAMAGE_PER_TICK = 0.5;
export const HEALTH_RECOVERY_PER_TICK = 0.05;
export const WINTER_YIELD = 0.5;
export const SPRING_YIELD = 1.5;

// Season lengths
export const WINTER_DAYS = 100;
export const SPRING_DAYS = 100;
export const SUMMER_DAYS = 100;
export const AUTUMN_DAYS = 100;
export const DAYS_IN_YEAR = WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS + AUTUMN_DAYS;

// Game tick time
// 10 ticks per day means 100ms per tick
export const OFFLINE_MIN_DAYS = 10;
export const OFFLINE_MAX_DAYS = DAYS_IN_YEAR;
export const GAME_TICK_TIME = 1000 / TICKS_PER_DAY;

// Buildings & Production
export const BERRIES_PER_WOOD = 100;
export const WOOD_RESERVE_DAYS = 10;
export const BERRY_FIELD_BASE_COST = 10;
export const BERRY_FIELD_PRICE_RATIO = 1.12;
export const BERRY_FIELD_PRODUCTION_PER_TICK = 0.63;

export const LODGE_BASE_COST_WOOD = 50;
export const LODGE_PRICE_RATIO = 1.75;
export const LODGE_CAPACITY = 2;
export const BEAVER_ARRIVAL_RATE = 0.01;
export const BEAVER_GROWTH_RATIO = 0.75;
export const WOOD_GNAWER_PRODUCTION_PER_TICK = 0.018;

export const MUD_PER_TICK = 0.125;
export const FIELD_PROTECTION_COST = 2.5;
export const WORKSHOP_COST = 25;
export const WORKSHOP_MULTIPLIER = 2;

export const SURVEY_WOOD = 15;
export const SURVEY_MUD = 5;
export const SURVEY_WORK = 10 * TICKS_PER_DAY;

export const SCIENCE_PER_TICK = 0.125;
export const RESEARCH_COST = 10;
export const IRRIGATOR_FIELDS = 3;
export const IRRIGATION_PER_FIELD = 0.315;
export const STORE_WOOD = 20;
export const STORE_CAPACITY = 2000;
