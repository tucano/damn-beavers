import { formatRate } from '@/utils/numberHelper';
import { useEffect } from 'react';
import { useProgressionStore } from '@/store/useProgressionStore';
import { Panel } from '@/components/common/Panel/Panel';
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
    const wood = useWoodStore(state => state.wood);
    const hasHousing = lodges > 0 || population > 0;
    const discoveries = useProgressionStore();
    const showBuildingActions = discoveries.lodge || wood > 0 || hasHousing;
    const canAffordGnaw = useBerryStore((state) => state.berries >= BERRIES_PER_WOOD);
    const canAffordField = useBerryStore((state) => state.berries >= nextFieldCost);
    const canAffordLodge = useWoodStore((state) => state.wood >= nextLodgeWoodCost);

    const showField = discoveries.berryField || canAffordField || berryFields > 0;
    const showGnaw = discoveries.gnawWood || canAffordGnaw || wood > 0 || hasHousing;
    const showBatch = discoveries.batchWood || batch > 0;
    const discover = discoveries.discover;
    useEffect(() => {
        discover({
            berryField: showField,
            gnawWood: showGnaw,
            batchWood: showBatch,
            lodge: showBuildingActions,
        });
    }, [discover, showField, showGnaw, showBatch, showBuildingActions]);

    return (
        <Panel panelId="village-actions" title="Village Actions" icon={Pickaxe}>

            <div className="grid gap-2.5">
                <VillageActionButton
                    onClick={() => increaseBerries(1)}
                    label="Gather Berries"
                    subLabel="+1 Berry"
                    icon={Barrel}
                    variant="berries"
                />
                {showGnaw && (
                    <VillageActionButton
                        onClick={gnawWood}
                        disabled={!canAffordGnaw}
                        label="Gnaw Wood"
                        subLabel={`+1 Wood (-${BERRIES_PER_WOOD} Berries)`}
                        icon={TreePine}
                        variant="wood"
                    />
                )}
                {showBatch && (
                    <VillageActionButton
                        onClick={() => convertSurplus(batch)}
                        disabled={batch === 0}
                        label="Convert surplus"
                        subLabel={batch > 0
                            ? `+${batch} Wood · ${batch * BERRIES_PER_WOOD} Berries`
                            : `Requires ${reserve + BERRIES_PER_WOOD} Berries`}
                        tooltip={<>
                            {batch > 0 ? `Spend ${batch * BERRIES_PER_WOOD} berries.` : `Requires ${reserve + BERRIES_PER_WOOD} berries.`}{' '}
                            Keep at least {reserve} berries ({WOOD_RESERVE_DAYS} days).
                        </>}
                        icon={TreePine}
                        variant="wood"
                    />
                )}
                {population > 0 && <WinterForecast population={population} spending={batch * BERRIES_PER_WOOD} />}
            </div>

            {(showField || showBuildingActions) && (
                <div className="mt-4 grid gap-2.5 border-t border-line pt-4">
                    {showField && (
                        <VillageActionButton
                            onClick={buildBerryField}
                            disabled={!canAffordField}
                            label="Berry Field"
                            subLabel={`Cost: ${nextFieldCost} Berries`}
                            tooltip={`Owned: ${berryFields} · +${formatRate(fieldYield)} berries/day this season`}
                            icon={Wheat}
                            variant="field"
                        />
                    )}
                    {showBuildingActions && (
                        <VillageActionButton
                            onClick={buildLodge}
                            disabled={!canAffordLodge}
                            label="Build Lodge"
                            subLabel={`Cost: ${nextLodgeWoodCost} Wood`}
                            tooltip={<>
                                <span className="block">Owned: {lodges} · Adds {LODGE_CAPACITY} housing places</span>
                                <span className="block">Total capacity after building: {(lodges + 1) * LODGE_CAPACITY}</span>
                                {lodges === 0 && (
                                    <span className="block mt-1 text-xs text-moss">Unlocks the Job Board and Workshop</span>
                                )}
                                <WinterForecast preview population={Math.max(population, (lodges + 1) * LODGE_CAPACITY)} />
                            </>}
                            icon={Home}
                            variant="lodge"
                        />
                    )}
                </div>
            )}
        </Panel>
    );
}
