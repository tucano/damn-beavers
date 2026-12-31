import { BERRY_CONSUMPTION_PER_TICK, TICKS_PER_DAY } from '@/config/game';
import { harvestPerTick } from '@/utils/berryYield';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { winterForecast } from '@/utils/winter';

export function WinterForecast({ population, preview = false }: { population: number; preview?: boolean }) {
  const fields = useBerryFieldStore(state => state.berryFields);
  const irrigators = useIrrigators();
  const stored = useProjectStore(state => preview ? 0 : state.stored);
  const protectedFields = useProjectStore(state => state.protectedFields);
  const ticks = useTimeStore(state => preview ? 0 : state.ticks);
  const berries = useBerryStore(state => preview ? 0 : state.berries);
  const { current, days, balance } = winterForecast(ticks, population, fields, protectedFields, irrigators);
  if (preview) {
    const demand = population * BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY;
    const harvest = harvestPerTick(fields, 0, protectedFields, irrigators) * TICKS_PER_DAY;
    const net = harvest - demand;
    return (
      <span className="block mt-2 text-xs font-medium text-muted tabular-nums">
        If all {population} housing places are filled
        <span className="block">Winter food needed: {demand.toFixed(2)} berries/day · Fields produce: {harvest.toFixed(2)}/day</span>
        <span className={net < 0 ? 'block text-gold' : 'block text-moss'}>
          {net < 0 ? `Daily shortfall: ${(-net).toFixed(2)} berries` : `Daily surplus: ${net.toFixed(2)} berries`}
        </span>
      </span>
    );
  }
  const shortage = -balance - berries - stored;
  return (
    <span className="block mt-2 text-xs font-medium text-muted tabular-nums">
      {`Current residents (${population})`} · {current ? 'Winter left' : 'Next winter'} · {days} {days === 1 ? 'day' : 'days'}
      <span className={shortage > 1e-9 ? 'block text-gold' : 'block text-moss'}>
        {balance >= 0 ? `+${balance.toFixed(2)} berries from surplus`
          : `${(-balance).toFixed(2)} berries needed · ${shortage > 1e-9 ? shortage.toFixed(2) + ' short today' : 'covered by stocks'}`}
      </span>
    </span>
  );
}
