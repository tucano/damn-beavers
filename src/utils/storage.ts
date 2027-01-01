import {
  BERRY_CAPACITY, WOOD_CAPACITY, MUD_CAPACITY, SCIENCE_CAPACITY,
  BERRY_STORE_WOOD, WOOD_PILE_WOOD, MUD_PIT_WOOD, LIBRARY_WOOD, STORAGE_PRICE_RATIO,
} from '../config/game.ts';

export const storageRules = {
  berries: { capacity: BERRY_CAPACITY, wood: BERRY_STORE_WOOD },
  wood: { capacity: WOOD_CAPACITY, wood: WOOD_PILE_WOOD },
  mud: { capacity: MUD_CAPACITY, wood: MUD_PIT_WOOD },
  science: { capacity: SCIENCE_CAPACITY, wood: LIBRARY_WOOD },
};
export type Resource = keyof typeof storageRules;
export type Amounts = Record<Resource, number>;
export const resources = Object.keys(storageRules) as Resource[];
export const emptyBuildings: Amounts = { berries: 0, wood: 0, mud: 0, science: 0 };

export const storageCost = (resource: Resource, owned: number) =>
  Math.ceil(storageRules[resource].wood * STORAGE_PRICE_RATIO ** owned);

export const capacity = (resource: Resource, owned: number) =>
  storageRules[resource].capacity * (1 + owned);

// A legacy surplus can be spent but never replenished above the limit.
export const cappedBalance = (previous: number, next: number, limit: number) =>
  Math.max(0, Math.min(next, Math.max(previous, limit)));

export const woodSpace = (wood: number, limit: number) => Math.max(0, Math.floor(limit - wood));
