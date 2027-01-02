import { useBeaverStore } from '@/store/beaverStore';
import { useProjectStore } from '@/store/projectStore';
import { countWorkers } from '@/utils/beaverHealth';
import { irrigationCapacity } from '@/utils/jobResources';

export function useIrrigationCoverage() {
  const installed = useProjectStore(state => state.irrigation ? state.irrigatedBushes : 0);
  return useBeaverStore(state => installed > 0
    ? irrigationCapacity(installed, countWorkers(state.beavers, 'irrigator'))
    : 0);
}
