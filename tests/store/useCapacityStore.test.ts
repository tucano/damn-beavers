import { BERRIES_PER_WOOD, BERRY_CAPACITY, MUD_CAPACITY, STORAGE_PRICE_RATIO, WOOD_CAPACITY, WOOD_PILE_WOOD } from '@/config/game';
import { beforeEach, expect, it } from 'vitest';
import { storageCost } from '@/utils/storage';
import { getCapacity, useCapacityStore } from '@/store/useCapacityStore';
import { useBerryStore } from '@/store/useBerryStore';
import { buildStorage, useWoodStore } from '@/store/useWoodStore';
import { useMudStore } from '@/store/useMudStore';
import { convertSurplus } from '@/store/woodConversion';

beforeEach(() => {
  useCapacityStore.getState().reset();
  useBerryStore.getState().reset();
  useWoodStore.getState().reset();
  useMudStore.getState().reset();
});

it('charges the rounded geometric price and resets all buildings', () => {
  for (const resource of ['berries', 'wood', 'mud', 'science'] as const) {
    const initial = getCapacity(resource);
    const price = storageCost(resource, 0);
    useWoodStore.setState({ wood: price - 0.01 });
    buildStorage(resource);
    expect(getCapacity(resource)).toBe(initial);
    useWoodStore.setState({ wood: price });
    buildStorage(resource);
    expect(useWoodStore.getState().wood).toBe(0);
    expect(getCapacity(resource)).toBe(initial * 2);
    useWoodStore.setState({ wood: Math.ceil(price * STORAGE_PRICE_RATIO) });
    buildStorage(resource);
    expect(useWoodStore.getState().wood).toBe(0);
    expect(getCapacity(resource)).toBe(initial * 3);
    useCapacityStore.getState().reset();
    expect(getCapacity(resource)).toBe(initial);
  }
  expect(storageCost('wood', 2)).toBe(Math.ceil(WOOD_PILE_WOOD * STORAGE_PRICE_RATIO ** 2));
});

it('limits manual additions and reserves whole wood space even after a stale preview', () => {
  useBerryStore.getState().increaseBerries(2 * BERRY_CAPACITY);
  useMudStore.getState().increaseMud(MUD_CAPACITY + 1);
  expect(useMudStore.getState().mud).toBe(MUD_CAPACITY);
  useWoodStore.getState().increaseWood(WOOD_CAPACITY - 1.5);
  convertSurplus(8);
  convertSurplus(1);
  useWoodStore.getState().gnawWood();
  expect(useWoodStore.getState().wood).toBe(WOOD_CAPACITY - 0.5);
  expect(useBerryStore.getState().berries).toBe(BERRY_CAPACITY - BERRIES_PER_WOOD);
  useWoodStore.getState().increaseWood(10);
  expect(useWoodStore.getState().wood).toBe(WOOD_CAPACITY);
});
