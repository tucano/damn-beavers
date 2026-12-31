import { Barrel, Pickaxe, Wheat, TreePine, Home } from 'lucide-react';
import { useBerryStore } from '@/store/useBerryStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useLodgeStore } from '@/store/useLodgeStore';

import { BERRIES_PER_WOOD } from '@/config/game';
import { berryFieldCost, lodgeCost } from '@/utils/buildingCosts';
import { VillageActionButton } from './VillageActionButton';

export function VillageActions() {
    // Select specific actions and state
    const increaseBerries = useBerryStore((state) => state.increaseBerries);
    const berryFields = useBerryFieldStore((state) => state.berryFields);
    const buildBerryField = useBerryFieldStore((state) => state.buildBerryField);
    const gnawWood = useWoodStore((state) => state.gnawWood);
    const lodges = useLodgeStore((state) => state.lodges);
    const buildLodge = useLodgeStore((state) => state.buildLodge);

    const nextFieldCost = berryFieldCost(berryFields);
    const nextLodgeWoodCost = lodgeCost(lodges);
    const canAffordGnaw = useBerryStore((state) => state.berries >= BERRIES_PER_WOOD);
    const canAffordField = useBerryStore((state) => state.berries >= nextFieldCost);
    const canAffordLodge = useWoodStore((state) => state.wood >= nextLodgeWoodCost);

    return (
        <section className="bg-gray-900/60 border border-gray-700 rounded-xl p-6 shadow-md h-full min-h-[400px]">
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
                </div>

                <hr className="border-gray-800" />

                {/* Build Actions */}
                <div className="grid grid-cols-1 gap-3">
                    <VillageActionButton
                        onClick={buildBerryField}
                        disabled={!canAffordField}
                        label={`Berry Field (${berryFields})`}
                        subLabel={`Cost: ${nextFieldCost} Berries`}
                        icon={Wheat}
                        gradientClasses="from-[#228B22] to-[#006400] hover:from-[#32CD32] hover:to-[#228B22] border-[#004d00]"
                        variant="build"
                    />

                    <VillageActionButton
                        onClick={buildLodge}
                        disabled={!canAffordLodge}
                        label={`Lodge (${lodges})`}
                        subLabel={`Cost: ${nextLodgeWoodCost} Wood`}
                        icon={Home}
                        gradientClasses="from-[#4682B4] to-[#2F4F4F] hover:from-[#5F9EA0] hover:to-[#4682B4] border-[#1B2E2E]"
                        variant="build"
                    />
                </div>
            </div>
        </section>
    );
}
