import { en } from '../i18n/en.ts';
import { DEFAULT_GAME_CONFIG, DAYS_IN_YEAR, type GameConfig } from '../config/game.ts';

export type Season = 'Winter' | 'Spring' | 'Summer' | 'Autumn';

export function dayAtTick(tick: number, config = DEFAULT_GAME_CONFIG): number {
    return Math.floor(tick / config.TICKS_PER_DAY);
}

function seasonDate(totalDays: number, config: GameConfig): { season: Season; day: number } {
    const day = totalDays % config.DAYS_IN_YEAR;
    const springStart = config.WINTER_DAYS;
    const summerStart = springStart + config.SPRING_DAYS;
    const autumnStart = summerStart + config.SUMMER_DAYS;

    if (day < springStart) return { season: 'Winter', day: day + 1 };
    if (day < summerStart) return { season: 'Spring', day: day - springStart + 1 };
    if (day < autumnStart) return { season: 'Summer', day: day - summerStart + 1 };
    return { season: 'Autumn', day: day - autumnStart + 1 };
}

export function getSeason(totalDays: number, config = DEFAULT_GAME_CONFIG): Season {
    return seasonDate(totalDays, config).season;
}

export const formatGameTime = (totalDays: number, t = en): string => {
    const year = Math.floor(totalDays / DAYS_IN_YEAR) + 1;
    const { season, day } = seasonDate(totalDays, DEFAULT_GAME_CONFIG);
    return t.date(year, t.seasons[season], day);
};

export const formatBeaverAge = (days: number, t = en): string => {
    const years = Math.floor(days / DAYS_IN_YEAR);
    const remainingDays = days % DAYS_IN_YEAR;

    const dayString = `${remainingDays} ${remainingDays === 1 ? t.day : t.days}`;
    if (!years) return dayString;
    const yearString = `${years} ${years === 1 ? t.year : t.years}`;
    return remainingDays ? `${yearString} ${t.and} ${dayString}` : yearString;
};
