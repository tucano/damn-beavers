import { DEFAULT_GAME_CONFIG } from '../config/game.ts';

export function createBuildingCosts(config = DEFAULT_GAME_CONFIG) {
    return {
        berryFieldCost: (owned: number) =>
            Math.floor(config.BERRY_FIELD_BASE_COST * config.BERRY_FIELD_PRICE_RATIO ** owned),

        lodgeCost: (owned: number) =>
            Math.floor(config.LODGE_BASE_COST_WOOD * config.LODGE_PRICE_RATIO ** owned),

        protectionCost: (protectedFields: number) =>
            Math.ceil(config.FIELD_PROTECTION_BASE_DAYS * config.FIELD_PROTECTION_PRICE_RATIO ** protectedFields)
            * config.MUD_PER_TICK * config.TICKS_PER_DAY,

        sawmillCost: (level: number) => ({
            lodges: config.SAWMILL_MIN_LODGES + level,
            wood: config.SAWMILL_BASE_WOOD * config.SAWMILL_PRICE_RATIO ** level,
            science: config.SAWMILL_BASE_SCIENCE * config.SAWMILL_PRICE_RATIO ** level,
        }),
    };
}

export const { berryFieldCost, lodgeCost, protectionCost, sawmillCost } = createBuildingCosts();
