import { getCapacity } from './useCapacityStore';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryFieldStore } from './useBerryFieldStore';
import { useMudStore } from './useMudStore';
import { useBerryStore } from './useBerryStore';
import {
  RESEARCH_COST, STORE_CAPACITY, STORE_WOOD, SURVEY_WORK, SURVEY_WOOD, SURVEY_MUD,
  SAWMILL_LEVELS, WORKSHOP_COST,
} from '@/config/game';
import { saveStorage } from './saveStorage';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from './useLodgeStore';
import { useWoodStore } from './useWoodStore';

const initial = {
  workshop: false, sawmill: 0, protectedFields: 0, survey: null as number | null,
  science: 0, irrigation: false, storage: false, stored: 0,
};

interface Projects {
  science: number;
  irrigation: boolean;
  storage: boolean;
  stored: number;
  research: (branch: 'irrigation' | 'storage') => void;
  transfer: (deposit: boolean) => void;
  sawmill: number;
  upgradeSawmill: () => void;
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
      const amount = deposit ? Math.min(food.berries, STORE_CAPACITY - stored)
        : -Math.min(stored, Math.max(0, getCapacity('berries') - food.berries));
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
    upgradeSawmill: () => {
      const { sawmill, science, survey } = get();
      if (survey !== SURVEY_WORK || sawmill >= SAWMILL_LEVELS) return;
      const cost = sawmillCost(sawmill);
      const wood = useWoodStore.getState();
      if (useLodgeStore.getState().lodges < cost.lodges || wood.wood < cost.wood || science < cost.science) return;
      wood.increaseWood(-cost.wood);
      set({ sawmill: sawmill + 1, science: science - cost.science });
    },
    protectField: () => {
      const { workshop, protectedFields } = get();
      const mud = useMudStore.getState();
      const cost = protectionCost(protectedFields);
      if (!workshop || protectedFields >= useBerryFieldStore.getState().berryFields
        || mud.mud < cost) return;
      mud.increaseMud(-cost);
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

export { woodPerTick } from '@/utils/economy';
