import { simulateTicks } from './simulation';
import { saveStorage } from './saveStorage';
import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { TICKS_PER_DAY } from '@/config/game';

interface TimeState {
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
                    reset: () => set({ ticks: 0, days: 0, isPaused: false, timeMultiplier: 1 }),
                };
            },
            {
                name: 'time-storage',
                storage: saveStorage<TimeState>(),
                version: 1,
                migrate: (saved) => saved as TimeState,
                merge: (saved, current) => {
                    const state = saved as Partial<TimeState> | undefined;
                    // Legacy saves recorded whole days without ticks.
                    const ticks = state?.ticks ?? (state?.days ?? 0) * TICKS_PER_DAY;
                    if (!Number.isSafeInteger(ticks) || ticks < 0) return current;
                    const speed = state?.timeMultiplier ?? 1;
                    return {
                        ...current,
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
