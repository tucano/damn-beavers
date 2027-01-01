import { BERRIES_PER_WOOD } from '@/config/game';
import { foodReserve, surplusWood } from '@/utils/economy';
import { woodSpace } from '@/utils/storage';
import { useBeaverStore } from '@/store/beaverStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { getCapacity, useBerryStore, useWoodStore } from '@/store/resourceStore';

export function gnawWood() {
    const food = useBerryStore.getState();
    const wood = useWoodStore.getState();
    if (food.berries < BERRIES_PER_WOOD || !woodSpace(wood.wood, getCapacity('wood'))) return;
    food.adjustBalance(-BERRIES_PER_WOOD);
    wood.adjustBalance(1);
}

export function convertSurplusToWood(previewedWood: number) {
    if (!Number.isSafeInteger(previewedWood) || previewedWood <= 0) return;
    const food = useBerryStore.getState();
    const wood = useWoodStore.getState();
    const reserve = foodReserve(
        useLodgeStore.getState().lodges,
        useBeaverStore.getState().beavers.length,
    );
    // Recheck the latest colony and never spend more than the displayed amount.
    const units = Math.min(previewedWood, woodSpace(wood.wood, getCapacity('wood')), surplusWood(food.berries, reserve));
    const cost = units * BERRIES_PER_WOOD;
    if (!units || food.berries - cost < reserve || wood.wood + units === wood.wood) return;
    food.adjustBalance(-cost);
    wood.adjustBalance(units);
}
