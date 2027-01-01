import { getCapacity } from './useCapacityStore';
import { cappedBalance } from '@/utils/storage';
import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MudState {
    mud: number;
    increaseMud: (amount: number) => void;
    reset: () => void;
}

export const useMudStore = create<MudState>()(
    persist(
        (set) => ({
            mud: 0,
            increaseMud: (amount: number) =>
                set((state) => {
                    const next = state.mud + amount;
                    if (!Number.isFinite(next)) return state;
                    return { mud: cappedBalance(state.mud, next, getCapacity('mud')) };
                }),
            reset: () => set({ mud: 0 }),
        }),
        {
            name: 'mud-storage',
            storage: saveStorage<MudState>(),
            merge: (saved, current) => {
                const value = (saved as Partial<MudState> | undefined)?.mud;
                return typeof value === 'number' && Number.isFinite(value)
                    ? { ...current, mud: Math.max(0, value) } : current;
            },
        }
    )
);
