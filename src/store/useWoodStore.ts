import { getCapacity, useCapacityStore } from './useCapacityStore';
import { cappedBalance, storageCost, woodSpace, type Resource } from '@/utils/storage';
import { BERRIES_PER_WOOD } from '@/config/game';
import { useBerryStore } from './useBerryStore';
import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WoodState {
    wood: number;
    increaseWood: (amount: number) => void;
    gnawWood: () => void;
    reset: () => void;
}

export const useWoodStore = create<WoodState>()(
    persist(
        (set, get) => ({
            wood: 0,
            increaseWood: (amount: number) =>
                set((state) => {
                    const next = state.wood + amount;
                    if (!Number.isFinite(next)) return state;
                    return { wood: cappedBalance(state.wood, next, getCapacity('wood')) };
                }),
            gnawWood: () => {
                const food = useBerryStore.getState();
                if (food.berries < BERRIES_PER_WOOD || !woodSpace(get().wood, getCapacity('wood'))) return;
                food.increaseBerries(-BERRIES_PER_WOOD);
                get().increaseWood(1);
            },
            reset: () => set({ wood: 0 }),
        }),
        {
            name: 'wood-storage',
            storage: saveStorage<WoodState>(),
            merge: (saved, current) => {
                const value = (saved as Partial<WoodState> | undefined)?.wood;
                return typeof value === 'number' && Number.isFinite(value)
                    ? { ...current, wood: Math.max(0, value) } : current;
            },
        }
    )
);

export function buildStorage(resource: Resource) {
    const { buildings } = useCapacityStore.getState();
    const cost = storageCost(resource, buildings[resource]);
    const wood = useWoodStore.getState();
    if (wood.wood < cost || !Number.isSafeInteger(cost)) return;
    wood.increaseWood(-cost);
    useCapacityStore.setState({ buildings: { ...buildings, [resource]: buildings[resource] + 1 } });
}
