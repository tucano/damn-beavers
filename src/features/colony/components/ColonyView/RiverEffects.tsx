import { useEffect, useRef, type RefObject } from 'react';
import { useTimeStore } from '@/store/useTimeStore';
import type { Season } from '@/utils/gameTimeHelper';
import { createFoamPainter, type FoamPainter } from './riverFoam';
import { createRiverPainter, riverHeight, riverWidth } from './riverAnimation';

const frameInterval = 1000 / 30;

export function RiverEffects({ season, backdrop }: { season: Season; backdrop: RefObject<HTMLImageElement | null> }) {
  const isPaused = useTimeStore(state => state.isPaused);
  const canvas = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(0);
  const cachedFoam = useRef<{ season: Season; painter: FoamPainter }>(null);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;

    const paint = createRiverPainter(context, season);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastPaint = 0;
    let active = true;
    let foam = cachedFoam.current?.season === season ? cachedFoam.current.painter : undefined;

    const image = backdrop.current;
    if (!foam && image) {
      void image.decode().then(() => {
        if (!active) return;
        foam = createFoamPainter(image, riverWidth, riverHeight);
        cachedFoam.current = { season, painter: foam };
        paint(seconds.current, foam);
      }, () => {
        // The procedural water layers can still render if the background fails to load.
      });
    }

    function animate(now: number) {
      const elapsed = now - lastPaint;
      if (elapsed >= frameInterval - 1) {
        seconds.current += Math.min(elapsed, 100) / 1000;
        lastPaint = now;
        paint(seconds.current, foam);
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

    paint(seconds.current, foam);
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', syncMotion);
    };
  }, [backdrop, season, isPaused]);

  return (
    <canvas ref={canvas} width={riverWidth} height={riverHeight} aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full" />
  );
}
