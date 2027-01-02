import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useBerryStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { useBeaverStore } from '@/store/beaverStore';
import {
    FIRST_WINTER_YIELD,
    SPRING_YIELD,
    BERRY_BUSH_BASE_COST,
    BERRY_BUSH_PRODUCTION_PER_TICK,
    TICKS_PER_DAY,
    WINTER_DAYS,
    SPRING_DAYS,
    SUMMER_DAYS
} from '@/config/game';

describe('useBerryBushStore', () => {
  beforeEach(() => {
    act(() => {
      useBerryBushStore.getState().reset();
      useBerryStore.getState().reset();
      useTimeStore.getState().reset();
      useBeaverStore.getState().reset();
    });
  });

  it('should have 0 berry bushes initially', () => {
    const { result } = renderHook(() => useBerryBushStore());
    expect(result.current.berryBushes).toBe(0);
  });

  it('should not build a berry bush if not enough berries', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      result.current.plantBerryBush();
    });

    expect(result.current.berryBushes).toBe(0);
  });

  it('should build a berry bush if enough berries', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      useBerryStore.getState().adjustBalance(BERRY_BUSH_BASE_COST);
    });

    act(() => {
      result.current.plantBerryBush();
    });

    expect(result.current.berryBushes).toBe(1);
    expect(useBerryStore.getState().berries).toBe(0);
  });

  it('should increase berries daily based on bushes and season', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      useBerryStore.getState().adjustBalance(BERRY_BUSH_BASE_COST);
      result.current.plantBerryBush();
      // Reset berries after build to easily track production
      useBerryStore.getState().reset();
    });

    expect(result.current.berryBushes).toBe(1);

    // Day 0 is Winter.
    // Tick to Day 1.
    act(() => {
      useTimeStore.getState().advanceDays(1);
    });

    // Daily production = PER_TICK * TICKS_PER_DAY
    expect(useBerryStore.getState().berries).toBeCloseTo(BERRY_BUSH_PRODUCTION_PER_TICK * TICKS_PER_DAY * FIRST_WINTER_YIELD);
  });

  it('should use Spring modifier', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      useBerryStore.getState().adjustBalance(BERRY_BUSH_BASE_COST);
      result.current.plantBerryBush();

      // Jump to Spring
      useTimeStore.getState().advanceDays(WINTER_DAYS);
    });

    expect(useTimeStore.getState().days).toBe(WINTER_DAYS);

    act(() => {
      // Reset berries AFTER jumping to ensure we only count the next day's production
      useBerryStore.getState().reset();
      useTimeStore.getState().advanceDays(1);
    });

    expect(useBerryStore.getState().berries).toBeCloseTo(BERRY_BUSH_PRODUCTION_PER_TICK * TICKS_PER_DAY * SPRING_YIELD);
  });

  it('should use Summer modifier (1.0x)', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      useBerryStore.getState().adjustBalance(BERRY_BUSH_BASE_COST);
      result.current.plantBerryBush();

      // Jump to Summer
      useTimeStore.getState().advanceDays(WINTER_DAYS + SPRING_DAYS);
    });

    expect(useTimeStore.getState().days).toBe(WINTER_DAYS + SPRING_DAYS);

    act(() => {
      useBerryStore.getState().reset();
      useTimeStore.getState().advanceDays(1);
    });

    expect(useBerryStore.getState().berries).toBeCloseTo(BERRY_BUSH_PRODUCTION_PER_TICK * TICKS_PER_DAY * 1.0);
  });

  it('should use Autumn modifier (1.0x)', () => {
    const { result } = renderHook(() => useBerryBushStore());

    act(() => {
      useBerryStore.getState().adjustBalance(BERRY_BUSH_BASE_COST);
      result.current.plantBerryBush();

      // Jump to Autumn
      useTimeStore.getState().advanceDays(WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS);
    });

    expect(useTimeStore.getState().days).toBe(WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS);

    act(() => {
      useBerryStore.getState().reset();
      useTimeStore.getState().advanceDays(1);
    });

    expect(useBerryStore.getState().berries).toBeCloseTo(BERRY_BUSH_PRODUCTION_PER_TICK * TICKS_PER_DAY * 1.0);
  });
});
