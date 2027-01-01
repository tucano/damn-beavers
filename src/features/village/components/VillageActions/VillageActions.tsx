import { useBerryStore, useCapacity, useCapacityStore, useWoodStore } from '@/store/resourceStore';
import { woodSpace, storageCost } from '@/utils/storage';
import { useMessages } from '@/i18n';
import { useEffect } from 'react';
import { useProgressionStore } from '@/store/progressionStore';
import { Panel } from '@/components/common/Panel/Panel';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { Barrel, Pickaxe, Wheat, TreePine, Home } from 'lucide-react';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useBeaverStore } from '@/store/beaverStore';
import { convertSurplusToWood, gnawWood } from '@/features/village/woodConversion';
import { foodReserve, housingCapacity, surplusWood } from '@/utils/economy';
import { useLodgeStore } from '@/store/lodgeStore';

import { berryHarvestPerTick } from '@/utils/food';
import { useTimeStore } from '@/store/timeStore';
import { BERRIES_PER_WOOD, LODGE_CAPACITY, TICKS_PER_DAY, WOOD_RESERVE_DAYS } from '@/config/game';
import { berryFieldCost, lodgeCost } from '@/utils/buildingCosts';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function VillageActions() {
    const t = useMessages();
    const fieldYield = useTimeStore(state => berryHarvestPerTick({ berryFields: 1, protectedFields: 0 }, state.days) * TICKS_PER_DAY);
    const adjustBerries = useBerryStore((state) => state.adjustBalance);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const buildBerryField = useBerryFieldStore((state) => state.buildBerryField);
    const lodges = useLodgeStore((state) => state.lodges);
    const buildLodge = useLodgeStore((state) => state.buildLodge);

    const population = useBeaverStore(state => state.beavers.length);
    const reserve = foodReserve(lodges, population);
    const berryLimit = useCapacity('berries');
    const woodLimit = useCapacity('wood');
    const pileCost = useCapacityStore(state => storageCost('wood', state.buildings.wood));
    const berryFull = useBerryStore(state => state.berries >= berryLimit);
    const space = useWoodStore(state => woodSpace(state.wood, woodLimit));
    const batch = useBerryStore(state => Math.min(space, surplusWood(state.berries, reserve)));
    const nextFieldCost = berryFieldCost(berryFields);
    const nextLodgeWoodCost = lodgeCost(lodges);
    const nextHousingCapacity = housingCapacity(lodges + 1);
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
        <Panel panelId="village-actions" title={t.village} icon={Pickaxe}>

            <div className="grid gap-2.5">
                <VillageActionButton
                    onClick={() => adjustBerries(1)}
                    label={t.gather}
                    disabled={berryFull}
                    subLabel={berryFull ? t.fullStorage : t.oneBerry}
                    icon={Barrel}
                    variant="berries"
                />
                {showGnaw && (
                    <VillageActionButton
                        onClick={gnawWood}
                        disabled={!canAffordGnaw || !space}
                        label={t.gnaw}
                        subLabel={!space ? t.needWoodSpace : t.gnawCost(BERRIES_PER_WOOD)}
                        icon={TreePine}
                        variant="wood"
                    />
                )}
                {showBatch && (
                    <VillageActionButton
                        onClick={() => convertSurplusToWood(batch)}
                        disabled={batch === 0}
                        label={t.convert}
                        subLabel={!space ? t.needWoodSpace : batch > 0
                            ? t.batch(batch, batch * BERRIES_PER_WOOD)
                            : t.required(reserve + BERRIES_PER_WOOD)}
                        tooltip={<>
                            {!space ? t.needWoodSpace : batch > 0 ? t.spend(batch * BERRIES_PER_WOOD) : t.requires(reserve + BERRIES_PER_WOOD)}{' '}
                            {t.keep(reserve, WOOD_RESERVE_DAYS)}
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
                            label={t.field}
                            subLabel={t.fieldCost(nextFieldCost)}
                            benefit={!canAffordField && nextFieldCost > berryLimit ? t.expandStorage(t.storageNames.berries) : undefined}
                            tooltip={t.yield(berryFields, t.formatRate(fieldYield))}
                            icon={Wheat}
                            variant="field"
                        />
                    )}
                    {showBuildingActions && (
                        <VillageActionButton
                            onClick={buildLodge}
                            disabled={!canAffordLodge}
                            label={t.buildLodge}
                            subLabel={t.woodCost(nextLodgeWoodCost)}
                            benefit={!canAffordLodge && nextLodgeWoodCost > woodLimit
                                ? pileCost > Math.max(wood, woodLimit) ? t.woodLimitReached : t.expandStorage(t.storageNames.wood)
                                : undefined}
                            tooltip={<>
                                <span className="block">{t.places(lodges, LODGE_CAPACITY)}</span>
                                <span className="block">{t.totalPlaces(nextHousingCapacity)}</span>
                                {lodges === 0 && (
                                    <span className="block mt-1 text-xs text-moss">{t.unlockJobs}</span>
                                )}
                                <WinterForecast preview population={Math.max(population, nextHousingCapacity)} />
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
