import {
    FIELD_PROTECTION_BASE_DAYS, FIELD_PROTECTION_PRICE_RATIO, MUD_PER_TICK, TICKS_PER_DAY,
    SAWMILL_BASE_SCIENCE, SAWMILL_BASE_WOOD, SAWMILL_MIN_LODGES, SAWMILL_PRICE_RATIO,
    BERRY_FIELD_BASE_COST, BERRY_FIELD_PRICE_RATIO,
    LODGE_BASE_COST_WOOD, LODGE_PRICE_RATIO,
} from '../config/game.ts';

export const berryFieldCost = (owned: number) =>
    Math.floor(BERRY_FIELD_BASE_COST * BERRY_FIELD_PRICE_RATIO ** owned);

export const lodgeCost = (owned: number) =>
    Math.floor(LODGE_BASE_COST_WOOD * LODGE_PRICE_RATIO ** owned);

export const protectionCost = (protectedFields: number) =>
    Math.ceil(FIELD_PROTECTION_BASE_DAYS * FIELD_PROTECTION_PRICE_RATIO ** protectedFields)
    * MUD_PER_TICK * TICKS_PER_DAY;

export const sawmillCost = (level: number) => ({
    lodges: SAWMILL_MIN_LODGES + level,
    wood: SAWMILL_BASE_WOOD * SAWMILL_PRICE_RATIO ** level,
    science: SAWMILL_BASE_SCIENCE * SAWMILL_PRICE_RATIO ** level,
});
