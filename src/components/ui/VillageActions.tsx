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
import { VillageActionButton } from './VillageActionButton';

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
        <section className="bg-gray-900/60 border border-gray-700 rounded-xl p-4 sm:p-6 shadow-md">
            <div className="flex items-center gap-2 mb-6 text-yellow-500">
                <Pickaxe size={20} />
                <h2 className="text-sm font-bold uppercase tracking-widest">Village Actions</h2>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* Gather Actions Grid */}
                <div className="grid grid-cols-1 gap-3">
                    <VillageActionButton
                        onClick={() => increaseBerries(1)}
                        label="Gather Berries"
                        subLabel="+1 Berry"
                        icon={Barrel}
                        gradientClasses="from-[#8B4513] to-[#5D2E0C] hover:from-[#A0522D] hover:to-[#8B4513] border-[#3D1F08]"
                        variant="gather"
                    />
                    <VillageActionButton
                        onClick={gnawWood}
                        disabled={!canAffordGnaw}
                        label="Gnaw Wood"
                        subLabel={`+1 Wood (-${BERRIES_PER_WOOD} Berries)`}
                        icon={TreePine}
                        gradientClasses="from-[#5D2E0C] to-[#3D1F08] hover:from-[#8B4513] hover:to-[#5D2E0C] border-[#1A0D04]"
                        variant="gather"
                    />
                    <div className="rounded-xl border border-amber-900/60 bg-amber-950/20 p-3">
                        <button
                            type="button"
                            onClick={() => convertSurplus(batch)}
                            disabled={batch === 0}
                            aria-describedby="wood-reserve"
                            className="flex w-full flex-wrap items-center justify-between gap-1 rounded-lg bg-amber-800 px-3 py-2 text-sm font-bold hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-300"
                        >
                            <span>Convert surplus</span>
                            <span className="font-mono">+{batch} Wood</span>
                        </button>
                        <p id="wood-reserve" className="mt-2 text-xs leading-5 text-amber-100">
                            {batch > 0
                                ? `Spend ${batch * BERRIES_PER_WOOD} berries.`
                                : `Requires ${reserve + BERRIES_PER_WOOD} berries.`}{' '}
                            Keep at least {reserve} berries ({WOOD_RESERVE_DAYS} days).
                        </p>
                    </div>
                </div>

                <hr className="border-gray-800" />

                {/* Build Actions */}
                <div className="grid grid-cols-1 gap-3">
                    <VillageActionButton
                        onClick={buildBerryField}
                        disabled={!canAffordField}
                        label={`Berry Field (${berryFields})`}
                        subLabel={`Cost: ${nextFieldCost} Berries`}
                        benefit={`+${fieldYield.toFixed(2)} berries/day this season`}
                        icon={Wheat}
                        gradientClasses="from-green-800 to-green-950 hover:from-green-700 hover:to-green-900 border-[#004d00]"
                        variant="build"
                    />

                    <VillageActionButton
                        onClick={buildLodge}
                        disabled={!canAffordLodge}
                        label={`Lodge (${lodges})`}
                        subLabel={`Cost: ${nextLodgeWoodCost} Wood`}
                        benefit={`Room for ${LODGE_CAPACITY} more beavers`}
                        icon={Home}
                        gradientClasses="from-sky-800 to-slate-900 hover:from-sky-700 hover:to-slate-800 border-[#1B2E2E]"
                        variant="build"
                    />
                </div>
            </div>
        </section>
    );
}
