import { SAWMILL_LEVELS, SURVEY_WORK } from '@/config/game';
import { DEBUG_MUD, DEBUG_SCIENCE, DEBUG_SPEED } from '@/config/runtime';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useLogStore } from '@/store/logStore';
import { resetPanelPreferences } from '@/store/panelPreferencesStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useProjectStore } from '@/store/projectStore';
import { getCapacity, useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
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

export function addDebugBerryField() {
    useBerryFieldStore.setState(({ berryFields }) => ({ berryFields: berryFields + 1 }));
}

export function addDebugLodge() {
    useLodgeStore.setState(({ lodges }) => ({ lodges: lodges + 1 }));
}

export function addDebugWorkshop() {
    useProjectStore.setState({ workshop: true });
}

export function protectDebugField() {
    useProjectStore.setState(state => state.protectedFields < useBerryFieldStore.getState().berryFields
        ? { workshop: true, protectedFields: state.protectedFields + 1 }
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
    const colony = useBeaverStore.getState();
    colony.setBeavers(colony.beavers.map(beaver => ({ ...beaver, birthday: 0 })));
    useTimeStore.setState({ ticks: 0, days: 0 });
    useLogStore.getState().addLog('Calendar reset to the first day of winter.', 'info');
}

export function resetColony() {
    resetPanelPreferences();
    useBerryStore.getState().reset();
    useBeaverStore.getState().reset();
    useWoodStore.getState().reset();
    useMudStore.getState().reset();
    useProjectStore.getState().reset();
    useCapacityStore.getState().reset();
    useLogStore.getState().reset();
    useTimeStore.getState().reset();
    useLodgeStore.getState().reset();
    useBerryFieldStore.getState().reset();
    useProgressionStore.getState().reset();
    useLogStore.getState().addLog('Welcome to your new colony, Overseer.', 'info');
    useLogStore.getState().addLog('System initialized.', 'info');
}

export function toggleDebugSpeed() {
    const { timeMultiplier, setTimeMultiplier } = useTimeStore.getState();
    const newMultiplier = timeMultiplier === DEBUG_SPEED ? 1 : DEBUG_SPEED;
    setTimeMultiplier(newMultiplier);
    useLogStore.getState().addLog(`Time speed set to ${newMultiplier}x`, 'info');
}
