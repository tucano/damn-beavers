import { MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';
import type { Beaver } from '@/types/beaver';
import type { BerryFieldCounts } from '@/types/berryField';
import { berryDemandPerTick, berryHarvestPerTick, canWelcome, shareMeal } from '@/utils/food';

interface FoodStatusInput {
    beavers: readonly Beaver[];
    capacity: number;
    fields: BerryFieldCounts;
    irrigators: number;
    berries: number;
    stored: number;
    day: number;
    followingDay: number;
}

export function foodStatus({ beavers, capacity, fields, irrigators, berries, stored, day, followingDay }: FoodStatusInput) {
    const population = beavers.length;
    const crop = berryHarvestPerTick(fields, day, irrigators);
    const harvest = crop * TICKS_PER_DAY;
    const demand = berryDemandPerTick(population) * TICKS_PER_DAY;
    const meal = shareMeal(berries + stored + crop, population);
    const recovering = meal.recovery > 0 && beavers.some(beaver => beaver.health < MAX_BEAVER_HEALTH);
    const arrivalsPaused = population < capacity &&
        !canWelcome(meal, berryHarvestPerTick(fields, followingDay, irrigators), population);

    return { harvest, demand, net: harvest - demand, meal, recovering, arrivalsPaused };
}
