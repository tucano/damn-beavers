import { BERRY_CONSUMPTION_PER_TICK, DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { harvestPerTick } from './berryYield';

// Outside winter, plan for the next year. During winter use the current harvest.
export function winterDay(ticks: number) {
  const day = Math.floor(ticks / TICKS_PER_DAY);
  const start = day - day % DAYS_IN_YEAR;
  return day - start < WINTER_DAYS ? start : start + DAYS_IN_YEAR;
}

export function winterForecast(ticks: number, population: number, fields: number, protectedFields: number, irrigators = 0) {
  const elapsed = ticks % (DAYS_IN_YEAR * TICKS_PER_DAY);
  const winter = WINTER_DAYS * TICKS_PER_DAY;
  const current = elapsed < winter;
  const remaining = current ? winter - elapsed : winter;
  const harvest = harvestPerTick(fields, winterDay(ticks), protectedFields, irrigators);
  const net = harvest - population * BERRY_CONSUMPTION_PER_TICK;
  return { current, harvest, days: remaining / TICKS_PER_DAY, balance: net * remaining };
}
