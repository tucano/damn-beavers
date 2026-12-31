import {
    BERRIES_PER_WOOD, BERRY_CONSUMPTION_PER_TICK, LODGE_CAPACITY,
    TICKS_PER_DAY, WOOD_RESERVE_DAYS,
} from '@/config/game';
import { useBeaverStore } from './useBeaverStore';
import { useBerryStore } from './useBerryStore';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

export function foodReserve(lodges: number, population: number) {
    // Protect the first settlers even when converting before the first lodge.
    const mouths = Math.max(LODGE_CAPACITY, lodges * LODGE_CAPACITY, population);
    return mouths * (BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY) * WOOD_RESERVE_DAYS;
}

export function surplusWood(berries: number, reserve: number) {
    const units = Math.floor((berries - reserve) / BERRIES_PER_WOOD);
    return units > 0 && Number.isSafeInteger(units * BERRIES_PER_WOOD) ? units : 0;
}

export function convertSurplus(previewedWood: number) {
    if (!Number.isSafeInteger(previewedWood) || previewedWood <= 0) return;
    const food = useBerryStore.getState();
    const wood = useWoodStore.getState();
    const reserve = foodReserve(
        useLodgeStore.getState().lodges,
        useBeaverStore.getState().beavers.length,
    );
    // Recheck the latest colony and never spend more than the displayed amount.
    const units = Math.min(previewedWood, surplusWood(food.berries, reserve));
    const cost = units * BERRIES_PER_WOOD;
    if (!units || food.berries - cost < reserve || wood.wood + units === wood.wood) return;
    food.increaseBerries(-cost);
    wood.increaseWood(units);
}
