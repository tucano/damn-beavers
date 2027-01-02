import { MAX_BEAVER_HEALTH, TICKS_PER_DAY } from '@/config/game';
import type { Beaver } from '@/types/beaver';
import type { BerryBushCounts } from '@/types/berryBush';
import { berryDemandPerTick, berryHarvestPerTick, canWelcome, colonyMeal } from '@/utils/food';

interface FoodStatusInput {
    beavers: readonly Beaver[];
    capacity: number;
    bushes: BerryBushCounts;
    irrigatedBushes: number;
    berries: number;
    day: number;
    followingDay: number;
}

export function foodStatus({ beavers, capacity, bushes, irrigatedBushes, berries, day, followingDay }: FoodStatusInput) {
    const population = beavers.length;
    const crop = berryHarvestPerTick(bushes, day, irrigatedBushes);
    const harvest = crop * TICKS_PER_DAY;
    const demand = berryDemandPerTick(population) * TICKS_PER_DAY;
    const meal = colonyMeal(berries + crop, population);
    const recovering = beavers.some((beaver, index) => index < meal.fed && beaver.health < MAX_BEAVER_HEALTH);
    const arrivalsPaused = population < capacity &&
        !canWelcome(meal, berryHarvestPerTick(bushes, followingDay, irrigatedBushes), population);

    return { harvest, demand, net: harvest - demand, meal, recovering, arrivalsPaused };
}
