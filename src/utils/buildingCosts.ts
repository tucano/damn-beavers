import {
    BERRY_FIELD_BASE_COST, BERRY_FIELD_PRICE_RATIO,
    LODGE_BASE_COST_WOOD, LODGE_PRICE_RATIO,
} from '@/config/game';

export const berryFieldCost = (owned: number) =>
    Math.floor(BERRY_FIELD_BASE_COST * BERRY_FIELD_PRICE_RATIO ** owned);

export const lodgeCost = (owned: number) =>
    Math.floor(LODGE_BASE_COST_WOOD * LODGE_PRICE_RATIO ** owned);
