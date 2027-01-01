import { useEffect, useRef } from 'react';
import { useTimeStore } from '@/store/useTimeStore';
import type { Season } from '@/utils/gameTimeHelper';
import { createRiverPainter, riverHeight, riverWidth } from './riverAnimation';

const frameInterval = 1000 / 30;

export function RiverEffects({ season }: { season: Season }) {
  const isPaused = useTimeStore(state => state.isPaused);
  const canvas = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(0);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;

    const paint = createRiverPainter(context, season);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastPaint = 0;

    function animate(now: number) {
      const elapsed = now - lastPaint;
      if (elapsed >= frameInterval - 1) {
        seconds.current += Math.min(elapsed, 100) / 1000;
        lastPaint = now;
        paint(seconds.current);
      }
      frame = requestAnimationFrame(animate);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);
      if (!isPaused && !motion.matches) {
        lastPaint = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    paint(seconds.current);
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', syncMotion);
    };
  }, [season, isPaused]);

  return (
    <canvas ref={canvas} width={riverWidth} height={riverHeight} aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full" />
  );
}
