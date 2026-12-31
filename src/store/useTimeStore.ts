import { simulateTicks } from './simulation';
import { flushSaves, saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { GAME_TICK_TIME, OFFLINE_MAX_DAYS, OFFLINE_MIN_DAYS, TICKS_PER_DAY } from '@/config/game';

export function elapsedDays(savedAt: unknown, now: number) {
    if (typeof savedAt !== 'number' || !Number.isSafeInteger(savedAt) || savedAt <= 0) return 0;
    const days = Math.floor((now - savedAt) / (GAME_TICK_TIME * TICKS_PER_DAY));
    return days >= OFFLINE_MIN_DAYS ? Math.min(days, OFFLINE_MAX_DAYS) : 0;
}

interface TimeState {
    offlineDays: number;
    resolveAbsence: (apply: boolean) => void;
    ticks: number;
    days: number;
    isPaused: boolean;
    timeMultiplier: number;
    increaseDays: (amount: number) => void;
    tick: () => void;
    advanceTicks: (count: number) => void;
    togglePause: () => void;
    setPaused: (paused: boolean) => void;
    setTimeMultiplier: (multiplier: number) => void;
    reset: () => void;
}

export const useTimeStore = create<TimeState>()(
    subscribeWithSelector(
        persist(
            (set, get) => {
                const advance = (count: number) => {
                    const start = get().ticks;
                    const ticks = start + count;
                    if (!Number.isSafeInteger(ticks) || ticks <= start) return;
                    simulateTicks(start, ticks);
                    set({ ticks, days: Math.floor(ticks / TICKS_PER_DAY) });
                };
                return {
                    offlineDays: 0,
                    resolveAbsence: (apply) => {
                        const { offlineDays, isPaused } = get();
                        if (!offlineDays) return;
                        set({ offlineDays: 0 });
                        if (apply && !isPaused) advance(offlineDays * TICKS_PER_DAY);
                        flushSaves();
                    },
                    ticks: 0,
                    days: 0,
                    isPaused: false,
                    timeMultiplier: 1,
                    increaseDays: (amount) => {
                        if (Number.isSafeInteger(amount) && amount > 0) advance(amount * TICKS_PER_DAY);
                    },
                    tick: () => advance(1),
                    advanceTicks: advance,
                    togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
                    setPaused: (paused) => set({ isPaused: paused }),
                    setTimeMultiplier: (multiplier) => {
                        if (Number.isFinite(multiplier) && multiplier > 0) set({ timeMultiplier: multiplier });
                    },
                    reset: () => set({ offlineDays: 0, ticks: 0, days: 0, isPaused: false, timeMultiplier: 1 }),
                };
            },
            {
                name: 'time-storage',
                storage: saveStorage<TimeState>(),
                version: 1,
                partialize: state => ({ ...state, offlineDays: 0, savedAt: Date.now() }),
                migrate: (saved) => saved as TimeState,
                merge: (saved, current) => {
                    const state = saved as (Partial<TimeState> & { savedAt?: number }) | undefined;
                    // Legacy saves recorded whole days without ticks.
                    const ticks = state?.ticks ?? (state?.days ?? 0) * TICKS_PER_DAY;
                    if (!Number.isSafeInteger(ticks) || ticks < 0) return current;
                    const speed = state?.timeMultiplier ?? 1;
                    return {
                        ...current,
                        offlineDays: state?.isPaused === false && Number.isSafeInteger(state.ticks)
                            ? elapsedDays(state.savedAt, Date.now()) : 0,
                        ticks,
                        days: Math.floor(ticks / TICKS_PER_DAY),
                        isPaused: state?.isPaused === true,
                        timeMultiplier: Number.isFinite(speed) && speed > 0 ? speed : 1,
                    };
                },
            }
        )
    )
);
