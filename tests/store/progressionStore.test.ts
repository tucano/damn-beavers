import { beforeEach, expect, it } from 'vitest';
import { useProgressionStore } from '@/store/progressionStore';
import { flushSaves, SAVE_KEY } from '@/saves/saveStorage';
import { SAVE_FORMAT_VERSION } from '@/config/runtime';

const locked = { berryField: false, gnawWood: false, batchWood: false, lodge: false };

beforeEach(() => {
    useProgressionStore.getState().reset();
    flushSaves();
    localStorage.clear();
});

it('keeps discoveries after resources disappear and persists them in the colony save', async () => {
    useProgressionStore.getState().discover({ ...locked, berryField: true, gnawWood: true });
    useProgressionStore.getState().discover(locked);
    flushSaves();
    expect(useProgressionStore.getState()).toMatchObject({ berryField: true, gnawWood: true, batchWood: false });
    await useProgressionStore.persist.rehydrate();
    expect(useProgressionStore.getState()).toMatchObject({ berryField: true, gnawWood: true });
    const snapshot = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(JSON.parse(snapshot.records['progression-storage']).state).toMatchObject({ berryField: true, gnawWood: true });
});

it('accepts only boolean discoveries and preserves actions during hydration', async () => {
    const reset = useProgressionStore.getState().reset;
    localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: SAVE_FORMAT_VERSION,
        records: {
            'progression-storage': JSON.stringify({ state: { berryField: true, gnawWood: 'yes', reset: 'invalid' }, version: 0 }),
        },
    }));
    await useProgressionStore.persist.rehydrate();
    expect(useProgressionStore.getState()).toMatchObject({ ...locked, berryField: true, reset });
});

it('clears every discovery when the colony is reset', () => {
    useProgressionStore.getState().discover({ berryField: true, gnawWood: true, batchWood: true, lodge: true });
    useProgressionStore.getState().reset();
    expect(useProgressionStore.getState()).toMatchObject(locked);
});
