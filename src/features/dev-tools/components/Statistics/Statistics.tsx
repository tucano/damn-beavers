import { useMessages } from '@/i18n';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useTimeStore } from '@/store/timeStore';
import { berryDemandPerTick, berryHarvestPerTick, canWelcome, shareMeal } from '@/utils/food';
import { dayAtTick } from '@/utils/gameTime';
import { housingCapacity } from '@/utils/economy';
import { MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';

export function Statistics() {
    const t = useMessages();
    const berries = useBerryStore((state) => state.berries);
    const beavers = useBeaverStore((state) => state.beavers);
    const wood = useWoodStore((state) => state.wood);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const lodges = useLodgeStore((state) => state.lodges);

    const day = useTimeStore(state => state.days);
    const followingDay = useTimeStore(state => dayAtTick(state.ticks + 1));
    const irrigators = useIrrigators();
    const stored = useProjectStore(state => state.stored);
    const protectedFields = useProjectStore(state => state.protectedFields);
    const fields = { berryFields, protectedFields };
    const crop = berryHarvestPerTick(fields, day, irrigators);
    const harvest = crop * TICKS_PER_DAY;
    const meal = shareMeal(berries + stored + crop, beavers.length);
    const recovering = meal.recovery > 0 && beavers.some(beaver => beaver.health < MAX_BEAVER_HEALTH);
    const demand = berryDemandPerTick(beavers.length) * TICKS_PER_DAY;
    const net = harvest - demand;
    const totalCapacity = housingCapacity(lodges);

    return (
        <section aria-label={t.stats}>
            <h3 className="mb-2 font-display text-lg font-semibold">{t.stats}</h3>
            <div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{t.population}</span>
                    <span data-testid="beaver-count-stats" className="tabular-nums text-ink">
                        {beavers.length}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{t.totalWood}</span>
                    <span data-testid="wood-count-stats" className="tabular-nums text-ink">
                        {t.formatBalance(wood)}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{stored > 0 ? t.loose : t.totalBerries}</span>
                    <span data-testid="berry-count-stats" className="tabular-nums text-ink">
                        {t.formatBalance(berries)}
                    </span>
                </div>
                {stored > 0 && (
                    <div className="stat-row text-sm">
                        <span className="text-muted">{t.foodStore}</span>
                        <span className="tabular-nums">{t.formatBalance(stored)}</span>
                    </div>
                )}
                <div className="my-3 space-y-1.5 rounded-lg bg-inset p-3 text-sm">
                    <div className="flex flex-wrap gap-x-2 justify-between text-muted">
                        <span>{t.daily}</span>
                        <span className="tabular-nums">+{t.formatRate(harvest)} − {t.formatRate(demand)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>{t.net}</span>
                        <span className={net < 0 ? 'tabular-nums text-gold' : 'tabular-nums text-moss'}>
                            {net > 0 ? '+' : ''}{t.formatRate(net)}
                        </span>
                    </div>
                    {beavers.length > 0 && <WinterForecast population={beavers.length} />}
                    {meal.damage > 0 ? (
                        <p role="alert" className="rounded-md bg-danger/10 p-2 text-danger">
                            {t.shortage(t.formatPercent(meal.ration * 100), meal.damage < 0.001 ? '<0.001' : String(Number(meal.damage.toFixed(3))))}
                        </p>
                    ) : net < 0 && (
                        <p role="status" className="rounded-md bg-gold/10 p-2 text-gold">
                            {t.reserves}
                        </p>
                    )}
                    {beavers.length < totalCapacity &&
                        !canWelcome(meal, berryHarvestPerTick(fields, followingDay, irrigators), beavers.length) && (
                        <p className="text-xs text-gold">{t.arrivalsPaused}</p>
                    )}
                    {recovering && (
                        <p className="rounded-md bg-moss/10 p-2 text-moss">
                            {t.recovering(meal.recovery)}
                        </p>
                    )}
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{t.fields}</span>
                    <span data-testid="berry-field-count-stats" className="tabular-nums text-ink">
                        {berryFields}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{t.lodges}</span>
                    <span data-testid="lodge-count-stats" className="tabular-nums text-ink">
                        {lodges}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{t.capacity}</span>
                    <span data-testid="housing-capacity-stats" className="tabular-nums text-ink">
                        {totalCapacity}
                    </span>
                </div>
            </div>
        </section>
    );
}
