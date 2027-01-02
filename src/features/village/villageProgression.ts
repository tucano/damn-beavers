import { BERRIES_PER_WOOD } from '@/config/game';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProgressionStore } from '@/store/progressionStore';
import { getCapacity, useBerryStore, useCapacityStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { berryBushCost } from '@/utils/buildingCosts';
import { foodReserve, surplusWood } from '@/utils/economy';
import { woodSpace } from '@/utils/storage';

interface VillageAvailability {
    canAffordBush: boolean;
    canAffordGnaw: boolean;
    berryBushes: number;
    wood: number;
    hasHousing: boolean;
    batch: number;
}

export function availableDiscoveries({ canAffordBush, canAffordGnaw, berryBushes, wood, hasHousing, batch }: VillageAvailability) {
    return {
        berryBush: canAffordBush || berryBushes > 0,
        gnawWood: canAffordGnaw || wood > 0 || hasHousing,
        batchWood: batch > 0,
        lodge: wood > 0 || hasHousing,
    };
}

export function trackVillageProgression() {
    function discover() {
        if (useTimeStore.getState().offlineDays > 0) return;
        const { berries } = useBerryStore.getState();
        const { wood } = useWoodStore.getState();
        const { berryBushes } = useBerryBushStore.getState();
        const { lodges } = useLodgeStore.getState();
        const population = useBeaverStore.getState().beavers.length;
        const batch = Math.min(woodSpace(wood, getCapacity('wood')), surplusWood(berries, foodReserve(lodges, population)));
        useProgressionStore.getState().discover(availableDiscoveries({
            canAffordBush: berries >= berryBushCost(berryBushes),
            canAffordGnaw: berries >= BERRIES_PER_WOOD,
            berryBushes,
            wood,
            hasHousing: lodges > 0 || population > 0,
            batch,
        }));
    }

    let pending = false;
    let stopped = false;
    function scheduleDiscovery() {
        if (pending) return;
        pending = true;
        // Purchases, resets and catch-up publish through several stores in one turn.
        queueMicrotask(() => {
            pending = false;
            if (!stopped) discover();
        });
    }

    const unsubscribe = [
        useBerryStore.subscribe(scheduleDiscovery),
        useWoodStore.subscribe(scheduleDiscovery),
        useBerryBushStore.subscribe(scheduleDiscovery),
        useLodgeStore.subscribe(scheduleDiscovery),
        useCapacityStore.subscribe(scheduleDiscovery),
        useBeaverStore.subscribe((state, previous) => {
            if (state.beavers.length !== previous.beavers.length) scheduleDiscovery();
        }),
        useTimeStore.subscribe((state, previous) => {
            if (state.offlineDays !== previous.offlineDays) scheduleDiscovery();
        }),
    ];
    discover();

    return () => {
        stopped = true;
        for (const stop of unsubscribe) stop();
    };
}
