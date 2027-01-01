import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { saveStorage } from '@/saves/saveStorage';

const initial = { berryField: false, gnawWood: false, batchWood: false, lodge: false };
type Discoveries = typeof initial;

interface ProgressionState extends Discoveries {
    discover: (available: Discoveries) => void;
    reset: () => void;
}

export const useProgressionStore = create<ProgressionState>()(persist(
    (set, get) => ({
        ...initial,
        discover: available => {
            const current = get();
            const next = {
                berryField: current.berryField || available.berryField,
                gnawWood: current.gnawWood || available.gnawWood,
                batchWood: current.batchWood || available.batchWood,
                lodge: current.lodge || available.lodge,
            };
            if (next.berryField === current.berryField && next.gnawWood === current.gnawWood
                && next.batchWood === current.batchWood && next.lodge === current.lodge) return;
            set(next);
        },
        reset: () => set(initial),
    }),
    {
        name: 'progression-storage',
        storage: saveStorage<ProgressionState>(),
        merge: (saved, current) => {
            const data = saved as Partial<Discoveries> | undefined;
            return {
                ...current,
                berryField: data?.berryField === true,
                gnawWood: data?.gnawWood === true,
                batchWood: data?.batchWood === true,
                lodge: data?.lodge === true,
            };
        },
    },
));
