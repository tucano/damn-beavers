import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { useIrrigators } from '@/features/food/hooks/useIrrigators';
import { useProjectStore } from '@/store/useProjectStore';
import { Settings2 } from 'lucide-react';
import { useBerryStore } from '@/store/useBerryStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { formatBalance, formatPercent, formatResource } from '@/utils/numberHelper';
import { useTimeStore } from '@/store/useTimeStore';
import { canWelcome, harvestPerTick, shareMeal } from '@/utils/berryYield';
import { LODGE_CAPACITY, BERRY_CONSUMPTION_PER_TICK, MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';

export function Statistics() {
    const berries = useBerryStore((state) => state.berries);
    const beavers = useBeaverStore((state) => state.beavers);
    const wood = useWoodStore((state) => state.wood);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const lodges = useLodgeStore((state) => state.lodges);

    const day = useTimeStore(state => state.days);
    const followingDay = useTimeStore(state => Math.floor((state.ticks + 1) / TICKS_PER_DAY));
    const irrigators = useIrrigators();
    const stored = useProjectStore(state => state.stored);
    const protectedFields = useProjectStore(state => state.protectedFields);
    const crop = harvestPerTick(berryFields, day, protectedFields, irrigators);
    const harvest = crop * TICKS_PER_DAY;
    const meal = shareMeal(berries + stored + crop, beavers.length);
    const recovering = meal.recovery > 0 && beavers.some(beaver => beaver.health < MAX_BEAVER_HEALTH);
    const demand = beavers.length * BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY;
    const net = harvest - demand;
    const totalCapacity = lodges * LODGE_CAPACITY;

    return (
        <section className="game-panel">
            <div className="panel-heading">
                <Settings2 size={19} aria-hidden="true" />
                <h2>Statistics</h2>
            </div>
            <div>
                <div className="stat-row">
                    <span className="text-muted text-sm">Population</span>
                    <span data-testid="beaver-count-stats" className="tabular-nums text-ink">
                        {beavers.length}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">Total Wood</span>
                    <span data-testid="wood-count-stats" className="tabular-nums text-ink">
                        {formatBalance(wood)}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">{stored > 0 ? 'Loose Berries' : 'Total Berries'}</span>
                    <span data-testid="berry-count-stats" className="tabular-nums text-ink">
                        {formatBalance(berries)}
                    </span>
                </div>
                {stored > 0 && (
                    <div className="stat-row text-sm">
                        <span className="text-muted">Food Store</span>
                        <span className="tabular-nums">{formatBalance(stored)}</span>
                    </div>
                )}
                <div className="my-3 space-y-1.5 rounded-lg bg-inset p-3 text-sm">
                    <div className="flex flex-wrap gap-x-2 justify-between text-muted">
                        <span>Berries / day</span>
                        <span className="tabular-nums">+{formatResource(harvest)} − {formatResource(demand)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Net / day</span>
                        <span className={net < 0 ? 'tabular-nums text-gold' : 'tabular-nums text-moss'}>
                            {net > 0 ? '+' : ''}{formatResource(net)}
                        </span>
                    </div>
                    {beavers.length > 0 && <WinterForecast population={beavers.length} />}
                    {meal.damage > 0 ? (
                        <p role="alert" className="rounded-md bg-danger/10 p-2 text-danger">
                            Food shortage. Each beaver will receive {formatPercent(meal.ration * 100)} of a full ration
                            and lose {meal.damage < 0.001 ? '<0.001' : Number(meal.damage.toFixed(3))} health next tick. Gather berries now.
                        </p>
                    ) : net < 0 && (
                        <p role="status" className="rounded-md bg-gold/10 p-2 text-gold">
                            Using berry reserves. Plant more fields to cover daily demand.
                        </p>
                    )}
                    {beavers.length < totalCapacity &&
                        !canWelcome(meal, harvestPerTick(berryFields, followingDay, protectedFields, irrigators), beavers.length) && (
                        <p className="text-xs text-gold">Arrivals paused. Provide a full meal and enough for one more beaver next tick.</p>
                    )}
                    {recovering && (
                        <p className="rounded-md bg-moss/10 p-2 text-moss">
                            Full rations. Injured beavers recover up to {meal.recovery} health next tick.
                        </p>
                    )}
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">Berry Fields</span>
                    <span data-testid="berry-field-count-stats" className="tabular-nums text-ink">
                        {berryFields}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">Lodges</span>
                    <span data-testid="lodge-count-stats" className="tabular-nums text-ink">
                        {lodges}
                    </span>
                </div>
                <div className="stat-row">
                    <span className="text-muted text-sm">Housing Capacity</span>
                    <span data-testid="housing-capacity-stats" className="tabular-nums text-ink">
                        {totalCapacity}
                    </span>
                </div>
            </div>
        </section>
    );
}
