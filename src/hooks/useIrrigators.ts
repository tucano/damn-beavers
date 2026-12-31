import { useBeaverStore } from '@/store/useBeaverStore';
import { useProjectStore } from '@/store/useProjectStore';

export function useIrrigators() {
  const active = useProjectStore(state => state.irrigation);
  return useBeaverStore(state => active ? state.beavers.filter(b => b.job === 'irrigator').length : 0);
}
