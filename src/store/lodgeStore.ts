import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useWoodStore } from './resourceStore';
import { logActivity } from './logStore';
import { lodgeCost } from '@/utils/buildingCosts';

interface LodgeState {
    lodges: number;
    buildLodge: () => void;
    reset: () => void;
}

export const useLodgeStore = create<LodgeState>()(
    persist(
        (set, get) => ({
            lodges: 0,
            buildLodge: () => {
                const { lodges } = get();
                const woodStore = useWoodStore.getState();

                const woodCost = lodgeCost(lodges);

                if (woodStore.wood >= woodCost) {
                    woodStore.adjustBalance(-woodCost);
                    set({ lodges: lodges + 1 });
                    logActivity({ kind: 'purchase', item: 'lodge', count: lodges + 1 });
                }
            },
            reset: () => set({ lodges: 0 }),
        }),
        {
            name: 'lodge-storage',
            storage: saveStorage<LodgeState>(),
        }
    )
);
