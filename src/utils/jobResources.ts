import { DEFAULT_GAME_CONFIG } from '../config/game.ts';

export function mudDigging(workers: number, wood: number, mudSpace: number, config = DEFAULT_GAME_CONFIG) {
  const { MUD_PER_TICK: output, MUD_DIGGER_WOOD_PER_TICK: cost } = config;
  if (output === 0) return { mud: 0, wood: 0 };
  const work = Math.min(workers, Math.max(0, mudSpace) / output, cost > 0 ? wood / cost : workers);
  return { mud: work * output, wood: work * cost };
}

export function irrigationCapacity(bushes: number, workers: number, config = DEFAULT_GAME_CONFIG) {
  return Math.min(bushes, workers * config.IRRIGATOR_BUSHES);
}

function affordableUnits(stock: number, cost: number) {
  return cost > 0 ? Math.floor((stock + 1e-9) / cost) : Infinity;
}

export function irrigationConstruction(unbuilt: number, wood: number, mud: number, config = DEFAULT_GAME_CONFIG) {
  return Math.min(
    Math.max(0, unbuilt),
    affordableUnits(wood, config.IRRIGATION_WOOD_PER_BUSH),
    affordableUnits(mud, config.IRRIGATION_MUD_PER_BUSH),
  );
}
