import { afterEach, describe, expect, it } from 'vitest';
import { getCapacity, useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { flushSaves, SAVE_KEY } from '@/saves/saveStorage';
import { SAVE_FORMAT_VERSION } from '@/config/runtime';

describe.each([
  { resource: 'berries', saveKey: 'berry-storage', store: useBerryStore },
  { resource: 'wood', saveKey: 'wood-storage', store: useWoodStore },
  { resource: 'mud', saveKey: 'mud-storage', store: useMudStore },
] as const)('$resource balance', ({ resource, saveKey, store }) => {
  afterEach(() => {
    store.getState().reset();
    flushSaves();
    localStorage.clear();
  });

  it('initializes at zero and supports adding, spending, and resetting', () => {
    const { adjustBalance, reset } = store.getState();

    expect(store.getState()).toMatchObject({ [resource]: 0 });
    adjustBalance(10);
    expect(store.getState()).toMatchObject({ [resource]: 10 });
    adjustBalance(-15);
    expect(store.getState()).toMatchObject({ [resource]: 0 });
    adjustBalance(10);
    reset();
    expect(store.getState()).toMatchObject({ [resource]: 0 });
  });

  it('ignores invalid adjustments', () => {
    const { adjustBalance } = store.getState();

    adjustBalance(10);
    adjustBalance(NaN);
    adjustBalance(Infinity);
    adjustBalance('invalid' as unknown as number);
    expect(store.getState()).toMatchObject({ [resource]: 10 });
  });

  it('loads the balance from the current save and preserves its record key and field', async () => {
    const limit = getCapacity(resource);
    const raw = JSON.stringify({ state: { [resource]: limit + 10.5, adjustBalance: null }, version: 0 });
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_FORMAT_VERSION, records: { [saveKey]: raw } }));

    await store.persist.rehydrate();
    expect(store.getState()).toMatchObject({ [resource]: limit + 10.5 });
    store.getState().adjustBalance(1);
    expect(store.getState()).toMatchObject({ [resource]: limit + 10.5 });
    store.getState().adjustBalance(-1);
    flushSaves();

    const snapshot = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(JSON.parse(snapshot.records[saveKey])).toEqual({ state: { [resource]: limit + 9.5 }, version: 0 });
  });
});
