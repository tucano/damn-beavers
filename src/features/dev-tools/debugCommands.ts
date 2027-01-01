import { DEBUG_SPEED } from '@/config/runtime';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useLogStore } from '@/store/logStore';
import { resetPanelPreferences } from '@/store/panelPreferencesStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';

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
