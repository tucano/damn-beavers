import { getCapacity, useBerryStore, useMudStore, useWoodStore } from './resourceStore';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryFieldStore } from './berryFieldStore';
import {
  RESEARCH_COST, STORE_CAPACITY, STORE_WOOD, SURVEY_WORK, SURVEY_WOOD, SURVEY_MUD,
  SAWMILL_LEVELS, WORKSHOP_COST,
} from '@/config/game';
import { saveStorage } from '@/saves/saveStorage';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from './lodgeStore';
import type { BerryFieldCounts } from '@/types/berryField';

const initial = {
  workshop: false, sawmill: 0, protectedFields: 0, survey: null as number | null,
  science: 0, irrigation: false, storage: false, stored: 0,
};

interface Projects extends Pick<BerryFieldCounts, 'protectedFields'> {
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
        wood.adjustBalance(-STORE_WOOD);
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
      food.adjustBalance(-amount);
      set({ stored: stored + amount });
    },
    startSurvey: () => {
      const wood = useWoodStore.getState();
      const mud = useMudStore.getState();
      if (!get().workshop || get().survey !== null || wood.wood < SURVEY_WOOD || mud.mud < SURVEY_MUD) return;
      wood.adjustBalance(-SURVEY_WOOD);
      mud.adjustBalance(-SURVEY_MUD);
      set({ survey: 0 });
    },
    upgradeSawmill: () => {
      const { sawmill, science, survey } = get();
      if (survey !== SURVEY_WORK || sawmill >= SAWMILL_LEVELS) return;
      const cost = sawmillCost(sawmill);
      const wood = useWoodStore.getState();
      if (useLodgeStore.getState().lodges < cost.lodges || wood.wood < cost.wood || science < cost.science) return;
      wood.adjustBalance(-cost.wood);
      set({ sawmill: sawmill + 1, science: science - cost.science });
    },
    protectField: () => {
      const { workshop, protectedFields } = get();
      const mud = useMudStore.getState();
      const cost = protectionCost(protectedFields);
      if (!workshop || protectedFields >= useBerryFieldStore.getState().berryFields
        || mud.mud < cost) return;
      mud.adjustBalance(-cost);
      set({ protectedFields: protectedFields + 1 });
    },
    buildWorkshop: () => {
      const wood = useWoodStore.getState();
      if (get().workshop || !useLodgeStore.getState().lodges || wood.wood < WORKSHOP_COST) return;
      wood.adjustBalance(-WORKSHOP_COST);
      set({ workshop: true });
    },
    reset: () => set(initial),
  }),
  { name: 'project-storage', storage: saveStorage<Projects>() },
));

