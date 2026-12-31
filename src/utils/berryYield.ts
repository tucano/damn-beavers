import { BERRY_FIELD_PRODUCTION_PER_TICK, SPRING_YIELD, WINTER_YIELD } from '@/config/game';
import { getSeason } from './gameTimeHelper';

export function harvestPerTick(fields: number, day: number) {
  const season = getSeason(day);
  const modifier = season === 'Winter' ? WINTER_YIELD : season === 'Spring' ? SPRING_YIELD : 1;
  return fields * BERRY_FIELD_PRODUCTION_PER_TICK * modifier;
}
