import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useBerryStore } from './useBerryStore';
import {
    BERRY_FIELD_BASE_COST,
    BERRY_FIELD_PRICE_RATIO
} from '@/config/game';

interface BerryFieldState {
    berryFields: number;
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
                const cost = Math.floor(BERRY_FIELD_BASE_COST * Math.pow(BERRY_FIELD_PRICE_RATIO, berryFields));

                if (berryStore.berries >= cost) {
                    berryStore.increaseBerries(-cost);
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
