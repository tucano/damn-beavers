import { useBeaverStore } from './beaverStore';
import { useBerryBushStore } from './berryBushStore';
import { useLodgeStore } from './lodgeStore';
import { logActivity, useLogStore } from './logStore';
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
    useBerryBushStore.getState().reset();
    useProgressionStore.getState().reset();
    logActivity({ kind: 'colonyFounded' }, 'info');
}
