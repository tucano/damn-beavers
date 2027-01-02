import { DEFAULT_GAME_CONFIG } from '../config/game.ts';
import { resources, type Amounts } from './storage.ts';

export const lodgeConstruction = ['lodge'] as const;
export const projectConstruction = ['workshop', 'sawmill', 'riverbank'] as const;
export const constructionKinds = [...lodgeConstruction, ...projectConstruction, ...resources] as const;
export type ConstructionKind = (typeof constructionKinds)[number];
export type Construction<K extends ConstructionKind = ConstructionKind> = Partial<Record<K, number>>;

export function constructionTicks(kind: ConstructionKind, config = DEFAULT_GAME_CONFIG) {
  const days = {
    lodge: config.LODGE_BUILD_DAYS,
    workshop: config.WORKSHOP_BUILD_DAYS,
    sawmill: config.SAWMILL_BUILD_DAYS,
    riverbank: config.RIVERBANK_BUILD_DAYS,
  };
  const duration = Object.hasOwn(days, kind) ? days[kind as keyof typeof days] : config.STORAGE_BUILD_DAYS;
  return Math.max(1, Math.ceil(duration * config.TICKS_PER_DAY));
}

export function selectConstruction<K extends ConstructionKind>(construction: Construction, kinds: readonly K[]): Construction<K> {
  const result: Construction<K> = {};
  for (const kind of kinds) {
    if (construction[kind] !== undefined) result[kind] = construction[kind];
  }
  return result;
}

interface BuildingProgress {
  lodges: number;
  workshop: boolean;
  sawmill: number;
  protectedBushes: number;
  berryBushes: number;
}

export function advanceConstruction(
  progress: BuildingProgress, sites: Construction, buildings: Amounts,
  completed: (kind: ConstructionKind, count: number) => void, config = DEFAULT_GAME_CONFIG,
) {
  for (const key in sites) {
    const kind = key as ConstructionKind;
    const remaining = sites[kind];
    if (remaining === undefined) continue;
    if (remaining > 1) {
      sites[kind] = remaining - 1;
      continue;
    }
    delete sites[kind];
    switch (kind) {
      case 'lodge': completed(kind, ++progress.lodges); break;
      case 'workshop':
        if (!progress.workshop) {
          progress.workshop = true;
          completed(kind, 1);
        }
        break;
      case 'sawmill':
        if (progress.sawmill < config.SAWMILL_LEVELS) completed(kind, ++progress.sawmill);
        break;
      case 'riverbank':
        if (progress.protectedBushes < progress.berryBushes) completed(kind, ++progress.protectedBushes);
        break;
      default: completed(kind, ++buildings[kind]);
    }
  }
}
