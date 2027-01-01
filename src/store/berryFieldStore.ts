import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryStore } from './resourceStore';
import { berryFieldCost } from '@/utils/buildingCosts';
import type { BerryFieldCounts } from '@/types/berryField';

interface BerryFieldState extends Pick<BerryFieldCounts, 'berryFields'> {
    buildBerryField: () => void;
    reset: () => void;
}

export const useBerryFieldStore = create<BerryFieldState>()(
    persist(
        (set, get) => ({
            berryFields: 0,
            buildBerryField: () => {
                const { berryFields } = get();
                const berryStore = useBerryStore.getState();
                const cost = berryFieldCost(berryFields);

                if (berryStore.berries >= cost) {
                    berryStore.adjustBalance(-cost);
                    set({ berryFields: berryFields + 1 });
                }
            },
            reset: () => set({ berryFields: 0 }),
        }),
        {
            name: 'berry-field-storage',
            storage: saveStorage<BerryFieldState>(),
        }
    )
);
