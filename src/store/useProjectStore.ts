import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useMudStore } from './useMudStore';
import { useBerryStore } from './useBerryStore';
import {
  RESEARCH_COST, STORE_CAPACITY, STORE_WOOD, SURVEY_WORK, SURVEY_WOOD, SURVEY_MUD,
  FIELD_PROTECTION_COST, WORKSHOP_COST, WORKSHOP_MULTIPLIER, WOOD_GNAWER_PRODUCTION_PER_TICK,
} from '@/config/game';
import { saveStorage } from './saveStorage';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

const initial = {
  workshop: false, protectedFields: 0, survey: null as number | null,
  science: 0, irrigation: false, storage: false, stored: 0,
};

interface Projects {
  science: number;
  irrigation: boolean;
  storage: boolean;
  stored: number;
  research: (branch: 'irrigation' | 'storage') => void;
  transfer: (deposit: boolean) => void;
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
    ...initial,
    research: branch => {
      const state = get();
      const wood = useWoodStore.getState();
      if (state.survey !== SURVEY_WORK || state[branch] || state.science < RESEARCH_COST) return;
      if (branch === 'storage') {
        if (wood.wood < STORE_WOOD) return;
        wood.increaseWood(-STORE_WOOD);
      }
      set({ [branch]: true, science: state.science - RESEARCH_COST });
    },
    transfer: deposit => {
      const { storage, stored } = get();
      if (!storage) return;
      const food = useBerryStore.getState();
      const amount = deposit ? Math.min(food.berries, STORE_CAPACITY - stored) : -stored;
      if (!amount || food.berries - amount === food.berries || stored + amount === stored) return;
      food.increaseBerries(-amount);
      set({ stored: stored + amount });
    },
    startSurvey: () => {
      const wood = useWoodStore.getState();
      const mud = useMudStore.getState();
      if (!get().workshop || get().survey !== null || wood.wood < SURVEY_WOOD || mud.mud < SURVEY_MUD) return;
      wood.increaseWood(-SURVEY_WOOD);
      mud.increaseMud(-SURVEY_MUD);
      set({ survey: 0 });
    },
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
    reset: () => set(initial),
  }),
  { name: 'project-storage', storage: saveStorage<Projects>() },
));

export const woodPerTick = ({ workshop }: Projects) =>
  WOOD_GNAWER_PRODUCTION_PER_TICK * (workshop ? WORKSHOP_MULTIPLIER : 1);
