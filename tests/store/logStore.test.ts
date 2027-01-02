import { RESEARCH_COST, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { MAX_LOG_ENTRIES } from '@/config/runtime';
import { exportGameSave, importGameSave } from '@/saves/saveTransfer';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProjectStore } from '@/store/projectStore';
import { buildStorage, useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { sawmillCost } from '@/utils/buildingCosts';
import { constructionTicks } from '@/utils/construction';
import { resources } from '@/utils/storage';
import { renderHook, act } from '@testing-library/react';
import { useLogStore } from '@/store/logStore';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';

describe('useLogStore', () => {
    beforeEach(() => {
        // Polyfill crypto.randomUUID if not available
        if (typeof crypto === 'undefined' || !crypto.randomUUID) {
            Object.defineProperty(globalThis, 'crypto', {
                value: {
                    randomUUID: () => 'test-uuid-' + Math.random().toString(36).slice(2, 11),
                },
                configurable: true,
            });
        }
    });

    afterEach(() => {
        act(() => {
            useLogStore.getState().reset();
        });
    });

    it('should have empty logs initially', () => {
        const { result } = renderHook(() => useLogStore());
        expect(result.current.logs).toEqual([]);
    });

    it('should add a log entry', () => {
        const { result } = renderHook(() => useLogStore());
        const message = 'Test log message';

        act(() => {
            result.current.addLog(message);
        });

        expect(result.current.logs).toHaveLength(1);
        expect(result.current.logs[0].message).toBe(message);
        expect(result.current.logs[0].type).toBe('info');
        expect(result.current.logs[0].id).toBeDefined();
        expect(result.current.logs[0].timestamp).toBeLessThanOrEqual(Date.now());
    });

    it('should add multiple logs in reverse chronological order', () => {
        const { result } = renderHook(() => useLogStore());

        act(() => {
            result.current.addLog('Log 1');
            result.current.addLog('Log 2');
        });

        expect(result.current.logs).toHaveLength(2);
        expect(result.current.logs[0].message).toBe('Log 2');
        expect(result.current.logs[1].message).toBe('Log 1');
    });

    it('should limit the number of logs to the configured maximum', () => {
        const { result } = renderHook(() => useLogStore());

        act(() => {
            for (let i = 1; i <= MAX_LOG_ENTRIES + 10; i++) {
                result.current.addLog(`Log ${i}`);
            }
        });

        expect(result.current.logs).toHaveLength(MAX_LOG_ENTRIES);
        expect(result.current.logs[0].message).toBe(`Log ${MAX_LOG_ENTRIES + 10}`);
        expect(result.current.logs.at(-1)?.message).toBe('Log 11');
    });

    it('should reset logs', () => {
        const { result } = renderHook(() => useLogStore());

        act(() => {
            result.current.addLog('Test log');
        });

        expect(result.current.logs).toHaveLength(1);

        act(() => {
            result.current.reset();
        });

        expect(result.current.logs).toHaveLength(0);
    });

    it('records each successful building and research purchase and keeps them in an exported save', () => {
        const bush = useBerryBushStore.getState();
        const lodge = useLodgeStore.getState();
        const project = useProjectStore.getState();
        const log = useLogStore.getState();
        const ticks = 10 * TICKS_PER_DAY;
        const firstSawmill = sawmillCost(0);
        const nextSawmill = sawmillCost(1);
        useTimeStore.setState({ ticks, days: 10, isPaused: true });
        const earliest = Date.now();

        bush.plantBerryBush();
        lodge.buildLodge();
        project.researchIrrigation();
        expect(useLogStore.getState().logs).toEqual([]);

        useBerryStore.setState({ berries: 100 });
        useWoodStore.setState({ wood: 2000 });
        useMudStore.setState({ mud: 100 });
        bush.plantBerryBush();
        const clock = useTimeStore.getState();
        lodge.buildLodge();
        clock.advanceTicks(constructionTicks('lodge'));
        project.buildWorkshop();
        project.buildWorkshop();
        clock.advanceTicks(constructionTicks('workshop'));
        project.protectBush();
        clock.advanceTicks(constructionTicks('riverbank'));
        project.startSurvey();
        project.startSurvey();
        useLodgeStore.setState({ lodges: nextSawmill.lodges });
        useProjectStore.setState({ survey: SURVEY_WORK, science: RESEARCH_COST + firstSawmill.science + nextSawmill.science });
        project.researchIrrigation();
        project.researchIrrigation();
        project.upgradeSawmill();
        clock.advanceTicks(constructionTicks('sawmill'));
        project.upgradeSawmill();
        clock.advanceTicks(constructionTicks('sawmill'));
        for (const resource of resources) buildStorage(resource);
        clock.advanceTicks(constructionTicks('wood'));

        const purchases = useLogStore.getState().logs.filter(entry => entry.event?.kind === 'purchase');
        const expected = [
            'berryBush', 'lodge', 'workshop', 'riverbank', 'survey', 'irrigation',
            'sawmill', 'sawmill', ...resources,
        ].map((item, index) => ({ kind: 'purchase', item, count: index === 7 ? 2 : 1 })).reverse();
        expect(purchases.map(entry => entry.event)).toEqual(expected);
        for (const purchase of purchases) {
            expect(purchase.tick).toBeGreaterThanOrEqual(ticks);
            expect(purchase.timestamp).toBeGreaterThanOrEqual(earliest);
        }

        for (let i = 0; i < MAX_LOG_ENTRIES + 1; i++) log.addLog(`Event ${i}`);
        expect(useLogStore.getState().logs).toHaveLength(MAX_LOG_ENTRIES + purchases.length);
        const save = exportGameSave();
        log.reset();
        importGameSave(save);
        expect(useLogStore.getState().logs.slice(MAX_LOG_ENTRIES)).toEqual(purchases);

        bush.reset();
        lodge.reset();
        project.reset();
        useCapacityStore.getState().reset();
        useTimeStore.getState().reset();
    });
});
