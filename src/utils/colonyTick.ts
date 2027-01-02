import type { GameConfig } from '../config/game.ts';
import { cappedBalance, type Amounts } from './storage.ts';
import type { Beaver } from '../types/beaver.ts';
import type { BerryBushCounts } from '../types/berryBush.ts';
import type { ProjectProgress } from '../types/project.ts';
import { berryHarvestPerTick, canWelcome, shareMeal } from './food.ts';
import { housingCapacity, woodPerTick } from './economy.ts';
import { dayAtTick } from './gameTime.ts';
import { canWork, countWorkers, staminaFor, starvationDamage } from './beaverHealth.ts';

export interface Colony extends BerryBushCounts,
  Pick<ProjectProgress, 'science' | 'workshop' | 'sawmill' | 'irrigation' | 'survey'> {
  berries: number;
  wood: number;
  mud: number;
  lodges: number;
  beavers: Beaver[];
}

export interface Events {
  roll: (tick: number) => number;
  name: () => string;
  death: (beaver: Beaver, tick: number) => void;
  surveyed: (surveyors: number, tick: number) => void;
  arrival: (name: string, population: number, tick: number) => void;
}

const HEALTH_EPSILON = 1e-10;

// Mutate an isolated frame. Live callers pass the published roster for copy-on-write.
export function colonyTick(config: GameConfig, state: Colony, tick: number, events: Events, caps: Amounts, original?: Beaver[], lost?: Amounts) {
  let { beavers, berries, survey, science, wood, mud } = state;
  const capacity = housingCapacity(state.lodges, config);
  const rate = woodPerTick(state, config);
  const irrigators = state.irrigation ? countWorkers(beavers, 'irrigator', config) : 0;
  const day = dayAtTick(tick, config);
  const newDay = tick % config.TICKS_PER_DAY === 0;
  // The boundary tick finishes the old day's harvest before the calendar rolls over.
  berries += berryHarvestPerTick(state, dayAtTick(tick - 1, config), irrigators, config);

  const meal = shareMeal(berries, beavers.length, config);
  berries = meal.remaining;

  // If several beavers would die this tick, the weakest after feeding dies first.
  let casualty = -1;
  let lowestHealth = Infinity;
  if (meal.damage > 0) {
    for (const [index, beaver] of beavers.entries()) {
      const health = beaver.health - starvationDamage(beaver, meal.damage);
      if (health <= HEALTH_EPSILON && health < lowestHealth) {
        lowestHealth = health;
        casualty = index;
      }
    }
  }

  // Copy the roster only when health, age or membership actually changes.
  let workers = 0;
  let diggers = 0;
  let surveyors = 0;
  for (let i = 0; i < beavers.length; i++) {
    const beaver = beavers[i];
    if (i === casualty) {
      if (beavers === original) beavers = [...beavers];
      events.death(beaver, tick);
      beavers.splice(i--, 1);
      casualty = -1;
      continue;
    }
    const recovering = meal.recovery > 0 && beaver.health < config.MAX_BEAVER_HEALTH;
    if (recovering || meal.damage > 0 || newDay) {
      let health = Math.max(HEALTH_EPSILON, beaver.health - starvationDamage(beaver, meal.damage));
      if (recovering) {
        health += meal.recovery;
        if (health >= config.MAX_BEAVER_HEALTH - HEALTH_EPSILON) health = config.MAX_BEAVER_HEALTH;
      }
      if (beavers === original) beavers = [...beavers];
      if (original) beavers[i] = { ...beaver, health, age: beaver.age + Number(newDay) };
      else {
        beaver.health = health;
        if (newDay) beaver.age++;
      }
    }
    if (!canWork(beavers[i], config)) continue;
    if (beaver.job === 'woodGnawer') workers++;
    if (state.workshop && beaver.job === 'mudDigger') diggers++;
    if (beaver.job === 'surveyor') surveyors++;
    if (survey === config.SURVEY_WORK && beaver.job === 'researcher') science += config.SCIENCE_PER_TICK;
  }
  if (survey !== null && survey < config.SURVEY_WORK && surveyors) {
    survey = Math.min(config.SURVEY_WORK, survey + surveyors);
    if (survey === config.SURVEY_WORK) {
      beavers = beavers.map(b => b.job === 'surveyor' ? { ...b, job: undefined } : b);
      events.surveyed(surveyors, tick);
    }
  }
  wood += workers * rate;
  mud += diggers * config.MUD_PER_TICK;
  if (beavers.length < capacity && meal.damage === 0) {
    const nextIrrigators = state.irrigation ? countWorkers(beavers, 'irrigator', config) : 0;
    if (canWelcome(meal, berryHarvestPerTick(state, day, nextIrrigators, config), beavers.length, config)
      && events.roll(tick) < config.BEAVER_ARRIVAL_CHANCE_PER_TICK) {
      if (beavers === original) beavers = [...beavers];
      const name = events.name();
      beavers.push({ name, age: 0, health: config.MAX_BEAVER_HEALTH, birthday: day, stamina: staminaFor(tick, config) });
      events.arrival(name, beavers.length, tick);
    }
  }
  // Apply limits after feeding, before the next tick, also during offline advances.
  state.beavers = beavers;
  state.berries = cappedBalance(state.berries, berries, caps.berries);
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
