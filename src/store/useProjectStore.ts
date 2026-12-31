import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useMudStore } from './useMudStore';
import { FIELD_PROTECTION_COST, WORKSHOP_COST, WORKSHOP_MULTIPLIER, WOOD_GNAWER_PRODUCTION_PER_TICK } from '@/config/game';
import { saveStorage } from './saveStorage';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

interface Projects {
  workshop: boolean;
  protectedFields: number;
  protectField: () => void;
  buildWorkshop: () => void;
  reset: () => void;
}

export const useProjectStore = create<Projects>()(persist(
  (set, get) => ({
    workshop: false,
    protectedFields: 0,
    protectField: () => {
      const { workshop, protectedFields } = get();
      const mud = useMudStore.getState();
      if (!workshop || protectedFields >= useBerryFieldStore.getState().berryFields
        || mud.mud < FIELD_PROTECTION_COST) return;
      mud.increaseMud(-FIELD_PROTECTION_COST);
      set({ protectedFields: protectedFields + 1 });
    },
    buildWorkshop: () => {
      const wood = useWoodStore.getState();
      if (get().workshop || !useLodgeStore.getState().lodges || wood.wood < WORKSHOP_COST) return;
      wood.increaseWood(-WORKSHOP_COST);
      set({ workshop: true });
    },
    reset: () => set({ workshop: false, protectedFields: 0 }),
  }),
  { name: 'project-storage', storage: saveStorage<Projects>() },
));

export const woodPerTick = ({ workshop }: Projects) =>
  WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? WORKSHOP_MULTIPLIER : 1);
