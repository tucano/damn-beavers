import { MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';
import type { Beaver } from '@/types/beaver';
import type { BerryBushCounts } from '@/types/berryBush';
import { berryDemandPerTick, berryHarvestPerTick, canWelcome, shareMeal } from '@/utils/food';

interface FoodStatusInput {
    beavers: readonly Beaver[];
    capacity: number;
    bushes: BerryBushCounts;
    irrigators: number;
    berries: number;
    stored: number;
    day: number;
    followingDay: number;
}

export function foodStatus({ beavers, capacity, bushes, irrigators, berries, stored, day, followingDay }: FoodStatusInput) {
    const population = beavers.length;
    const crop = berryHarvestPerTick(bushes, day, irrigators);
    const harvest = crop * TICKS_PER_DAY;
    const demand = berryDemandPerTick(population) * TICKS_PER_DAY;
    const meal = shareMeal(berries + stored + crop, population);
    const recovering = meal.recovery > 0 && beavers.some(beaver => beaver.health < MAX_BEAVER_HEALTH);
    const arrivalsPaused = population < capacity &&
        !canWelcome(meal, berryHarvestPerTick(bushes, followingDay, irrigators), population);

    return { harvest, demand, net: harvest - demand, meal, recovering, arrivalsPaused };
}
