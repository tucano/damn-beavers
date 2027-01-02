import { DEFAULT_GAME_CONFIG } from '../src/config/game.ts';
import { colonyTick, type Colony, type Events } from '../src/utils/colonyTick.ts';
import { foodReserve, surplusWood } from '../src/utils/economy.ts';
import { advanceConstruction, constructionTicks, type Construction } from '../src/utils/construction.ts';

import { storageCapacity, storageCost, woodSpace, type Resource } from '../src/utils/storage.ts';

// A counter-based random draw keeps the same arrival roll on the same tick
// even when one member of a pair has no vacancies.
export function draw(seed: number, counter: number) {
  let x = (seed + Math.imul(counter, 0x9e3779b9)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function createRun(seed: number, limited: boolean, config = DEFAULT_GAME_CONFIG) {
  const state: Colony = {
    berryBushes: 1, lodges: 0, beavers: [], protectedBushes: 0, workshop: false, survey: null, surveyFailed: false,
    irrigation: false, irrigatedBushes: 0, sawmill: 0, berries: 0, wood: 0, mud: 0, science: 0,
  };
  const buildings = { berries: 0, wood: 0, mud: 0, science: 0 };
  const sites: Construction = {};
  const lost = { ...buildings };
  const initialCapacity = (key: Resource) => limited ? storageCapacity(key, 0, config) : Infinity;
  const caps = { berries: initialCapacity('berries'), wood: initialCapacity('wood'), mud: initialCapacity('mud'), science: initialCapacity('science') };
  let deaths = 0;
  let wiped = false;
  let converted = 0;
  let spent = 0;
  const events: Events = {
    roll: tick => draw(seed, tick),
    surveyRoll: tick => draw(seed ^ 0x85ebca6b, tick),
    name: () => 'Resident',
    death: () => { deaths++; },
    arrival: () => {},
    surveyed: () => {},
    surveyFailed: () => {},
  };
  const finish = (kind: keyof Construction, count: number) => {
    if (limited && kind in caps) {
      const resource = kind as Resource;
      caps[resource] = storageCapacity(resource, count, config);
    }
  };
  function advance(day: number) {
    for (let tick = day * config.TICKS_PER_DAY + 1; tick <= (day + 1) * config.TICKS_PER_DAY; tick++) {
      colonyTick(config, state, tick, events, caps, undefined, lost);
      advanceConstruction(state, sites, buildings, finish, config);
      if (deaths && !state.beavers.length) wiped = true;
    }
  }
  function convert(fraction = 1) {
    const units = surplusWood(state.berries, foodReserve(state.lodges, state.beavers.length, config), config);
    const amount = Math.min(Math.floor(units * fraction), woodSpace(state.wood, caps.wood));
    if (amount <= 0) return;
    state.berries -= amount * config.BERRIES_PER_WOOD;
    state.wood += amount;
    converted += amount;
  }
  function price(key: Resource) {
    return storageCost(key, buildings[key], config);
  }
  function expand(key: Resource) {
    const cost = price(key);
    if (!limited || sites[key] || state.wood < cost) return false;
    state.wood -= cost;
    spent += cost;
    sites[key] = constructionTicks(key, config);
    return true;
  }
  function metrics() {
    return {
      seed, mode: limited ? 'storage' : 'current', deaths, wiped: Number(wiped),
      residents: state.beavers.length, converted, storageWood: spent,
      berryStores: buildings.berries, woodPiles: buildings.wood, mudPits: buildings.mud, libraries: buildings.science,
      lostBerries: lost.berries, lostWood: lost.wood, lostMud: lost.mud, lostScience: lost.science,
    };
  }
  return { state, caps, buildings, sites, advance, expand, convert, price, metrics };
}
