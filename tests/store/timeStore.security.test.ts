import { describe, it, expect, beforeEach } from 'vitest';
import { useTimeStore } from '@/store/timeStore';
import { act } from '@testing-library/react';

describe('useTimeStore Security', () => {
    beforeEach(() => {
        act(() => {
            useTimeStore.getState().reset();
        });
    });

    it('should not allow decreasing days via advanceDays', () => {
        act(() => {
            useTimeStore.getState().advanceDays(10);
        });
        expect(useTimeStore.getState().days).toBe(10);

        act(() => {
            useTimeStore.getState().advanceDays(-5);
        });

        expect(useTimeStore.getState().days).toBe(10);
    });

    it('should not allow setting timeMultiplier to 0 or negative', () => {
        act(() => {
            useTimeStore.getState().setTimeMultiplier(0);
        });
        expect(useTimeStore.getState().timeMultiplier).toBeGreaterThan(0);

        act(() => {
            useTimeStore.getState().setTimeMultiplier(-1);
        });
        expect(useTimeStore.getState().timeMultiplier).toBeGreaterThan(0);
    });
});
