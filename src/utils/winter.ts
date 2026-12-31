import { BERRY_CONSUMPTION_PER_TICK, DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { harvestPerTick } from './berryYield';

export function winterForecast(ticks: number, population: number, fields: number, protectedFields: number, irrigators = 0) {
  const elapsed = ticks % (DAYS_IN_YEAR * TICKS_PER_DAY);
  const winter = WINTER_DAYS * TICKS_PER_DAY;
  const current = elapsed < winter;
  const remaining = current ? winter - elapsed : winter;
  const net = harvestPerTick(fields, 0, protectedFields, irrigators) - population * BERRY_CONSUMPTION_PER_TICK;
  return { current, days: remaining / TICKS_PER_DAY, balance: net * remaining };
}
