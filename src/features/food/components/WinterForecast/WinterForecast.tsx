import { useMessages } from '@/i18n';
import { BERRY_CONSUMPTION_PER_TICK, TICKS_PER_DAY } from '@/config/game';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/useProjectStore';
import { useTimeStore } from '@/store/useTimeStore';
import { winterForecast } from '@/utils/winter';

export function WinterForecast({ population, preview = false, spending }: { population: number; preview?: boolean; spending?: number }) {
  const t = useMessages();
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
        {t.full(population)}
        <span className="block">{t.demand(demand.toFixed(2), t.formatRate(harvest))}</span>
        <span className={net < 0 ? 'block text-gold' : 'block text-moss'}>
          {net < 0 ? t.deficit(t.formatRate(-net)) : t.surplus(t.formatRate(net))}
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
        <p>{current ? t.winterLeft : t.nextWinter} · {days} {days === 1 ? t.day : t.days} · {population} {population === 1 ? t.resident : t.residents}</p>
        <p>{t.harvest(t.formatRate(perTick * TICKS_PER_DAY), (-balance).toFixed(2))}</p>
        {spending > 0 && <p>{t.food((berries + stored).toFixed(2))}</p>}
        <p className={gap > 1e-9 ? 'text-gold' : 'text-moss'}>
          {spending ? t.converted : t.available}: {t.including(after.toFixed(2))}
          {gap > 1e-9 ? t.gap(gap.toFixed(2)) : t.covered}
        </p>
        {gap > 1e-9 && <p>{t.warning}</p>}
      </div>
    );
  }
  return (
    <span className="block mt-2 text-xs font-medium text-muted tabular-nums">
      {t.current(population)} · {current ? t.winterLeft : t.nextWinter} · {days} {days === 1 ? t.day : t.days}
      <span className={shortage > 1e-9 ? 'block text-gold' : 'block text-moss'}>
        {balance >= 0 ? t.excess(balance.toFixed(2))
          : t.needed((-balance).toFixed(2), shortage > 1e-9 ? t.shortToday(shortage.toFixed(2)) : t.stocked)}
      </span>
    </span>
  );
}
