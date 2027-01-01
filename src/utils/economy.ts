import {
    BERRIES_PER_WOOD, BERRY_CONSUMPTION_PER_TICK, LODGE_CAPACITY,
    TICKS_PER_DAY, WOOD_RESERVE_DAYS, WOOD_GNAWER_PRODUCTION_PER_TICK,
    SAWMILL_MULTIPLIER, WORKSHOP_MULTIPLIER,
} from '../config/game.ts';

export function foodReserve(lodges: number, population: number) {
    // Protect the first settlers even when converting before the first lodge.
    const mouths = Math.max(LODGE_CAPACITY, lodges * LODGE_CAPACITY, population);
    return mouths * (BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY) * WOOD_RESERVE_DAYS;
}

export function surplusWood(berries: number, reserve: number) {
    const units = Math.floor((berries - reserve) / BERRIES_PER_WOOD);
    return units > 0 && Number.isSafeInteger(units * BERRIES_PER_WOOD) ? units : 0;
}

export function woodPerTick({ workshop, sawmill }: { workshop: boolean; sawmill: number }) {
    return WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? WORKSHOP_MULTIPLIER * SAWMILL_MULTIPLIER ** sawmill : 1);
}
