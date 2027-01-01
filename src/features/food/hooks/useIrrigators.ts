import { useBeaverStore } from '@/store/beaverStore';
import { useProjectStore } from '@/store/projectStore';

export function useIrrigators() {
  const active = useProjectStore(state => state.irrigation);
  return useBeaverStore(state => active ? state.beavers.filter(b => b.job === 'irrigator').length : 0);
}
