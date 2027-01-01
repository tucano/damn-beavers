import { describe, it, expect, beforeEach } from 'vitest';
import { elapsedDays, useTimeStore } from '@/store/useTimeStore';
import { act } from '@testing-library/react';
import { TICKS_PER_DAY } from '@/config/game';

describe('useTimeStore', () => {
    beforeEach(() => {
        act(() => {
            useTimeStore.getState().reset();
        });
    });

    it('initializes with 0 days and not paused', () => {
        const state = useTimeStore.getState();
        expect(state.days).toBe(0);
        expect(state.ticks).toBe(0);
        expect(state.isPaused).toBe(false);
    });

    it('increases days', () => {
        act(() => {
            useTimeStore.getState().increaseDays(5);
        });
        expect(useTimeStore.getState().days).toBe(5);
        expect(useTimeStore.getState().ticks).toBe(5 * TICKS_PER_DAY);
    });

    it('increases ticks and updates days', () => {
        // 1 tick
        act(() => useTimeStore.getState().tick());
        expect(useTimeStore.getState().ticks).toBe(1);
        expect(useTimeStore.getState().days).toBe(0);

        // 9 more ticks -> 10 ticks total -> 1 day (assuming TICKS_PER_DAY is 10)
        for(let i=0; i<TICKS_PER_DAY - 1; i++) {
             act(() => useTimeStore.getState().tick());
        }
        expect(useTimeStore.getState().ticks).toBe(TICKS_PER_DAY);
        expect(useTimeStore.getState().days).toBe(1);
    });

    it('toggles pause', () => {
        act(() => {
            useTimeStore.getState().togglePause();
        });
        expect(useTimeStore.getState().isPaused).toBe(true);
        act(() => {
            useTimeStore.getState().togglePause();
        });
        expect(useTimeStore.getState().isPaused).toBe(false);
    });

    it('sets paused', () => {
        act(() => {
            useTimeStore.getState().setPaused(true);
        });
        expect(useTimeStore.getState().isPaused).toBe(true);
    });

    it('resets state', () => {
        act(() => {
            useTimeStore.getState().increaseDays(10);
            useTimeStore.getState().setPaused(true);
            useTimeStore.getState().reset();
        });
        expect(useTimeStore.getState().days).toBe(0);
        expect(useTimeStore.getState().ticks).toBe(0);
        expect(useTimeStore.getState().isPaused).toBe(false);
    });
});

describe('offline time', () => {
    it('ignores legacy, invalid, future and brief timestamps and caps whole days', () => {
        const now = 1_000_000;
        for (const value of [undefined, null, NaN, 0, '123', now + 1, now - 9999]) {
            expect(elapsedDays(value, now)).toBe(0);
        }
        expect(elapsedDays(now - 10999, now)).toBe(10);
        expect(elapsedDays(1, now)).toBe(400);
    });

    it('applies elapsed time only once and respects pause and skip', () => {
        const { resolveAbsence, reset } = useTimeStore.getState();
        reset();
        useTimeStore.setState({ offlineDays: 11 });
        resolveAbsence(true);
        resolveAbsence(true);
        expect(useTimeStore.getState().ticks).toBe(110);
        useTimeStore.setState({ offlineDays: 11 });
        resolveAbsence(false);
        useTimeStore.setState({ offlineDays: 11, isPaused: true });
        resolveAbsence(true);
        expect(useTimeStore.getState()).toMatchObject({ ticks: 110, offlineDays: 0 });
    });
});
