import { getCapacity } from './useCapacityStore';
import { cappedBalance } from '@/utils/storage';
import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BerryState {
  berries: number;
  increaseBerries: (amount: number) => void;
  reset: () => void;
}

export const useBerryStore = create<BerryState>()(
  persist(
    (set) => ({
      berries: 0,
      increaseBerries: (amount: number) =>
        set((state) => {
          const next = state.berries + amount;
          if (!Number.isFinite(next)) return state;
          return { berries: cappedBalance(state.berries, next, getCapacity('berries')) };
        }),
      reset: () => set({ berries: 0 }),
    }),
    {
      name: 'berry-storage',
      storage: saveStorage<BerryState>(),
      merge: (saved, current) => {
          const value = (saved as Partial<BerryState> | undefined)?.berries;
          return typeof value === 'number' && Number.isFinite(value)
              ? { ...current, berries: Math.max(0, value) } : current;
      },
    }
  )
);
