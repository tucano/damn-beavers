import { formatRate } from '@/utils/numberHelper';
import { BERRY_CONSUMPTION_PER_TICK, TICKS_PER_DAY } from '@/config/game';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { winterForecast } from '@/utils/winter';

export function WinterForecast({ population, preview = false, spending }: { population: number; preview?: boolean; spending?: number }) {
  const fields = useBerryFieldStore(state => state.berryFields);
  const irrigators = useIrrigators();
  const stored = useProjectStore(state => preview ? 0 : state.stored);
  const protectedFields = useProjectStore(state => state.protectedFields);
  const ticks = useTimeStore(state => state.ticks);
  const berries = useBerryStore(state => preview ? 0 : state.berries);
  const { current, days, balance, harvest: perTick } = winterForecast(ticks, population, fields, protectedFields, irrigators);
  if (preview) {
    const demand = population * BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY;
    const harvest = perTick * TICKS_PER_DAY;
    const net = harvest - demand;
    return (
      <span className="block mt-2 text-xs font-medium text-muted tabular-nums">
        If all {population} housing places are filled
        <span className="block">Winter food needed: {demand.toFixed(2)} berries/day · Fields produce: {formatRate(harvest)}/day</span>
        <span className={net < 0 ? 'block text-gold' : 'block text-moss'}>
          {net < 0 ? `Daily shortfall: ${formatRate(-net)} berries` : `Daily surplus: ${formatRate(net)} berries`}
        </span>
      </span>
    );
  }
  const shortage = -balance - berries - stored;
  if (spending !== undefined) {
    if (balance >= 0) return null;
    const after = berries + stored - spending;
    const gap = shortage + spending;
    return (
      <div className="rounded-lg bg-inset p-3 text-xs text-muted tabular-nums">
        <p>{current ? 'Winter left' : 'Next winter'} · {days} {days === 1 ? 'day' : 'days'} · {population} {population === 1 ? 'resident' : 'residents'}</p>
        <p>Harvest {formatRate(perTick * TICKS_PER_DAY)}/day · Reserve needed {(-balance).toFixed(2)} berries</p>
        {spending > 0 && <p>Current food: {(berries + stored).toFixed(2)} berries</p>}
        <p className={gap > 1e-9 ? 'text-gold' : 'text-moss'}>
          {spending ? 'After conversion' : 'Food available'}: {after.toFixed(2)} berries including stores
          {gap > 1e-9 ? ` · ${gap.toFixed(2)} short for full meals` : ' · Covered'}
        </p>
        {gap > 1e-9 && <p>Keep more food or increase winter harvests before spending.</p>}
      </div>
    );
  }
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
