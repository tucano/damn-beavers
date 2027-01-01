import { useEffect, useRef } from 'react';
import { useBeaverStore } from '@/store/useBeaverStore';

export function BeaverSprites() {
  const hasBeavers = useBeaverStore(state => state.beavers.length > 0);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;

    const controller = new AbortController();
    const { signal } = controller;
    void import('./beaverScene').then(({ mountBeaverScene }) => {
      if (!signal.aborted) return mountBeaverScene(element, signal);
    }).catch(error => {
      if (!signal.aborted) console.warn('Could not render the beaver sprites.', error);
    });

    return () => controller.abort();
  }, [hasBeavers]);

  return hasBeavers && (
    <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0" />
  );
}
