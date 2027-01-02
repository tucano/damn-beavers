import { useMudStore, useWoodStore } from './resourceStore';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryBushStore } from './berryBushStore';
import {
  RESEARCH_COST, SURVEY_WORK, SURVEY_WOOD, SURVEY_MUD,
  SAWMILL_LEVELS, WORKSHOP_COST,
} from '@/config/game';
import { saveStorage } from '@/saves/saveStorage';
import { PROJECT_SAVE_VERSION } from '@/config/runtime';
import { protectionCost, sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from './lodgeStore';
import { logActivity } from './logStore';
import type { ProjectProgress } from '@/types/project';
import { constructionTicks, projectConstruction, type Construction } from '@/utils/construction';

type ProjectConstruction = Construction<(typeof projectConstruction)[number]>;
const initial: ProjectProgress & { construction: ProjectConstruction } = {
  workshop: false, sawmill: 0, protectedBushes: 0, survey: null, surveyFailed: false,
  science: 0, irrigation: false, irrigatedBushes: 0,
  construction: {},
};

interface ProjectState extends ProjectProgress {
  construction: ProjectConstruction;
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
      set({ survey: 0, surveyFailed: false });
      logActivity({ kind: 'purchase', item: 'survey', count: 1 });
    },
    upgradeSawmill: () => {
      const { sawmill, science, survey, construction } = get();
      if (survey !== SURVEY_WORK || sawmill >= SAWMILL_LEVELS || construction.sawmill) return;
      const cost = sawmillCost(sawmill);
      const wood = useWoodStore.getState();
      if (useLodgeStore.getState().lodges < cost.lodges || wood.wood < cost.wood || science < cost.science) return;
      wood.adjustBalance(-cost.wood);
      set({ science: science - cost.science, construction: { ...construction, sawmill: constructionTicks('sawmill') } });
    },
    protectBush: () => {
      const { workshop, protectedBushes, construction } = get();
      const mud = useMudStore.getState();
      const cost = protectionCost(protectedBushes);
      if (!workshop || construction.riverbank || protectedBushes >= useBerryBushStore.getState().berryBushes
        || mud.mud < cost) return;
      mud.adjustBalance(-cost);
      set({ construction: { ...construction, riverbank: constructionTicks('riverbank') } });
    },
    buildWorkshop: () => {
      const wood = useWoodStore.getState();
      const { workshop, construction } = get();
      if (workshop || construction.workshop || !useLodgeStore.getState().lodges || wood.wood < WORKSHOP_COST) return;
      wood.adjustBalance(-WORKSHOP_COST);
      set({ construction: { ...construction, workshop: constructionTicks('workshop') } });
    },
    reset: () => set(initial),
  }),
  { name: 'project-storage', version: PROJECT_SAVE_VERSION, storage: saveStorage<typeof initial>() },
));

