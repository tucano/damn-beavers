import { BEAVER_NAMES } from '@/config/names';

export const getRandomBeaverName = (): string => {
    const randomIndex = Math.floor(Math.random() * BEAVER_NAMES.length);
    return BEAVER_NAMES[randomIndex];
};
