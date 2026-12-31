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
                    return { wood: Math.max(0, next) };
                }),
            gnawWood: () => {
                const food = useBerryStore.getState();
                if (food.berries < BERRIES_PER_WOOD) return;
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
