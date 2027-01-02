import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useLodgeStore } from '@/store/lodgeStore';
import { useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { constructionTicks } from '@/utils/construction';
import { LODGE_BASE_COST_WOOD, LODGE_PRICE_RATIO } from '@/config/game';

describe('useLodgeStore', () => {
  beforeEach(() => {
    act(() => {
      useLodgeStore.getState().reset();
      useWoodStore.getState().reset();
    });
  });

  it('should have 0 lodges initially', () => {
    const { result } = renderHook(() => useLodgeStore());
    expect(result.current.lodges).toBe(0);
  });

  it('should not build a lodge if not enough wood', () => {
    const { result } = renderHook(() => useLodgeStore());

    act(() => {
      result.current.buildLodge();
    });

    expect(result.current.lodges).toBe(0);
  });

  it('should build a lodge if enough wood', () => {
    const { result } = renderHook(() => useLodgeStore());

    act(() => {
      useWoodStore.getState().adjustBalance(LODGE_BASE_COST_WOOD);
    });

    act(() => {
      result.current.buildLodge();
      useTimeStore.getState().advanceTicks(constructionTicks('lodge') - 1);
      expect(useLodgeStore.getState().lodges).toBe(0);
      useTimeStore.getState().tick();
    });

    expect(result.current.lodges).toBe(1);
    expect(useWoodStore.getState().wood).toBe(0);
  });

  it('should increase the cost for the second lodge', () => {
    const { result } = renderHook(() => useLodgeStore());

    // Build first lodge
    act(() => {
      useWoodStore.getState().adjustBalance(LODGE_BASE_COST_WOOD);
      result.current.buildLodge();
      expect(useLodgeStore.getState().lodges).toBe(0);
      useTimeStore.getState().advanceTicks(constructionTicks('lodge'));
    });
    expect(result.current.lodges).toBe(1);

    // Try to build second lodge with base cost (should fail)
    act(() => {
      useWoodStore.getState().adjustBalance(LODGE_BASE_COST_WOOD);
      result.current.buildLodge();
    });
    expect(result.current.lodges).toBe(1);

    // Build second lodge with increased cost
    const secondWoodCost = Math.floor(LODGE_BASE_COST_WOOD * LODGE_PRICE_RATIO);

    // We already added base cost, so we need to add the difference
    act(() => {
      useWoodStore.getState().adjustBalance(secondWoodCost - LODGE_BASE_COST_WOOD);
      result.current.buildLodge();
      useTimeStore.getState().advanceTicks(constructionTicks('lodge'));
    });
    expect(result.current.lodges).toBe(2);
  });
});
