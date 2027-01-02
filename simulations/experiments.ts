import { DEFAULT_GAME_CONFIG } from '../src/config/game.ts';
import type { JobId } from '../src/types/beaver.ts';
import { berryBushCost, lodgeCost, sawmillCost } from '../src/utils/buildingCosts.ts';
import { berryHarvestPerTick } from '../src/utils/food.ts';
import { housingCapacity, woodPerTick } from '../src/utils/economy.ts';
import { createRun, draw } from './model.ts';
import { countWorkers } from '../src/utils/beaverHealth.ts';
import { irrigationCapacity } from '../src/utils/jobResources.ts';
import { constructionTicks } from '../src/utils/construction.ts';

export const openings = [
  { strategy: 'farm', bushes: 28, stores: 0, mills: 0, workshopAfter: 1 },
  { strategy: 'housing', bushes: 12, stores: 0, mills: 0, workshopAfter: 2 },
  { strategy: 'storage', bushes: 20, stores: 2, mills: 0, workshopAfter: 1 },
  { strategy: 'research', bushes: 20, stores: 0, mills: 'max' as const, workshopAfter: 1 },
  { strategy: 'balanced', bushes: 20, stores: 1, mills: 1, workshopAfter: 1 },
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
  function purchase() {
    if (c.berryBushes < plan.bushes) {
      const cost = berryBushCost(c.berryBushes, config);
      if (c.berries < cost) return false;
      c.berries -= cost;
      c.berryBushes++;
      return true;
    }
    if (limited && run.buildings.berries < plan.stores) {
      return !run.sites.berries && fund(run.price('berries')) && run.expand('berries');
    }
    if (!c.workshop && c.lodges >= plan.workshopAfter) {
      if (run.sites.workshop || !fund(config.WORKSHOP_COST)) return false;
      c.wood -= config.WORKSHOP_COST;
      run.sites.workshop = constructionTicks('workshop', config);
      return true;
    }
    const mill = sawmillCost(c.sawmill, config);
    if (c.sawmill < targetMills && c.lodges >= mill.lodges) {
      if (run.sites.sawmill) return false;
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
      run.sites.sawmill = constructionTicks('sawmill', config);
      return true;
    }
    if (c.lodges >= 4 || run.sites.lodge || run.sites.wood) return false;
    const cost = lodgeCost(c.lodges, config);
    if (cost > cap.wood) return fund(run.price('wood')) && run.expand('wood');
    if (!fund(cost)) return false;
    c.wood -= cost;
    run.sites.lodge = constructionTicks('lodge', config);
    return true;
  }
  for (let day = 1; day <= config.DAYS_IN_YEAR; day++) {
    run.advance(day - 1);
    if (c.lodges >= 1) dates.firstLodge ||= day;
    if (c.lodges >= 2) dates.secondLodge ||= day;
    if (c.lodges >= 4) dates.fourthLodge ||= day;
    if (c.workshop) dates.workshop ||= day;
    if (c.sawmill > 0) dates.firstMill ||= day;
    if (c.beavers.length) dates.worker ||= day;
    if (c.survey === config.SURVEY_WORK) dates.survey ||= day;
    if (purchase()) {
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
    idleDays, longestWait, bushes: c.berryBushes, lodges: c.lodges, mills: c.sawmill,
    berriesDay: berryHarvestPerTick(c, config.DAYS_IN_YEAR - 1, 0, config) * config.TICKS_PER_DAY,
    woodDay: countWorkers(c.beavers, 'woodGnawer', config) * woodPerTick(c, config) * config.TICKS_PER_DAY,
    winterStock: c.berries,
  };
}

export const survivalYears = 5;

export const preparations = [
  { strategy: 'unprepared', banks: 0, irrigators: 0, stores: 0, convert: 1 },
  { strategy: 'expansion', banks: 2, irrigators: 0, stores: 0, convert: 0.8 },
  { strategy: 'balanced', banks: 4, irrigators: 1, stores: 1, convert: 0.5 },
  { strategy: 'prepared', banks: 8, irrigators: 3, stores: 3, convert: 0 },
];

export function survival(seed: number, limited: boolean, plan: typeof preparations[number], config = DEFAULT_GAME_CONFIG) {
  const run = createRun(seed, limited, config);
  const c = run.state;
  // Matched established colonies at the beginning of spring, before stockpiling.
  const sample = (index: number, max: number) => Math.floor(draw(seed, -index) * (max + 1));
  c.berryBushes = 12 + sample(1, 16);
  c.lodges = 3 + sample(2, 2);
  c.protectedBushes = sample(3, plan.banks);
  const irrigators = sample(4, plan.irrigators);
  c.irrigation = true;
  c.irrigatedBushes = irrigationCapacity(c.berryBushes, irrigators, config);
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
      run.convert(plan.convert);
      before = run.metrics().deaths;
      if (day === config.DAYS_IN_YEAR) {
        winterStock = c.berries;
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
    ...run.metrics(), strategy: plan.strategy, bushes: c.berryBushes, lodges: c.lodges,
    banks: c.protectedBushes, irrigators, winterStock, winterDeaths, noDeaths: Number(!winterDeaths),
    springHealth, recovered, cleanWinters,
  };
}
