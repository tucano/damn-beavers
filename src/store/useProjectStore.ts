import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WORKSHOP_COST, WORKSHOP_MULTIPLIER, WOOD_GNAWER_PRODUCTION_PER_TICK } from '@/config/game';
import { saveStorage } from './saveStorage';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

interface Projects {
  workshop: boolean;
  buildWorkshop: () => void;
  reset: () => void;
}

export const useProjectStore = create<Projects>()(persist(
  (set, get) => ({
    workshop: false,
    buildWorkshop: () => {
      const wood = useWoodStore.getState();
      if (get().workshop || !useLodgeStore.getState().lodges || wood.wood < WORKSHOP_COST) return;
      wood.increaseWood(-WORKSHOP_COST);
      set({ workshop: true });
    },
    reset: () => set({ workshop: false }),
  }),
  { name: 'project-storage', storage: saveStorage<Projects>() },
));

export const woodPerTick = ({ workshop }: Projects) =>
  WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? WORKSHOP_MULTIPLIER : 1);
