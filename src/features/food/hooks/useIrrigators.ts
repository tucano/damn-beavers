import { useBeaverStore } from '@/store/beaverStore';
import { useProjectStore } from '@/store/projectStore';
import { countWorkers } from '@/utils/beaverHealth';

export function useIrrigators() {
  const active = useProjectStore(state => state.irrigation);
  return useBeaverStore(state => active ? countWorkers(state.beavers, 'irrigator') : 0);
}
