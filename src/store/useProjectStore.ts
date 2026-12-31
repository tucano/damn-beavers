import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useMudStore } from './useMudStore';
import { SURVEY_WOOD, SURVEY_MUD, FIELD_PROTECTION_COST, WORKSHOP_COST, WORKSHOP_MULTIPLIER, WOOD_GNAWER_PRODUCTION_PER_TICK } from '@/config/game';
import { saveStorage } from './saveStorage';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

interface Projects {
  workshop: boolean;
  survey: number | null;
  startSurvey: () => void;
  protectedFields: number;
  protectField: () => void;
  buildWorkshop: () => void;
  reset: () => void;
}

export const useProjectStore = create<Projects>()(persist(
  (set, get) => ({
    workshop: false,
    survey: null,
    startSurvey: () => {
      const wood = useWoodStore.getState();
      const mud = useMudStore.getState();
      if (!get().workshop || get().survey !== null || wood.wood < SURVEY_WOOD || mud.mud < SURVEY_MUD) return;
      wood.increaseWood(-SURVEY_WOOD);
      mud.increaseMud(-SURVEY_MUD);
      set({ survey: 0 });
    },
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
    reset: () => set({ workshop: false, protectedFields: 0, survey: null }),
  }),
  { name: 'project-storage', storage: saveStorage<Projects>() },
));

export const woodPerTick = ({ workshop }: Projects) =>
  WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? WORKSHOP_MULTIPLIER : 1);
