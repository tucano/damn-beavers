import { useMessages } from '@/i18n';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useTimeStore } from '@/store/timeStore';
import { foodStatus } from '@/features/food/foodStatus';
import { dayAtTick } from '@/utils/gameTime';
import { housingCapacity } from '@/utils/economy';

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
    const totalCapacity = housingCapacity(lodges);
    const { harvest, demand, net, meal, recovering, arrivalsPaused } = foodStatus({
        beavers, capacity: totalCapacity, fields: { berryFields, protectedFields },
        irrigators, berries, stored, day, followingDay,
    });

    return (
        <section aria-label={t.stats}>
            <h3 className="mb-1 font-display text-sm font-semibold">{t.stats}</h3>
            <div className="grid grid-cols-2 gap-x-3 text-xs sm:grid-cols-3">
                <div className="stat-row">
                    <span className="text-muted">{t.population}</span>
                    <span data-testid="beaver-count-stats" className="tabular-nums text-ink">
                        {beavers.length}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted">{t.totalWood}</span>
                    <span data-testid="wood-count-stats" className="tabular-nums text-ink">
                        {t.formatBalance(wood)}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted">{stored > 0 ? t.loose : t.totalBerries}</span>
                    <span data-testid="berry-count-stats" className="tabular-nums text-ink">
                        {t.formatBalance(berries)}
                    </span>
                </div>
                {stored > 0 && (
                    <div className="stat-row">
                        <span className="text-muted">{t.foodStore}</span>
                        <span className="tabular-nums">{t.formatBalance(stored)}</span>
                    </div>
                )}
                <div className="stat-row">
                    <span className="text-muted">{t.fields}</span>
                    <span data-testid="berry-field-count-stats" className="tabular-nums text-ink">
                        {berryFields}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted">{t.lodges}</span>
                    <span data-testid="lodge-count-stats" className="tabular-nums text-ink">
                        {lodges}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted">{t.capacity}</span>
                    <span data-testid="housing-capacity-stats" className="tabular-nums text-ink">
                        {totalCapacity}
                    </span>
                </div>
            </div>
            <div className="mt-2 space-y-1 rounded-md bg-inset px-2 py-1.5 text-xs">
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
                    <p role="alert" className="rounded-md bg-danger/10 px-2 py-1 text-danger">
                        {t.shortage(t.formatPercent(meal.ration * 100), meal.damage < 0.001 ? '<0.001' : String(Number(meal.damage.toFixed(3))))}
                    </p>
                ) : net < 0 && (
                    <p role="status" className="rounded-md bg-gold/10 px-2 py-1 text-gold">
                        {t.reserves}
                    </p>
                )}
                {arrivalsPaused && (
                    <p className="text-xs text-gold">{t.arrivalsPaused}</p>
                )}
                {recovering && (
                    <p className="rounded-md bg-moss/10 px-2 py-1 text-moss">
                        {t.recovering(meal.recovery)}
                    </p>
                )}
            </div>
        </section>
    );
}
