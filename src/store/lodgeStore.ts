import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useWoodStore } from './resourceStore';
import { lodgeCost } from '@/utils/buildingCosts';
import { constructionTicks, type Construction } from '@/utils/construction';

interface LodgeState {
    lodges: number;
    construction: Construction<'lodge'>;
    buildLodge: () => void;
    reset: () => void;
}

export const useLodgeStore = create<LodgeState>()(
    persist(
        (set, get) => ({
            lodges: 0,
            construction: {},
            buildLodge: () => {
                const { lodges, construction } = get();
                const woodStore = useWoodStore.getState();

                const woodCost = lodgeCost(lodges);

                if (!construction.lodge && woodStore.wood >= woodCost) {
                    woodStore.adjustBalance(-woodCost);
                    set({ construction: { lodge: constructionTicks('lodge') } });
                }
            },
            reset: () => set({ lodges: 0, construction: {} }),
        }),
        {
            name: 'lodge-storage',
            storage: saveStorage<LodgeState>(),
        }
    )
);
