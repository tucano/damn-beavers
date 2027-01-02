import { DEFAULT_GAME_CONFIG } from '../config/game.ts';
import type { Beaver, JobId } from '../types/beaver.ts';

const BASE_STAMINA = 100;

export function staminaFor(seed: number, config = DEFAULT_GAME_CONFIG) {
  const { MIN_BEAVER_STAMINA: min, MAX_BEAVER_STAMINA: max } = config;
  const range = max - min + 1;
  // Spread neighbouring arrivals and legacy roster slots across the range without extra random draws.
  return min + (Math.floor(range / 2) + (seed % range) * 13) % range;
}

export function beaverStamina(beaver: Beaver) {
  return beaver.stamina ?? BASE_STAMINA;
}

export function starvationDamage(beaver: Beaver, damage: number) {
  return damage * BASE_STAMINA / beaverStamina(beaver);
}

export function canWork(beaver: Beaver, config = DEFAULT_GAME_CONFIG) {
  return beaver.health >= config.MAX_BEAVER_HEALTH * config.WORK_HEALTH_THRESHOLD;
}

export function countWorkers(beavers: readonly Beaver[], job: JobId, config = DEFAULT_GAME_CONFIG) {
  return beavers.filter(beaver => beaver.job === job && canWork(beaver, config)).length;
}
