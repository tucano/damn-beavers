import type { GameConfig } from '../config/game.ts';
import { cappedBalance, type Amounts } from './storage.ts';
import type { Beaver } from '../types/beaver.ts';
import type { BerryBushCounts } from '../types/berryBush.ts';
import type { ProjectProgress } from '../types/project.ts';
import { berryHarvestPerTick, canWelcome, colonyMeal, hungerDamage } from './food.ts';
import { housingCapacity, woodPerTick } from './economy.ts';
import { dayAtTick } from './gameTime.ts';
import { canWork, countWorkers } from './beaverHealth.ts';
import { irrigationCapacity, irrigationConstruction, mudDigging } from './jobResources.ts';

export interface Colony extends BerryBushCounts,
  Pick<ProjectProgress, 'science' | 'workshop' | 'sawmill' | 'irrigation' | 'irrigatedBushes' | 'survey' | 'surveyFailed'> {
  berries: number;
  wood: number;
  mud: number;
  lodges: number;
  beavers: Beaver[];
}

export interface Events {
  roll: (tick: number) => number;
  surveyRoll: (tick: number) => number;
  name: () => string;
  death: (beaver: Beaver, tick: number) => void;
  surveyed: (surveyors: number, tick: number) => void;
  surveyFailed: (beaver: Beaver, injury: number, tick: number) => void;
  arrival: (name: string, population: number, tick: number) => void;
}

const HEALTH_EPSILON = 1e-10;

// Mutate an isolated frame. Live callers pass the published roster for copy-on-write.
export function colonyTick(config: GameConfig, state: Colony, tick: number, events: Events, caps: Amounts, original?: Beaver[], lost?: Amounts) {
  let { beavers, berries, survey, science, wood, mud } = state;
  const capacity = housingCapacity(state.lodges, config);
  const rate = woodPerTick(state, config);
  const irrigators = state.irrigation && state.irrigatedBushes > 0 ? countWorkers(beavers, 'irrigator', config) : 0;
  const activeIrrigation = irrigationCapacity(state.irrigatedBushes, irrigators, config);
  const day = dayAtTick(tick, config);
  const newDay = tick % config.TICKS_PER_DAY === 0;
  // The boundary tick finishes the old day's harvest before the calendar rolls over.
  berries += berryHarvestPerTick(state, dayAtTick(tick - 1, config), activeIrrigation, config);

  const provisions = berries;
  const meal = colonyMeal(provisions, beavers.length, config);
  berries = meal.remaining;

  // If several beavers would die this tick, the weakest after feeding dies first.
  let casualty = -1;
  let lowestHealth = Infinity;
  if (meal.shortage) {
    for (let index = meal.fed; index < beavers.length; index++) {
      const health = beavers[index].health - hungerDamage(provisions, index, config);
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
  let leadSurveyor: Beaver | undefined;
  let nextIrrigators = 0;
  for (let i = 0; i < beavers.length; i++) {
    const beaver = beavers[i];
    if (i === casualty) continue;
    const recovering = i < meal.fed && beaver.health < config.MAX_BEAVER_HEALTH;
    if (recovering || i >= meal.fed || newDay) {
      let health = Math.max(HEALTH_EPSILON, beaver.health - hungerDamage(provisions, i, config));
      if (recovering) {
        health += config.HEALTH_RECOVERY_PER_TICK;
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
    if (beaver.job === 'surveyor') {
      surveyors++;
      leadSurveyor ??= beavers[i];
    }
    if (state.irrigation && beaver.job === 'irrigator') nextIrrigators++;
    if (survey === config.SURVEY_WORK && beaver.job === 'researcher') science += config.SCIENCE_PER_TICK;
  }
  if (casualty >= 0) {
    if (beavers === original) beavers = [...beavers];
    events.death(beavers[casualty], tick);
    beavers.splice(casualty, 1);
  }
  if (survey !== null && survey < config.SURVEY_WORK && leadSurveyor) {
    state.surveyFailed = false;
    survey = Math.min(config.SURVEY_WORK, survey + surveyors);
    if (survey === config.SURVEY_WORK) {
      const failed = config.SURVEY_FAILURE_CHANCE > 0 && events.surveyRoll(tick) < config.SURVEY_FAILURE_CHANCE;
      const injury = failed ? Math.min(config.SURVEY_INJURY_HEALTH, Math.max(0, leadSurveyor.health - 1)) : 0;
      beavers = beavers.map(beaver => beaver.job === 'surveyor'
        ? { ...beaver, job: undefined, health: beaver === leadSurveyor ? beaver.health - injury : beaver.health }
        : beaver);
      if (failed) {
        survey = 0;
        state.surveyFailed = true;
        events.surveyFailed(leadSurveyor, injury, tick);
      } else {
        events.surveyed(surveyors, tick);
      }
    }
  }
  wood += workers * rate;
  const dug = mudDigging(diggers, wood, caps.mud - mud, config);
  wood -= dug.wood;
  mud += dug.mud;
  // Use this tick's production for construction. New installations boost the next harvest.
  const target = irrigationCapacity(state.berryBushes, nextIrrigators, config);
  const built = irrigationConstruction(target - state.irrigatedBushes, wood, mud, config);
  state.irrigatedBushes += built;
  wood -= built * config.IRRIGATION_WOOD_PER_BUSH;
  mud -= built * config.IRRIGATION_MUD_PER_BUSH;
  if (beavers.length < capacity && !meal.shortage) {
    if (canWelcome(meal, berryHarvestPerTick(state, day, Math.min(target, state.irrigatedBushes), config), beavers.length, config)
      && events.roll(tick) < config.BEAVER_ARRIVAL_CHANCE_PER_TICK) {
      if (beavers === original) beavers = [...beavers];
      const name = events.name();
      beavers.push({ name, age: 0, health: config.MAX_BEAVER_HEALTH, birthday: day });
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
