import { useMudStore, useWoodStore } from './resourceStore';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryBushStore } from './berryBushStore';
import {
  RESEARCH_COST, SURVEY_WORK, SURVEY_WOOD, SURVEY_MUD,
  SAWMILL_LEVELS, WORKSHOP_COST,
} from '@/config/game';
import { saveStorage } from '@/saves/saveStorage';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from './lodgeStore';
import { logActivity } from './logStore';
import type { ProjectProgress } from '@/types/project';

const initial: ProjectProgress = {
  workshop: false, sawmill: 0, protectedBushes: 0, survey: null,
  science: 0, irrigation: false, irrigatedBushes: 0,
};

interface ProjectState extends ProjectProgress {
  researchIrrigation: () => void;
  upgradeSawmill: () => void;
  startSurvey: () => void;
  protectBush: () => void;
  buildWorkshop: () => void;
  reset: () => void;
}

export const useProjectStore = create<ProjectState>()(persist(
  (set, get) => ({
    ...initial,
    researchIrrigation: () => {
      const { survey, irrigation, science } = get();
      if (survey !== SURVEY_WORK || irrigation || science < RESEARCH_COST) return;
      set({ irrigation: true, science: science - RESEARCH_COST });
      logActivity({ kind: 'purchase', item: 'irrigation', count: 1 });
    },
    startSurvey: () => {
      const wood = useWoodStore.getState();
      const mud = useMudStore.getState();
      if (!get().workshop || get().survey !== null || wood.wood < SURVEY_WOOD || mud.mud < SURVEY_MUD) return;
      wood.adjustBalance(-SURVEY_WOOD);
      mud.adjustBalance(-SURVEY_MUD);
      set({ survey: 0 });
      logActivity({ kind: 'purchase', item: 'survey', count: 1 });
    },
    upgradeSawmill: () => {
      const { sawmill, science, survey } = get();
      if (survey !== SURVEY_WORK || sawmill >= SAWMILL_LEVELS) return;
      const cost = sawmillCost(sawmill);
      const wood = useWoodStore.getState();
      if (useLodgeStore.getState().lodges < cost.lodges || wood.wood < cost.wood || science < cost.science) return;
      wood.adjustBalance(-cost.wood);
      set({ sawmill: sawmill + 1, science: science - cost.science });
      logActivity({ kind: 'purchase', item: 'sawmill', count: sawmill + 1 });
    },
    protectBush: () => {
      const { workshop, protectedBushes } = get();
      const mud = useMudStore.getState();
      const cost = protectionCost(protectedBushes);
      if (!workshop || protectedBushes >= useBerryBushStore.getState().berryBushes
        || mud.mud < cost) return;
      mud.adjustBalance(-cost);
      set({ protectedBushes: protectedBushes + 1 });
      logActivity({ kind: 'purchase', item: 'riverbank', count: protectedBushes + 1 });
    },
    buildWorkshop: () => {
      const wood = useWoodStore.getState();
      if (get().workshop || !useLodgeStore.getState().lodges || wood.wood < WORKSHOP_COST) return;
      wood.adjustBalance(-WORKSHOP_COST);
      set({ workshop: true });
      logActivity({ kind: 'purchase', item: 'workshop', count: 1 });
    },
    reset: () => set(initial),
  }),
  { name: 'project-storage', storage: saveStorage<ProjectProgress>() },
));

