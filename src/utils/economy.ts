import { DEFAULT_GAME_CONFIG } from '../config/game.ts';

export function housingCapacity(lodges: number, config = DEFAULT_GAME_CONFIG) {
    return lodges * config.LODGE_CAPACITY;
}

export function foodReserve(lodges: number, population: number, config = DEFAULT_GAME_CONFIG) {
    // Protect the first settlers even when converting before the first lodge.
    const mouths = Math.max(config.LODGE_CAPACITY, housingCapacity(lodges, config), population);
    return mouths * config.BERRY_CONSUMPTION_PER_DAY * config.WOOD_RESERVE_DAYS;
}

export function surplusWood(berries: number, reserve: number, config = DEFAULT_GAME_CONFIG) {
    const units = Math.floor((berries - reserve) / config.BERRIES_PER_WOOD);
    return units > 0 && Number.isSafeInteger(units * config.BERRIES_PER_WOOD) ? units : 0;
}

export function woodPerTick({ workshop, sawmill }: { workshop: boolean; sawmill: number }, config = DEFAULT_GAME_CONFIG) {
    return config.WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? config.WORKSHOP_MULTIPLIER * config.SAWMILL_MULTIPLIER ** sawmill : 1);
}
