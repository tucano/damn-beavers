import { useBeaverStore } from './beaverStore';
import { useBerryFieldStore } from './berryFieldStore';
import { useLodgeStore } from './lodgeStore';
import { useLogStore } from './logStore';
import { resetPanelPreferences } from './panelPreferencesStore';
import { useProgressionStore } from './progressionStore';
import { useProjectStore } from './projectStore';
import { useBerryStore, useCapacityStore, useMudStore, useWoodStore } from './resourceStore';
import { useTimeStore } from './timeStore';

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
