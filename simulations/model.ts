import { BERRIES_PER_WOOD, TICKS_PER_DAY } from '../src/config/game.ts';
import { colonyTick, type Colony, type Events } from '../src/utils/colonyTick.ts';
import { foodReserve, surplusWood } from '../src/utils/economy.ts';

// Experiment-only assumptions. Capacity increments equal the initial limits.
export const storageRules = {
  berries: { capacity: 1000, wood: 10 },
  wood: { capacity: 100, wood: 15 },
  mud: { capacity: 25, wood: 10 },
  science: { capacity: 50, wood: 25 },
};
export const priceRatio = 1.5;
type Resource = keyof typeof storageRules;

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
  function limit(key: Resource) {
    lost[key] += state[key] - caps[key];
    state[key] = caps[key];
  }
  function advance(day: number) {
    for (let tick = day * TICKS_PER_DAY + 1; tick <= (day + 1) * TICKS_PER_DAY; tick++) {
      colonyTick(state, tick, events);
      if (deaths && !state.beavers.length) wiped = true;
      if (!limited) continue;
      if (state.berries > caps.berries) limit('berries');
      if (state.wood > caps.wood) limit('wood');
      if (state.mud > caps.mud) limit('mud');
      if (state.science > caps.science) limit('science');
    }
  }
  function convert(fraction = 1) {
    const units = surplusWood(state.berries, foodReserve(state.lodges, state.beavers.length));
    const amount = Math.min(Math.floor(units * fraction), Math.floor(caps.wood - state.wood));
    if (amount <= 0) return;
    state.berries -= amount * BERRIES_PER_WOOD;
    state.wood += amount;
    converted += amount;
  }
  function price(key: Resource) {
    return Math.ceil(storageRules[key].wood * priceRatio ** buildings[key]);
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
