import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WoodState {
    wood: number;
    increaseWood: (amount: number) => void;
    reset: () => void;
}

export const useWoodStore = create<WoodState>()(
    persist(
        (set) => ({
            wood: 0,
            increaseWood: (amount: number) =>
                set((state) => {
                    const next = state.wood + amount;
                    if (!Number.isFinite(next)) return state;
                    return { wood: Math.max(0, next) };
                }),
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
