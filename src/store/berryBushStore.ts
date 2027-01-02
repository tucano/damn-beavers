import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryStore } from './resourceStore';
import { logActivity } from './logStore';
import { berryBushCost } from '@/utils/buildingCosts';
import type { BerryBushCounts } from '@/types/berryBush';

interface BerryBushState extends Pick<BerryBushCounts, 'berryBushes'> {
    plantBerryBush: () => void;
    reset: () => void;
}

export const useBerryBushStore = create<BerryBushState>()(
    persist(
        (set, get) => ({
            berryBushes: 0,
            plantBerryBush: () => {
                const { berryBushes } = get();
                const berryStore = useBerryStore.getState();
                const cost = berryBushCost(berryBushes);

                if (berryStore.berries >= cost) {
                    berryStore.adjustBalance(-cost);
                    set({ berryBushes: berryBushes + 1 });
                    logActivity({ kind: 'purchase', item: 'berryBush', count: berryBushes + 1 });
                }
            },
            reset: () => set({ berryBushes: 0 }),
        }),
        {
            name: 'berry-bush-storage',
            storage: saveStorage<BerryBushState>(),
        }
    )
);
