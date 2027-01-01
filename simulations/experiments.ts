import { DEFAULT_GAME_CONFIG } from '../src/config/game.ts';
import type { JobId } from '../src/types/beaver.ts';
import { berryFieldCost, lodgeCost, sawmillCost } from '../src/utils/buildingCosts.ts';
import { berryHarvestPerTick } from '../src/utils/food.ts';
import { housingCapacity, woodPerTick } from '../src/utils/economy.ts';
import { createRun, draw } from './model.ts';

export const openings = [
  { strategy: 'farm', fields: 28, stores: 0, mills: 0, workshopAfter: 1 },
  { strategy: 'housing', fields: 12, stores: 0, mills: 0, workshopAfter: 2 },
  { strategy: 'storage', fields: 20, stores: 2, mills: 0, workshopAfter: 1 },
  { strategy: 'research', fields: 20, stores: 0, mills: 'max' as const, workshopAfter: 1 },
  { strategy: 'balanced', fields: 20, stores: 1, mills: 1, workshopAfter: 1 },
];

export function progression(seed: number, limited: boolean, plan: typeof openings[number], config = DEFAULT_GAME_CONFIG) {
  const run = createRun(seed, limited, config);
  const c = run.state;
  const targetMills = plan.mills === 'max' ? config.SAWMILL_LEVELS : Math.min(plan.mills, config.SAWMILL_LEVELS);
  const dates = { firstLodge: 0, worker: 0, workshop: 0, secondLodge: 0, survey: 0, firstMill: 0, fourthLodge: 0 };
  let idleDays = 0;
  let lastPurchase = 0;
  let longestWait = 0;
  const cap = run.caps;
  // Convert in installments when the next purchase won't fit in a single batch.
  function fund(cost: number) {
    if (c.wood < cost) run.convert();
    return c.wood >= cost;
  }
  function purchase(day: number) {
    if (c.berryFields < plan.fields) {
      const cost = berryFieldCost(c.berryFields, config);
      if (c.berries < cost) return false;
      c.berries -= cost;
      c.berryFields++;
      return true;
    }
    if (limited && run.buildings.berries < plan.stores) {
      return fund(run.price('berries')) && run.expand('berries');
    }
    if (!c.workshop && c.lodges >= plan.workshopAfter) {
      if (!fund(config.WORKSHOP_COST)) return false;
      c.wood -= config.WORKSHOP_COST;
      c.workshop = true;
      dates.workshop = day;
      return true;
    }
    const mill = sawmillCost(c.sawmill, config);
    if (c.sawmill < targetMills && c.lodges >= mill.lodges) {
      if (c.survey === null) {
        if (!fund(config.SURVEY_WOOD) || c.mud < config.SURVEY_MUD) return false;
        c.wood -= config.SURVEY_WOOD;
        c.mud -= config.SURVEY_MUD;
        c.survey = 0;
        return true;
      }
      if (c.survey !== config.SURVEY_WORK) return false;
      if (!fund(mill.wood) || c.science < mill.science) return false;
      c.wood -= mill.wood;
      c.science -= mill.science;
      c.sawmill++;
      dates.firstMill ||= day;
      return true;
    }
    if (c.lodges >= 4) return false;
    const cost = lodgeCost(c.lodges, config);
    if (cost > cap.wood) return fund(run.price('wood')) && run.expand('wood');
    if (!fund(cost)) return false;
    c.wood -= cost;
    c.lodges++;
    if (c.lodges === 1) dates.firstLodge = day;
    if (c.lodges === 2) dates.secondLodge = day;
    if (c.lodges === 4) dates.fourthLodge = day;
    return true;
  }
  for (let day = 1; day <= config.DAYS_IN_YEAR; day++) {
    run.advance(day - 1);
    if (c.beavers.length) dates.worker ||= day;
    if (c.survey === config.SURVEY_WORK) dates.survey ||= day;
    if (purchase(day)) {
      longestWait = Math.max(longestWait, day - lastPurchase - 1);
      lastPurchase = day;
    } else if (!dates.fourthLodge) idleDays++;
    const mill = sawmillCost(c.sawmill, config);
    let task: JobId = 'woodGnawer';
    if (c.sawmill < targetMills && c.lodges >= mill.lodges) {
      if (c.survey === null && c.mud < config.SURVEY_MUD) task = 'mudDigger';
      else if (c.survey !== null && c.survey < config.SURVEY_WORK) task = 'surveyor';
      else if (c.survey === config.SURVEY_WORK && c.science < mill.science) task = 'researcher';
    }
    c.beavers.forEach((b, i) => { b.job = i < 2 ? task : 'woodGnawer'; });
  }
  if (!dates.fourthLodge) longestWait = Math.max(longestWait, config.DAYS_IN_YEAR - lastPurchase);
  return {
    ...run.metrics(), strategy: plan.strategy, ...dates, reachedFour: Number(!!dates.fourthLodge),
    idleDays, longestWait, fields: c.berryFields, lodges: c.lodges, mills: c.sawmill,
    berriesDay: berryHarvestPerTick(c, config.DAYS_IN_YEAR - 1, 0, config) * config.TICKS_PER_DAY,
    woodDay: c.beavers.filter(b => b.job === 'woodGnawer').length * woodPerTick(c, config) * config.TICKS_PER_DAY,
    winterStock: c.berries,
  };
}

