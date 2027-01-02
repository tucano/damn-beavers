import { DEFAULT_GAME_CONFIG } from '../config/game.ts';
import type { Beaver, JobId } from '../types/beaver.ts';

export function canWork(beaver: Beaver, config = DEFAULT_GAME_CONFIG) {
  return beaver.health >= config.MAX_BEAVER_HEALTH * config.WORK_HEALTH_THRESHOLD;
}

export function countWorkers(beavers: readonly Beaver[], job: JobId, config = DEFAULT_GAME_CONFIG) {
  return beavers.filter(beaver => beaver.job === job && canWork(beaver, config)).length;
}
