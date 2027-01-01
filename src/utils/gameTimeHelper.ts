import { en } from '../i18n/en.ts';
import { DEFAULT_GAME_CONFIG, DAYS_IN_YEAR, WINTER_DAYS, SPRING_DAYS, SUMMER_DAYS } from '../config/game.ts';

export type Season = 'Winter' | 'Spring' | 'Summer' | 'Autumn';

export const getSeason = (totalDays: number, config = DEFAULT_GAME_CONFIG): Season => {
    const dayOfYear = totalDays % config.DAYS_IN_YEAR;

    if (dayOfYear < config.WINTER_DAYS) {
        return 'Winter';
    } else if (dayOfYear < config.WINTER_DAYS + config.SPRING_DAYS) {
        return 'Spring';
    } else if (dayOfYear < config.WINTER_DAYS + config.SPRING_DAYS + config.SUMMER_DAYS) {
        return 'Summer';
    } else {
        return 'Autumn';
    }
};

export const formatGameTime = (totalDays: number, t = en): string => {
    const year = Math.floor(totalDays / DAYS_IN_YEAR) + 1;
    const dayOfYear = totalDays % DAYS_IN_YEAR;
    const season = getSeason(totalDays);

    let seasonDay: number;

    if (season === 'Winter') {
        seasonDay = dayOfYear + 1;
    } else if (season === 'Spring') {
        seasonDay = dayOfYear - WINTER_DAYS + 1;
    } else if (season === 'Summer') {
        seasonDay = dayOfYear - (WINTER_DAYS + SPRING_DAYS) + 1;
    } else {
        seasonDay = dayOfYear - (WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS) + 1;
    }

    return t.date(year, t.seasons[season], seasonDay);
};

export const formatBeaverAge = (days: number, t = en): string => {
    const years = Math.floor(days / DAYS_IN_YEAR);
    const remainingDays = days % DAYS_IN_YEAR;

    const dayString = `${remainingDays} ${remainingDays === 1 ? t.day : t.days}`;
    if (!years) return dayString;
    const yearString = `${years} ${years === 1 ? t.year : t.years}`;
    return remainingDays ? `${yearString} ${t.and} ${dayString}` : yearString;
};
