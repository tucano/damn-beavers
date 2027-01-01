import { getCapacity } from './useCapacityStore';
import { woodSpace } from '@/utils/storage';
import { BERRIES_PER_WOOD } from '@/config/game';
import { foodReserve, surplusWood } from '@/utils/economy';
export { foodReserve, surplusWood };
import { useBeaverStore } from './useBeaverStore';
import { useBerryStore } from './useBerryStore';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

export function convertSurplus(previewedWood: number) {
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
    food.increaseBerries(-cost);
    wood.increaseWood(units);
}
