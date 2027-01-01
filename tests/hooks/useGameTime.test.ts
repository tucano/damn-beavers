import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useTimeStore } from '@/store/useTimeStore';
import { useGameTime } from '@/hooks/useGameTime';

beforeEach(() => {
  vi.useFakeTimers();
  useTimeStore.getState().reset();
  useTimeStore.getState().setTimeMultiplier(100);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('runs 110 days in 1.1 seconds at 100×, excludes pauses and returns to normal speed', () => {
  const { unmount } = renderHook(useGameTime);
  const clock = useTimeStore.getState();
  act(() => vi.advanceTimersByTime(1100));
  expect(useTimeStore.getState()).toMatchObject({ ticks: 1100, days: 110 });
  act(() => clock.setPaused(true));
  act(() => vi.advanceTimersByTime(3000));
  expect(useTimeStore.getState().ticks).toBe(1100);
  act(() => clock.setPaused(false));
  act(() => vi.advanceTimersByTime(100));
  expect(useTimeStore.getState().ticks).toBe(1200);
  act(() => clock.setTimeMultiplier(1));
  act(() => vi.advanceTimersByTime(1000));
  expect(useTimeStore.getState().ticks).toBe(1210);
  unmount();
  vi.advanceTimersByTime(1000);
  expect(useTimeStore.getState().ticks).toBe(1210);
});

it('counts elapsed time across delayed callbacks and bounds long stalls', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(0);
  renderHook(useGameTime);
  for (const [ms, ticks] of [[45.75, 45], [83.25, 83], [5083.25, 333], [5103.25, 353]]) {
    now.mockReturnValue(ms);
    act(() => vi.advanceTimersByTime(20));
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
  act(() => vi.advanceTimersByTime(20));
  expect(useTimeStore.getState().ticks).toBe(20);
});
