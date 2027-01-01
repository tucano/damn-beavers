import { DEFAULT_GAME_CONFIG } from '../config/game.ts';

const storageKeys = {
  berries: { capacity: 'BERRY_CAPACITY', wood: 'BERRY_STORE_WOOD' },
  wood: { capacity: 'WOOD_CAPACITY', wood: 'WOOD_PILE_WOOD' },
  mud: { capacity: 'MUD_CAPACITY', wood: 'MUD_PIT_WOOD' },
  science: { capacity: 'SCIENCE_CAPACITY', wood: 'LIBRARY_WOOD' },
} as const;

export type Resource = keyof typeof storageKeys;
export type Amounts = Record<Resource, number>;
export const resources = Object.keys(storageKeys) as Resource[];
export const emptyBuildings: Amounts = { berries: 0, wood: 0, mud: 0, science: 0 };

export const storageCost = (resource: Resource, owned: number, config = DEFAULT_GAME_CONFIG) =>
  Math.ceil(config[storageKeys[resource].wood] * config.STORAGE_PRICE_RATIO ** owned);

export const capacity = (resource: Resource, owned: number, config = DEFAULT_GAME_CONFIG) =>
  config[storageKeys[resource].capacity] * (1 + owned);

export const storageRules = Object.fromEntries(resources.map(resource => {
  const keys = storageKeys[resource];
  return [resource, { capacity: DEFAULT_GAME_CONFIG[keys.capacity], wood: DEFAULT_GAME_CONFIG[keys.wood] }];
})) as Record<Resource, { capacity: number; wood: number }>;

// A legacy surplus can be spent but never replenished above the limit.
export const cappedBalance = (previous: number, next: number, limit: number) =>
  Math.max(0, Math.min(next, Math.max(previous, limit)));

export const woodSpace = (wood: number, limit: number) => Math.max(0, Math.floor(limit - wood));
