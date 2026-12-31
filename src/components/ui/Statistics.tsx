import { Settings2 } from 'lucide-react';
import { useBerryStore } from '../../store/useBerryStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { formatBalance, formatPercent, formatResource } from '@/utils/numberHelper';
import { useTimeStore } from '@/store/useTimeStore';
import { harvestPerTick, shareMeal } from '@/utils/berryYield';
import { LODGE_CAPACITY, BERRY_CONSUMPTION_PER_TICK, MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';

export function Statistics() {
    const berries = useBerryStore((state) => state.berries);
    const beavers = useBeaverStore((state) => state.beavers);
    const wood = useWoodStore((state) => state.wood);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const lodges = useLodgeStore((state) => state.lodges);

    const day = useTimeStore(state => state.days);
    const crop = harvestPerTick(berryFields, day);
    const harvest = crop * TICKS_PER_DAY;
    const meal = shareMeal(berries + crop, beavers.length);
    const recovering = meal.recovery > 0 && beavers.some(beaver => beaver.health < MAX_BEAVER_HEALTH);
    const demand = beavers.length * BERRY_CONSUMPTION_PER_TICK * TICKS_PER_DAY;
    const net = harvest - demand;
    const totalCapacity = lodges * LODGE_CAPACITY;

    return (
        <section className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-gray-400">
                <Settings2 size={18} />
                <h2 className="text-sm font-bold uppercase tracking-widest">Statistics</h2>
            </div>
            <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Population</span>
                    <span data-testid="beaver-count-stats" className="font-mono text-white">
                        {beavers.length}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Total Wood</span>
                    <span data-testid="wood-count-stats" className="font-mono text-white">
                        {formatBalance(wood)}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Total Berries</span>
                    <span data-testid="berry-count-stats" className="font-mono text-white">
                        {formatBalance(berries)}
                    </span>
                </div>
                <div className="text-sm space-y-1">
                    <div className="flex flex-wrap gap-x-2 justify-between text-gray-400">
                        <span>Berries / day</span>
                        <span className="font-mono">+{formatResource(harvest)} − {formatResource(demand)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Net / day</span>
                        <span className={net < 0 ? 'font-mono text-amber-400' : 'font-mono text-green-400'}>
                            {net > 0 ? '+' : ''}{formatResource(net)}
                        </span>
                    </div>
                    {meal.damage > 0 ? (
                        <p role="alert" className="text-red-300">
                            Food shortage. Each beaver will receive {formatPercent(meal.ration * 100)} of a full ration
                            and lose {meal.damage < 0.001 ? '<0.001' : Number(meal.damage.toFixed(3))} health next tick. Gather berries now.
                        </p>
                    ) : net < 0 && (
                        <p role="status" className="text-amber-300">
                            Using berry reserves. Plant more fields to cover daily demand.
                        </p>
                    )}
                    {recovering && (
                        <p className="text-green-300">
                            Full rations. Injured beavers recover up to {meal.recovery} health next tick.
                        </p>
                    )}
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Berry Fields</span>
                    <span data-testid="berry-field-count-stats" className="font-mono text-white">
                        {berryFields}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Lodges</span>
                    <span data-testid="lodge-count-stats" className="font-mono text-white">
                        {lodges}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-800/50">
                    <span className="text-gray-400 text-sm">Housing Capacity</span>
                    <span data-testid="housing-capacity-stats" className="font-mono text-white">
                        {totalCapacity}
                    </span>
                </div>
            </div>
        </section>
    );
}
