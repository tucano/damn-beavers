import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storageCapacity, cappedBalance, emptyBuildings, storageCost, type Amounts, type Resource } from '@/utils/storage';
import { saveStorage } from '@/saves/saveStorage';
import { constructionTicks, type Construction } from '@/utils/construction';

interface CapacityState {
  buildings: Amounts;
  construction: Construction<Resource>;
  reset: () => void;
}

export const useCapacityStore = create<CapacityState>()(persist(
  set => ({ buildings: emptyBuildings, construction: {}, reset: () => set({ buildings: emptyBuildings, construction: {} }) }),
  { name: 'capacity-storage', storage: saveStorage<CapacityState>() },
));

export function getCapacity(resource: Resource) {
  return storageCapacity(resource, useCapacityStore.getState().buildings[resource]);
}

export function useCapacity(resource: Resource) {
  return useCapacityStore(state => storageCapacity(resource, state.buildings[resource]));
}

type Balance = 'berries' | 'wood' | 'mud';
type BalanceState<K extends Balance> = Record<K, number> & {
  adjustBalance: (amount: number) => void;
  reset: () => void;
};

function createBalanceStore<K extends Balance>(resource: K, saveKey: string) {
  const balance = (amount: number) => ({ [resource]: amount }) as Record<K, number>;

  return create<BalanceState<K>>()(persist(
    set => ({
      ...balance(0),
      adjustBalance: amount => set(state => {
        const previous = state[resource];
        const next = previous + amount;
        if (!Number.isFinite(next)) return state;
        return { ...state, ...balance(cappedBalance(previous, next, getCapacity(resource))) };
      }),
      reset: () => set(state => ({ ...state, ...balance(0) })),
    }),
    {
      name: saveKey,
      storage: saveStorage<BalanceState<K>>(),
      merge: (saved, current) => {
        const amount = (saved as Partial<Record<K, unknown>> | undefined)?.[resource];
        return typeof amount === 'number' && Number.isFinite(amount)
          ? { ...current, ...balance(Math.max(0, amount)) }
          : current;
      },
    },
  ));
}

export const useBerryStore = createBalanceStore('berries', 'berry-storage');
export const useWoodStore = createBalanceStore('wood', 'wood-storage');
export const useMudStore = createBalanceStore('mud', 'mud-storage');

export function buildStorage(resource: Resource) {
  const { buildings, construction } = useCapacityStore.getState();
  const cost = storageCost(resource, buildings[resource]);
  const wood = useWoodStore.getState();
  if (construction[resource] || wood.wood < cost || !Number.isSafeInteger(cost)) return;
  wood.adjustBalance(-cost);
  useCapacityStore.setState({ construction: { ...construction, [resource]: constructionTicks(resource) } });
}
