import { SAWMILL_LEVELS, SURVEY_WORK } from '@/config/game';
import { DEBUG_MUD, DEBUG_SCIENCE, DEBUG_SPEED } from '@/config/runtime';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { logActivity } from '@/store/logStore';
import { useProjectStore } from '@/store/projectStore';
import { getCapacity, useCapacityStore, useMudStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { cappedBalance, storageCost, type Resource } from '@/utils/storage';

const researchReady = { workshop: true, survey: SURVEY_WORK };

export function grantDebugMud() {
    useMudStore.getState().adjustBalance(DEBUG_MUD);
}

export function grantDebugScience() {
    useProjectStore.setState(({ science }) => ({
        ...researchReady,
        science: cappedBalance(science, science + DEBUG_SCIENCE, getCapacity('science')),
    }));
}

export function addDebugBerryBush() {
    useBerryBushStore.setState(({ berryBushes }) => ({ berryBushes: berryBushes + 1 }));
}

export function addDebugLodge() {
    useLodgeStore.setState(({ lodges }) => ({ lodges: lodges + 1 }));
}

export function addDebugWorkshop() {
    useProjectStore.setState({ workshop: true });
}

export function protectDebugBush() {
    useProjectStore.setState(state => state.protectedBushes < useBerryBushStore.getState().berryBushes
        ? { workshop: true, protectedBushes: state.protectedBushes + 1 }
        : state);
}

export function addDebugSawmillLevel() {
    useProjectStore.setState(({ sawmill }) => ({
        ...researchReady,
        sawmill: Math.min(sawmill + 1, SAWMILL_LEVELS),
    }));
}

export function addDebugFoodStore() {
    useProjectStore.setState({ ...researchReady, storage: true });
}

export function addDebugStorage(resource: Resource) {
    useCapacityStore.setState(state => {
        const nextCount = state.buildings[resource] + 1;
        if (!Number.isSafeInteger(storageCost(resource, nextCount))) return state;
        return { buildings: { ...state.buildings, [resource]: nextCount } };
    });
}

export function resetCalendar() {
    const { ticks } = useTimeStore.getState();
    const colony = useBeaverStore.getState();
    colony.setBeavers(colony.beavers.map(beaver => ({ ...beaver, birthday: 0 })));
    useTimeStore.setState({ ticks: 0, days: 0 });
    logActivity({ kind: 'calendarReset', previousTick: ticks }, 'info');
}

export function toggleDebugSpeed() {
    const { timeMultiplier, setTimeMultiplier } = useTimeStore.getState();
    const newMultiplier = timeMultiplier === DEBUG_SPEED ? 1 : DEBUG_SPEED;
    setTimeMultiplier(newMultiplier);
    logActivity({ kind: 'speedChanged', previous: timeMultiplier, current: newMultiplier }, 'info');
}
