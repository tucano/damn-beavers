import type { GameConfig } from '../config/game.ts';
import { cappedBalance, type Amounts } from './storage.ts';
import type { Beaver } from '../types/beaver.ts';
import { berryDemandPerTick, berryHarvestPerTick, canWelcome, shareMeal } from './food.ts';
import { woodPerTick } from './economy.ts';
import { dayAtTick } from './gameTime.ts';

export interface Colony {
  berries: number;
  wood: number;
  mud: number;
  science: number;
  stored: number;
  fields: number;
  protectedFields: number;
  lodges: number;
  workshop: boolean;
  sawmill: number;
  irrigation: boolean;
  survey: number | null;
  beavers: Beaver[];
}

export interface Events {
  roll: (tick: number) => number;
  name: () => string;
  death: (beaver: Beaver) => void;
  surveyed: () => void;
  arrival: () => void;
}

const HEALTH_EPSILON = 1e-10;

// Mutate an isolated frame. Live callers pass the published roster for copy-on-write.
export function colonyTick(config: GameConfig, state: Colony, tick: number, events: Events, caps: Amounts, original?: Beaver[], lost?: Amounts) {
  const { fields } = state;
  let { beavers, berries, stored, survey, science, wood, mud } = state;
  const capacity = state.lodges * config.LODGE_CAPACITY;
  const rate = woodPerTick(state, config);
  let irrigators = 0;
  if (state.irrigation) {
    for (const resident of beavers) if (resident.job === 'irrigator') irrigators++;
  }
  const day = dayAtTick(tick, config);
  const newDay = tick % config.TICKS_PER_DAY === 0;
  // The boundary tick finishes the old day's harvest before the calendar rolls over.
  berries += berryHarvestPerTick(fields, dayAtTick(tick - 1, config), state.protectedFields, irrigators, config);

  const meal = shareMeal(berries + stored, beavers.length, config);
  // Only draw the missing ration from protected stocks.
  const shortfall = berryDemandPerTick(beavers.length, config) - berries;
  if (shortfall > 0) stored = Math.max(0, stored - shortfall);
  berries = Math.max(0, -shortfall);

  // Copy the roster only when health, age or membership actually changes.
  let workers = 0;
  let diggers = 0;
  let surveyors = 0;
  for (let i = 0; i < beavers.length; i++) {
    const beaver = beavers[i];
    const recovering = meal.recovery > 0 && beaver.health < config.MAX_BEAVER_HEALTH;
    if (recovering || meal.damage > 0 || newDay) {
      let health = beaver.health - meal.damage;
      if (recovering) {
        health += meal.recovery;
        if (health >= config.MAX_BEAVER_HEALTH - HEALTH_EPSILON) health = config.MAX_BEAVER_HEALTH;
      }
      if (beavers === original) beavers = [...beavers];
      if (meal.damage > 0 && health <= HEALTH_EPSILON) {
        events.death(beaver);
        if (beaver.job === 'irrigator' && state.irrigation) irrigators--;
        beavers.splice(i--, 1);
        continue;
      }
      if (original) beavers[i] = { ...beaver, health, age: beaver.age + Number(newDay) };
      else {
        beaver.health = health;
        if (newDay) beaver.age++;
      }
    }
    if (beaver.job === 'woodGnawer') workers++;
    if (state.workshop && beaver.job === 'mudDigger') diggers++;
    if (beaver.job === 'surveyor') surveyors++;
    if (survey === config.SURVEY_WORK && beaver.job === 'researcher') science += config.SCIENCE_PER_TICK;
  }
  if (survey !== null && survey < config.SURVEY_WORK && surveyors) {
    survey = Math.min(config.SURVEY_WORK, survey + surveyors);
    if (survey === config.SURVEY_WORK) {
      beavers = beavers.map(b => b.job === 'surveyor' ? { ...b, job: undefined } : b);
      events.surveyed();
    }
  }
  wood += workers * rate;
  mud += diggers * config.MUD_PER_TICK;
  if (beavers.length < capacity
    && canWelcome(meal, berryHarvestPerTick(fields, day, state.protectedFields, irrigators, config), beavers.length, config)
    && events.roll(tick) < config.BEAVER_ARRIVAL_CHANCE_PER_TICK) {
    if (beavers === original) beavers = [...beavers];
    beavers.push({ name: events.name(), age: 0, health: config.MAX_BEAVER_HEALTH, birthday: day });
    events.arrival();
  }
  // Apply limits after feeding, before the next tick, also during offline advances.
  state.beavers = beavers;
  state.berries = cappedBalance(state.berries, berries, caps.berries);
  state.stored = stored;
  state.survey = survey;
  state.science = cappedBalance(state.science, science, caps.science);
  state.wood = cappedBalance(state.wood, wood, caps.wood);
  state.mud = cappedBalance(state.mud, mud, caps.mud);
  if (lost) {
    lost.berries += berries - state.berries;
    lost.wood += wood - state.wood;
    lost.mud += mud - state.mud;
    lost.science += science - state.science;
  }
}
