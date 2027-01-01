import { useEffect } from 'react';
import { useTimeStore } from '@/store/useTimeStore';
import { GAME_TICK_TIME } from '@/config/game';
import { BATCH_INTERVAL_MS, MAX_TICKS_PER_BATCH } from '@/config/runtime';

export const useGameTime = () => {
  const tick = useTimeStore((state) => state.tick);
  const advanceTicks = useTimeStore((state) => state.advanceTicks);
  const isPaused = useTimeStore((state) => state.isPaused);
  const timeMultiplier = useTimeStore((state) => state.timeMultiplier);

  useEffect(() => {
    if (isPaused) return;
    const tickMs = GAME_TICK_TIME / timeMultiplier;
    if (timeMultiplier <= 1) {
      const interval = setInterval(tick, tickMs);
      return () => clearInterval(interval);
    }

    // Accelerated play counts elapsed foreground time, independent of timer clamping.
    let last = performance.now();
    const resetBaseline = () => { last = performance.now(); };
    const interval = setInterval(() => {
      if (document.hidden) return;
      const now = performance.now();
      const elapsed = now - last;
      const due = Math.floor(elapsed / tickMs);
      if (due < 1) return;
      // Carry fractional ticks, but discard excess time after a long stall.
      last = now - (elapsed % tickMs);
      advanceTicks(Math.min(due, MAX_TICKS_PER_BATCH));
    }, BATCH_INTERVAL_MS);

    document.addEventListener('visibilitychange', resetBaseline);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', resetBaseline);
    };
  }, [tick, advanceTicks, isPaused, timeMultiplier]);
};
