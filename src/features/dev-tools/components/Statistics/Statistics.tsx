import { useMessages } from '@/i18n';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { useIrrigationCoverage } from '@/features/food/hooks/useIrrigationCoverage';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useTimeStore } from '@/store/timeStore';
import { foodStatus } from '@/features/food/foodStatus';
import { dayAtTick } from '@/utils/gameTime';
import { housingCapacity } from '@/utils/economy';
import { starvationDamage } from '@/utils/beaverHealth';

const formatDamage = (damage: number) => damage < 0.001 ? '<0.001' : String(Number(damage.toFixed(3)));

export function Statistics() {
    const t = useMessages();
    const berries = useBerryStore((state) => state.berries);
    const beavers = useBeaverStore((state) => state.beavers);
    const wood = useWoodStore((state) => state.wood);
    const berryBushes = useBerryBushStore((state) => state.berryBushes);
    const lodges = useLodgeStore((state) => state.lodges);

    const day = useTimeStore(state => state.days);
    const followingDay = useTimeStore(state => dayAtTick(state.ticks + 1));
    const irrigatedBushes = useIrrigationCoverage();
    const protectedBushes = useProjectStore(state => state.protectedBushes);
    const totalCapacity = housingCapacity(lodges);
    const { harvest, demand, net, meal, recovering, arrivalsPaused } = foodStatus({
        beavers, capacity: totalCapacity, bushes: { berryBushes, protectedBushes },
        irrigatedBushes, berries, day, followingDay,
    });
    let damageRange = '';
    if (meal.damage > 0) {
        let min = Infinity;
        let max = 0;
        for (const beaver of beavers) {
            const damage = starvationDamage(beaver, meal.damage);
            min = Math.min(min, damage);
            max = Math.max(max, damage);
        }
        const low = formatDamage(min);
        const high = formatDamage(max);
        damageRange = low === high ? low : `${low}–${high}`;
    }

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
                    <span className="text-muted">{t.totalBerries}</span>
                    <span data-testid="berry-count-stats" className="tabular-nums text-ink">
                        {t.formatBalance(berries)}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted">{t.bushes}</span>
                    <span data-testid="berry-bush-count-stats" className="tabular-nums text-ink">
                        {berryBushes}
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
                        {t.shortage(t.formatPercent(meal.ration * 100), damageRange)}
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
