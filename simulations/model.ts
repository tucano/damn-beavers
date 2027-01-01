import { BERRIES_PER_WOOD, TICKS_PER_DAY } from '../src/config/game.ts';
import { colonyTick, type Colony, type Events } from '../src/utils/colonyTick.ts';
import { foodReserve, surplusWood } from '../src/utils/economy.ts';

import { storageRules, storageCost, woodSpace, type Resource } from '../src/utils/storage.ts';
export { storageRules };
export { STORAGE_PRICE_RATIO as priceRatio } from '../src/config/game.ts';

// A counter-based random draw keeps the same arrival roll on the same tick
// even when one member of a pair has no vacancies.
export function draw(seed: number, counter: number) {
  let x = (seed + Math.imul(counter, 0x9e3779b9)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function createRun(seed: number, limited: boolean) {
  const state: Colony = {
    fields: 1, lodges: 0, beavers: [], protectedFields: 0, workshop: false, survey: null,
    irrigation: false, sawmill: 0, berries: 0, wood: 0, mud: 0, science: 0, stored: 0,
  };
  const buildings = { berries: 0, wood: 0, mud: 0, science: 0 };
  const lost = { ...buildings };
  const capacity = (key: Resource) => limited ? storageRules[key].capacity : Infinity;
  const caps = { berries: capacity('berries'), wood: capacity('wood'), mud: capacity('mud'), science: capacity('science') };
  let deaths = 0;
  let wiped = false;
  let converted = 0;
  let spent = 0;
  const events: Events = {
    roll: tick => draw(seed, tick),
    name: () => 'Resident',
    death: () => { deaths++; },
    arrival: () => {},
    surveyed: () => {},
  };
  function advance(day: number) {
    for (let tick = day * TICKS_PER_DAY + 1; tick <= (day + 1) * TICKS_PER_DAY; tick++) {
      colonyTick(state, tick, events, caps, undefined, lost);
      if (deaths && !state.beavers.length) wiped = true;
    }
  }
  function convert(fraction = 1) {
    const units = surplusWood(state.berries, foodReserve(state.lodges, state.beavers.length));
    const amount = Math.min(Math.floor(units * fraction), woodSpace(state.wood, caps.wood));
    if (amount <= 0) return;
    state.berries -= amount * BERRIES_PER_WOOD;
    state.wood += amount;
    converted += amount;
  }
  function price(key: Resource) {
    return storageCost(key, buildings[key]);
  }
  function expand(key: Resource) {
    const cost = price(key);
    if (!limited || state.wood < cost) return false;
    state.wood -= cost;
    spent += cost;
    buildings[key]++;
    caps[key] += storageRules[key].capacity;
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
  return { state, caps, buildings, advance, expand, convert, price, metrics };
}
