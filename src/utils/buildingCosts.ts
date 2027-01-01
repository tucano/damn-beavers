import { DEFAULT_GAME_CONFIG } from '../config/game.ts';

export function berryFieldCost(owned: number, config = DEFAULT_GAME_CONFIG) {
    return Math.floor(config.BERRY_FIELD_BASE_COST * config.BERRY_FIELD_PRICE_RATIO ** owned);
}

export function lodgeCost(owned: number, config = DEFAULT_GAME_CONFIG) {
    return Math.floor(config.LODGE_BASE_COST_WOOD * config.LODGE_PRICE_RATIO ** owned);
}

export function protectionCost(protectedFields: number, config = DEFAULT_GAME_CONFIG) {
    const days = Math.ceil(config.FIELD_PROTECTION_BASE_DAYS * config.FIELD_PROTECTION_PRICE_RATIO ** protectedFields);
    return days * config.MUD_PER_DAY;
}

export function sawmillCost(level: number, config = DEFAULT_GAME_CONFIG) {
    const multiplier = config.SAWMILL_PRICE_RATIO ** level;
    return {
        lodges: config.SAWMILL_MIN_LODGES + level,
        wood: config.SAWMILL_BASE_WOOD * multiplier,
        science: config.SAWMILL_BASE_SCIENCE * multiplier,
    };
}
