import { GAME_TICK_TIME, TICKS_PER_DAY } from '@/config/game';
import { BATCH_INTERVAL_MS, MAX_TICKS_PER_BATCH } from '@/config/runtime';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useTimeStore } from '@/store/useTimeStore';
import { useGameTime } from '@/hooks/useGameTime';

beforeEach(() => {
  vi.useFakeTimers();
  useTimeStore.getState().reset();
  useTimeStore.getState().setTimeMultiplier(GAME_TICK_TIME);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('runs one tick per millisecond, excludes pauses and returns to normal speed', () => {
  const { unmount } = renderHook(useGameTime);
  const clock = useTimeStore.getState();
  act(() => vi.advanceTimersByTime(1100));
  expect(useTimeStore.getState()).toMatchObject({ ticks: 1100, days: Math.floor(1100 / TICKS_PER_DAY) });
  act(() => clock.setPaused(true));
  act(() => vi.advanceTimersByTime(3000));
  expect(useTimeStore.getState().ticks).toBe(1100);
  act(() => clock.setPaused(false));
  act(() => vi.advanceTimersByTime(100));
  expect(useTimeStore.getState().ticks).toBe(1200);
  act(() => clock.setTimeMultiplier(1));
  act(() => vi.advanceTimersByTime(GAME_TICK_TIME * TICKS_PER_DAY));
  expect(useTimeStore.getState().ticks).toBe(1200 + TICKS_PER_DAY);
  unmount();
  vi.advanceTimersByTime(GAME_TICK_TIME * TICKS_PER_DAY);
  expect(useTimeStore.getState().ticks).toBe(1200 + TICKS_PER_DAY);
});

it('counts elapsed time across delayed callbacks and bounds long stalls', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  renderHook(useGameTime);
  for (const [ms, ticks] of [[45.75, 45], [83.25, 83], [5083.25, 83 + MAX_TICKS_PER_BATCH], [5103.25, 103 + MAX_TICKS_PER_BATCH]]) {
    now.mockReturnValue(ms);
    act(() => vi.advanceTimersByTime(BATCH_INTERVAL_MS));
    expect(useTimeStore.getState().ticks).toBe(ticks);
  }
});

it('does not replay hidden time on return to accelerated play', () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  renderHook(useGameTime);
  act(() => vi.advanceTimersByTime(5000));
  expect(useTimeStore.getState().ticks).toBe(0);
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  act(() => vi.advanceTimersByTime(BATCH_INTERVAL_MS));
  expect(useTimeStore.getState().ticks).toBe(BATCH_INTERVAL_MS);
});
