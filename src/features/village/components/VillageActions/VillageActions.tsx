import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { Barrel, Pickaxe, Wheat, TreePine, Home } from 'lucide-react';
import { useBerryStore } from '@/store/useBerryStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { convertSurplus, foodReserve, surplusWood } from '@/store/woodConversion';
import { useLodgeStore } from '@/store/useLodgeStore';

import { harvestPerTick } from '@/utils/berryYield';
import { useTimeStore } from '@/store/useTimeStore';
import { BERRIES_PER_WOOD, LODGE_CAPACITY, TICKS_PER_DAY, WOOD_RESERVE_DAYS } from '@/config/game';
import { berryFieldCost, lodgeCost } from '@/utils/buildingCosts';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function VillageActions() {
    const fieldYield = useTimeStore(state => harvestPerTick(1, state.days) * TICKS_PER_DAY);
    const increaseBerries = useBerryStore((state) => state.increaseBerries);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const buildBerryField = useBerryFieldStore((state) => state.buildBerryField);
    const gnawWood = useWoodStore((state) => state.gnawWood);
    const lodges = useLodgeStore((state) => state.lodges);
    const buildLodge = useLodgeStore((state) => state.buildLodge);

    const population = useBeaverStore(state => state.beavers.length);
    const reserve = foodReserve(lodges, population);
    const batch = useBerryStore(state => surplusWood(state.berries, reserve));
    const nextFieldCost = berryFieldCost(berryFields);
    const nextLodgeWoodCost = lodgeCost(lodges);
    const canAffordGnaw = useBerryStore((state) => state.berries >= BERRIES_PER_WOOD);
    const canAffordField = useBerryStore((state) => state.berries >= nextFieldCost);
    const canAffordLodge = useWoodStore((state) => state.wood >= nextLodgeWoodCost);

    return (
        <section className="game-panel">
            <div className="panel-heading">
                <Pickaxe size={19} aria-hidden="true" />
                <h2>Village Actions</h2>
            </div>

            <div className="grid gap-2.5">
                <VillageActionButton
                    onClick={() => increaseBerries(1)}
                    label="Gather Berries"
                    subLabel="+1 Berry"
                    icon={Barrel}
                    variant="berries"
                />
                <VillageActionButton
                    onClick={gnawWood}
                    disabled={!canAffordGnaw}
                    label="Gnaw Wood"
                    subLabel={`+1 Wood (-${BERRIES_PER_WOOD} Berries)`}
                    icon={TreePine}
                    variant="wood"
                />
                <div className="rounded-xl border border-line bg-inset p-3">
                    <button
                        type="button"
                        onClick={() => convertSurplus(batch)}
                        disabled={batch === 0}
                        aria-describedby="wood-reserve"
                        className="flex w-full flex-wrap items-center justify-between gap-1 rounded-lg bg-raised text-bark px-3 py-2 text-sm font-bold enabled:hover:bg-panel disabled:cursor-not-allowed disabled:bg-panel disabled:text-muted"
                    >
                        <span>Convert surplus</span>
                        <span className="tabular-nums">+{batch} Wood</span>
                    </button>
                    <p id="wood-reserve" className="mt-2 text-xs leading-5 text-muted">
                        {batch > 0
                            ? `Spend ${batch * BERRIES_PER_WOOD} berries.`
                            : `Requires ${reserve + BERRIES_PER_WOOD} berries.`}{' '}
                        Keep at least {reserve} berries ({WOOD_RESERVE_DAYS} days).
                    </p>
                </div>
            </div>

            <div className="mt-4 grid gap-2.5 border-t border-line pt-4">
                <VillageActionButton
                    onClick={buildBerryField}
                    disabled={!canAffordField}
                    label={`Berry Field (${berryFields})`}
                    subLabel={`Cost: ${nextFieldCost} Berries`}
                    benefit={`+${fieldYield.toFixed(2)} berries/day this season`}
                    icon={Wheat}
                    variant="field"
                />
                <VillageActionButton
                    onClick={buildLodge}
                    disabled={!canAffordLodge}
                    label={`Lodge (${lodges})`}
                    subLabel={`Cost: ${nextLodgeWoodCost} Wood`}
                    benefit={`Room for ${LODGE_CAPACITY} more beavers`}
                    icon={Home}
                    variant="lodge"
                >
                    {lodges === 0 && (
                        <span className="block mt-1 text-xs text-moss">Unlocks the Job Board and Workshop</span>
                    )}
                    <WinterForecast preview population={Math.max(population, (lodges + 1) * LODGE_CAPACITY)} />
                </VillageActionButton>
            </div>
        </section>
    );
}
