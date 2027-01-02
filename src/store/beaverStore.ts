import { MAX_BEAVER_HEALTH } from '@/config/game';
import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Beaver, JobId } from '@/types/beaver';
import { getRandomBeaverName } from '@/utils/beaverNames';
import { canWork, staminaFor } from '@/utils/beaverHealth';
import { useTimeStore } from './timeStore';

interface BeaverState {
  beavers: Beaver[];
  addBeavers: (by: number) => void;
  setBeavers: (beavers: Beaver[]) => void;
  assignJob: (job: JobId, count: number) => void;
  unassignJob: (job: JobId, count: number) => void;
  reset: () => void;
}

export const useBeaverStore = create<BeaverState>()(
  persist(
    (set) => ({
      beavers: [],
      addBeavers: (by) =>
        set((state) => ({
          beavers: [
            ...state.beavers,
            ...Array.from({ length: by }, (_, index) => ({
              name: getRandomBeaverName(),
              age: 0,
              health: MAX_BEAVER_HEALTH,
              stamina: staminaFor(state.beavers.length + index),
              job: undefined,
              birthday: useTimeStore.getState().days,
            })),
          ],
        })),
      setBeavers: (beavers) => set({ beavers }),
      assignJob: (job, count) =>
        set((state) => {
          let assigned = 0;
          const newBeavers = state.beavers.map((b) => {
            if (assigned < count && !b.job && canWork(b)) {
              assigned++;
              return { ...b, job };
            }
            return b;
          });
          return { beavers: newBeavers };
        }),
      unassignJob: (job, count) =>
        set((state) => {
          let unassigned = 0;
          const newBeavers = state.beavers.map((b) => {
            if (unassigned < count && b.job === job) {
              unassigned++;
              return { ...b, job: undefined };
            }
            return b;
          });
          return { beavers: newBeavers };
        }),
      reset: () => set({ beavers: [] }),
    }),
    {
      name: 'beaver-storage',
      storage: saveStorage<BeaverState>(),
    },
  ),
);
