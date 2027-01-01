import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { capacity, emptyBuildings, type Amounts, type Resource } from '@/utils/storage';
import { saveStorage } from './saveStorage';

interface CapacityState {
  buildings: Amounts;
  reset: () => void;
}

export const useCapacityStore = create<CapacityState>()(persist(
  set => ({ buildings: emptyBuildings, reset: () => set({ buildings: emptyBuildings }) }),
  { name: 'capacity-storage', storage: saveStorage<CapacityState>() },
));

export function getCapacity(resource: Resource) {
  return capacity(resource, useCapacityStore.getState().buildings[resource]);
}

export function useCapacity(resource: Resource) {
  return useCapacityStore(state => capacity(resource, state.buildings[resource]));
}
