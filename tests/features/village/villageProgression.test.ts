import { afterEach, beforeEach, expect, it } from 'vitest';
import { DEFAULT_GAME_SETTINGS, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { SAVE_FORMAT_VERSION } from '@/config/runtime';
import { resetColony } from '@/features/dev-tools/debugCommands';
import { trackVillageProgression } from '@/features/village/villageProgression';
import { flushSaves, SAVE_KEY } from '@/saves/saveStorage';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';

const locked = { berryField: false, gnawWood: false, batchWood: false, lodge: false };
let stopProgression: (() => void) | undefined;

beforeEach(() => {
    resetColony();
    flushSaves();
    localStorage.clear();
});

afterEach(() => {
    stopProgression?.();
    stopProgression = undefined;
    flushSaves();
});

function loadSnapshot(states: Record<string, object>) {
    const records = Object.entries(states).map(([key, state]) => [key, JSON.stringify({
        state, version: 0,
    })]);
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_FORMAT_VERSION, records: Object.fromEntries(records) }));
}

it('discovers available actions when a current save has no progression record yet', async () => {
    loadSnapshot({
        'time-storage': { ticks: 7 * TICKS_PER_DAY, isPaused: true },
        'berry-storage': { berries: 270 },
        'wood-storage': { wood: 1 },
    });
    await useTimeStore.persist.rehydrate();
    await useBerryStore.persist.rehydrate();
    await useWoodStore.persist.rehydrate();
    await useProgressionStore.persist.rehydrate();

    stopProgression = trackVillageProgression();
    expect(useTimeStore.getState().ticks).toBe(7 * TICKS_PER_DAY);
    expect(useProgressionStore.getState()).toMatchObject({
        berryField: true, gnawWood: true, batchWood: true, lodge: true,
    });
    useBerryStore.getState().adjustBalance(-270);
    await Promise.resolve();
    flushSaves();
    await useProgressionStore.persist.rehydrate();
    expect(useProgressionStore.getState()).toMatchObject({ berryField: true, gnawWood: true, batchWood: true, lodge: true });
});

it.each([true, false])('waits for the offline decision and uses its final state, advance = %s', async advance => {
    const days = WINTER_DAYS - 5;
    const offlineDays = 12;
    loadSnapshot({
        'time-storage': {
            ticks: days * TICKS_PER_DAY, isPaused: false,
            savedAt: Date.now() - offlineDays * DEFAULT_GAME_SETTINGS.GAME_DAY_MS,
        },
        'berry-storage': { berries: 269 },
        'berry-field-storage': { berryFields: 1 },
    });
    await useTimeStore.persist.rehydrate();
    await useBerryStore.persist.rehydrate();
    await useBerryFieldStore.persist.rehydrate();

    stopProgression = trackVillageProgression();
    expect(useTimeStore.getState().offlineDays).toBe(offlineDays);
    expect(useProgressionStore.getState()).toMatchObject(locked);

    useTimeStore.getState().resolveAbsence(advance);
    await Promise.resolve();
    expect(useTimeStore.getState().ticks).toBe((days + (advance ? offlineDays : 0)) * TICKS_PER_DAY);
    expect(useProgressionStore.getState()).toMatchObject({
        ...locked, berryField: true, gnawWood: true, batchWood: advance,
    });
});

it('does not discover conversion from a balance spent feeding the colony during catch-up', async () => {
    useTimeStore.setState({ offlineDays: 12 });
    useLodgeStore.setState({ lodges: 1 });
    useBeaverStore.getState().addBeavers(2);
    useBerryStore.setState({ berries: 270 });

    stopProgression = trackVillageProgression();
    expect(useProgressionStore.getState()).toMatchObject(locked);
    useTimeStore.getState().resolveAbsence(true);
    await Promise.resolve();

    expect(useBerryStore.getState().berries).toBeCloseTo(66);
    expect(useProgressionStore.getState()).toMatchObject({ ...locked, berryField: true, gnawWood: true, lodge: true });
});

it('records live discoveries without a panel and clears them on a full reset', async () => {
    stopProgression = trackVillageProgression();
    useBerryStore.getState().adjustBalance(270);
    await Promise.resolve();
    expect(useProgressionStore.getState()).toMatchObject({ ...locked, berryField: true, gnawWood: true, batchWood: true });

    useWoodStore.getState().adjustBalance(1);
    await Promise.resolve();
    expect(useProgressionStore.getState().lodge).toBe(true);
    resetColony();
    await Promise.resolve();
    expect(useProgressionStore.getState()).toMatchObject(locked);
});
