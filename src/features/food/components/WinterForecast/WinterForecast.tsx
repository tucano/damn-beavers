import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { winterForecast } from '@/utils/winter';

export function WinterForecast({ population, preview = false }: { population: number; preview?: boolean }) {
  const fields = useBerryFieldStore(state => state.berryFields);
  const irrigators = useIrrigators();
  const stored = useProjectStore(state => state.stored);
  const protectedFields = useProjectStore(state => state.protectedFields);
  const ticks = useTimeStore(state => state.ticks);
  const berries = useBerryStore(state => state.berries);
  const { current, days, balance } = winterForecast(ticks, population, fields, protectedFields, irrigators);
  const shortage = -balance - berries - stored;
  return (
    <span className="block mt-2 text-xs font-medium text-muted tabular-nums">
      {preview ? `If full after purchase (${population})` : `Current residents (${population})`} · {current ? 'Winter left' : 'Next winter'} · {days} {days === 1 ? 'day' : 'days'}
      <span className={shortage > 1e-9 ? 'block text-gold' : 'block text-moss'}>
        {balance >= 0 ? `+${balance.toFixed(2)} berries from surplus`
          : `${(-balance).toFixed(2)} berries needed · ${shortage > 1e-9 ? shortage.toFixed(2) + ' short today' : 'covered by stocks'}`}
      </span>
    </span>
  );
}
