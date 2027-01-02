import { useBerryStore, useCapacity, useCapacityStore, useWoodStore } from '@/store/resourceStore';
import { woodSpace, storageCost } from '@/utils/storage';
import { useMessages } from '@/i18n';
import { useProgressionStore } from '@/store/progressionStore';
import { Panel } from '@/components/common/Panel/Panel';
import { WinterForecast } from '@/features/food/components/WinterForecast/WinterForecast';
import { Barrel, Pickaxe, Wheat, TreePine, Home } from 'lucide-react';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useBeaverStore } from '@/store/beaverStore';
import { availableDiscoveries } from '@/features/village/villageProgression';
import { convertSurplusToWood, gnawWood } from '@/features/village/woodConversion';
import { foodReserve, housingCapacity, surplusWood } from '@/utils/economy';
import { useLodgeStore } from '@/store/lodgeStore';

import { berryHarvestPerTick } from '@/utils/food';
import { useTimeStore } from '@/store/timeStore';
import { BERRIES_PER_WOOD, LODGE_CAPACITY, TICKS_PER_DAY, WOOD_RESERVE_DAYS } from '@/config/game';
import { berryBushCost, lodgeCost } from '@/utils/buildingCosts';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';
import { constructionTicks } from '@/utils/construction';

export function VillageActions() {
    const t = useMessages();
    const nextBushYield = useTimeStore(state => berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, state.days) * TICKS_PER_DAY);
    const adjustBerries = useBerryStore((state) => state.adjustBalance);
    const berryBushes = useBerryBushStore((state) => state.berryBushes);
    const plantBerryBush = useBerryBushStore((state) => state.plantBerryBush);
    const lodges = useLodgeStore((state) => state.lodges);
    const buildLodge = useLodgeStore((state) => state.buildLodge);
    const lodgeBuilding = useLodgeStore(state => state.construction.lodge);

    const population = useBeaverStore(state => state.beavers.length);
    const reserve = foodReserve(lodges, population);
    const berryLimit = useCapacity('berries');
    const woodLimit = useCapacity('wood');
    const pileCost = useCapacityStore(state => storageCost('wood', state.buildings.wood));
    const berryFull = useBerryStore(state => state.berries >= berryLimit);
    const space = useWoodStore(state => woodSpace(state.wood, woodLimit));
    const batch = useBerryStore(state => Math.min(space, surplusWood(state.berries, reserve)));
    const batchCost = batch * BERRIES_PER_WOOD;
    const berriesAfterBatch = useBerryStore(state => batch > 0 ? t.formatBalance(state.berries - batchCost) : null);
    const nextBushCost = berryBushCost(berryBushes);
    const nextLodgeWoodCost = lodgeCost(lodges);
    const nextHousingCapacity = housingCapacity(lodges + 1);
    const wood = useWoodStore(state => state.wood);
    const hasHousing = lodges > 0 || population > 0;
    const discoveries = useProgressionStore();
    const canAffordGnaw = useBerryStore((state) => state.berries >= BERRIES_PER_WOOD);
    const canAffordBush = useBerryStore((state) => state.berries >= nextBushCost);
    const canAffordLodge = wood >= nextLodgeWoodCost;

    const available = availableDiscoveries({ canAffordBush, canAffordGnaw, berryBushes, wood, hasHousing, batch });
    const showBush = discoveries.berryBush || available.berryBush;
    const showGnaw = discoveries.gnawWood || available.gnawWood;
    const showBatch = discoveries.batchWood || available.batchWood;
    const showBuildingActions = discoveries.lodge || available.lodge || !!lodgeBuilding;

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
                {showBatch && <>
                    <VillageActionButton
                        onClick={() => convertSurplusToWood(batch)}
                        disabled={batch === 0}
                        label={t.convert}
                        subLabel={!space ? t.needWoodSpace : batch > 0
                            ? t.batch(batch, batchCost)
                            : t.required(reserve + BERRIES_PER_WOOD)}
                        tooltip={<>
                            {!space ? t.needWoodSpace : batch > 0 ? t.spend(batchCost) : t.requires(reserve + BERRIES_PER_WOOD)}{' '}
                            {t.keep(reserve, WOOD_RESERVE_DAYS)}
                        </>}
                        icon={TreePine}
                        variant="wood"
                    />
                    {(berriesAfterBatch !== null || showBush) && (
                        <div className="px-3 text-xs text-muted tabular-nums">
                            {berriesAfterBatch !== null && <p>{t.berriesAfterConversion(berriesAfterBatch)}</p>}
                            {showBush && <p>{t.nextBushYield(t.formatRate(nextBushYield))}</p>}
                        </div>
                    )}
                </>}
                {population > 0 && <WinterForecast population={population} spending={batchCost} />}
            </div>

            {(showBush || showBuildingActions) && (
                <div className="mt-4 grid gap-2.5 border-t border-line pt-4">
                    {showBush && (
                        <VillageActionButton
                            onClick={plantBerryBush}
                            disabled={!canAffordBush}
                            label={t.bush}
                            subLabel={t.bushCost(nextBushCost)}
                            benefit={!canAffordBush && nextBushCost > berryLimit ? t.expandStorage(t.storageNames.berries) : undefined}
                            tooltip={t.yield(berryBushes, t.formatRate(nextBushYield))}
                            icon={Wheat}
                            variant="bush"
                        />
                    )}
                    {showBuildingActions && (
                        <VillageActionButton
                            onClick={buildLodge}
                            disabled={!!lodgeBuilding || !canAffordLodge}
                            label={t.buildLodge}
                            subLabel={lodgeBuilding ? t.constructionRemaining(lodgeBuilding / TICKS_PER_DAY) : lodges === 0
                                ? t.lodgeWoodProgress(Math.floor(wood), nextLodgeWoodCost)
                                : t.woodCost(nextLodgeWoodCost)}
                            benefit={!lodgeBuilding && !canAffordLodge && nextLodgeWoodCost > woodLimit
                                ? pileCost > Math.max(wood, woodLimit) ? t.woodLimitReached : t.expandStorage(t.storageNames.wood)
                                : undefined}
                            tooltip={<>
                                {!lodgeBuilding && <span className="block">{t.buildTime(constructionTicks('lodge') / TICKS_PER_DAY)}</span>}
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