export const survivalYears = 5;

export const preparations = [
  { strategy: 'unprepared', banks: 0, irrigators: 0, stores: 0, deposit: false, convert: 1 },
  { strategy: 'expansion', banks: 2, irrigators: 0, stores: 0, deposit: false, convert: 0.8 },
  { strategy: 'balanced', banks: 4, irrigators: 1, stores: 1, deposit: true, convert: 0.5 },
  { strategy: 'prepared', banks: 8, irrigators: 3, stores: 3, deposit: true, convert: 0 },
];

export function survival(seed: number, limited: boolean, plan: typeof preparations[number], config = DEFAULT_GAME_CONFIG) {
  const run = createRun(seed, limited, config);
  const c = run.state;
  // Matched established colonies at the beginning of spring, before stockpiling.
  const sample = (index: number, max: number) => Math.floor(draw(seed, -index) * (max + 1));
  c.berryFields = 12 + sample(1, 16);
  c.lodges = 3 + sample(2, 2);
  c.protectedFields = sample(3, plan.banks);
  const irrigators = sample(4, plan.irrigators);
  c.irrigation = true;
  c.workshop = true;
  c.survey = config.SURVEY_WORK;
  c.beavers = Array.from({ length: housingCapacity(c.lodges, config) }, () => ({
    name: 'Resident', birthday: 0, age: config.WINTER_DAYS, health: config.MAX_BEAVER_HEALTH,
  }));
  let winterStock = 0;
  let winterDeaths = 0;
  let springHealth = 0;
  let recovered = 0;
  let cleanWinters = 0;
  let before = 0;
  let original: typeof c.beavers = [];
  let survivors: typeof c.beavers = [];
  for (let day = config.WINTER_DAYS; day < config.WINTER_DAYS + survivalYears * config.DAYS_IN_YEAR; day++) {
    if (day % config.DAYS_IN_YEAR === 0) {
      if (plan.deposit) {
        const amount = Math.min(config.STORE_CAPACITY - c.stored, c.berries);
        c.stored += amount;
        c.berries -= amount;
      }
      run.convert(plan.convert);
      before = run.metrics().deaths;
      if (day === config.DAYS_IN_YEAR) {
        winterStock = c.berries + c.stored;
        original = [...c.beavers];
      }
    }
    if (limited && run.buildings.berries < plan.stores) run.expand('berries');
    c.beavers.forEach((b, i) => { b.job = i < irrigators ? 'irrigator' : 'woodGnawer'; });
    run.advance(day);
    if ((day + 1) % config.DAYS_IN_YEAR === config.WINTER_DAYS) {
      const losses = run.metrics().deaths - before;
      if (!losses && c.beavers.length) cleanWinters++;
      if (day + 1 === config.DAYS_IN_YEAR + config.WINTER_DAYS) {
        winterDeaths = losses;
        survivors = original.filter(b => c.beavers.includes(b));
        if (original.length) springHealth = survivors.reduce((sum, b) => sum + b.health, 0) / original.length;
      }
    }
    if (original.length && day + 1 === config.DAYS_IN_YEAR + config.WINTER_DAYS + config.SPRING_DAYS) {
      recovered = survivors.filter(b => c.beavers.includes(b) && b.health === config.MAX_BEAVER_HEALTH).length / original.length;
    }
  }
  return {
    ...run.metrics(), strategy: plan.strategy, fields: c.berryFields, lodges: c.lodges,
    banks: c.protectedFields, irrigators, winterStock, winterDeaths, noDeaths: Number(!winterDeaths),
    springHealth, recovered, cleanWinters,
  };
}
