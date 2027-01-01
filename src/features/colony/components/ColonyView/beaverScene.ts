import { Application } from 'pixi.js';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useTimeStore } from '@/store/useTimeStore';
import { beaverWidth, createBeaverRig } from './beaverRig';

// Match the panorama's 3:1 aspect ratio so the sprites stay on the banks.
const width = 1080;
const height = 360;
const rowsPerBank = 3;
const idleDuration = 2.1;
const walkDuration = 1.55;
const legDuration = idleDuration + walkDuration;

export async function mountBeaverScene(element: HTMLDivElement, signal: AbortSignal) {
  if (signal.aborted) return;

  const app = new Application();
  await app.init({ width, height, backgroundAlpha: 0, autoStart: false, preference: ['canvas'] });
  if (signal.aborted) {
    app.destroy(true, { children: true });
    return;
  }

  app.canvas.className = 'block size-full';
  element.append(app.canvas);

  const beavers: ReturnType<typeof createBeaverRig>[] = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let seconds = 0;

  function positionSprites() {
    const columns = Math.max(3, Math.ceil(beavers.length / (2 * rowsPerBank)));
    const spacing = width * 0.19 / columns;

    beavers.forEach(({ root, idle, walk }, index) => {
      const bankSlot = Math.floor(index / 2);
      const row = bankSlot % rowsPerBank;
      const column = Math.floor(bankSlot / rowsPerBank);
      const offset = Math.ceil(column / 2) * (column % 2 === 0 ? 1 : -1);
      const bankCenter = index % 2 === 0 ? 0.235 : 0.835;
      const time = seconds + index * 0.83;
      const elapsed = time % legDuration;
      const direction = Math.floor(time / legDuration) % 2 === 0 ? 1 : -1;
      const progress = Math.max(0, (elapsed - idleDuration) / walkDuration);
      const travel = -Math.cos(progress * Math.PI) * 0.23 * direction;
      const scale = spacing * (0.66 + row * 0.08) / beaverWidth;

      root.scale.set(scale * direction, scale);
      root.position.set(
        width * bankCenter + spacing * (offset + travel),
        height * (0.57 + row * 0.083),
      );
      root.zIndex = row;
      if (progress === 0) idle(time);
      else walk(progress * 2, Math.min(1, progress * 12, (1 - progress) * 12));
    });
  }

  function syncPopulation(count: number) {
    for (const { root } of beavers.splice(count)) root.destroy({ children: true });
    while (beavers.length < count) {
      const beaver = createBeaverRig();
      beavers.push(beaver);
      app.stage.addChild(beaver.root);
    }
    positionSprites();
    app.render();
  }

  function syncMotion() {
    if (reducedMotion.matches || useTimeStore.getState().isPaused) app.stop();
    else app.start();
  }

  app.stage.sortableChildren = true;
  app.ticker.maxFPS = 30;
  app.ticker.add(ticker => {
    seconds += ticker.deltaMS / 1000;
    positionSprites();
  });
  const unsubscribeBeavers = useBeaverStore.subscribe((state, previous) => {
    if (state.beavers.length !== previous.beavers.length) syncPopulation(state.beavers.length);
  });
  const unsubscribeTime = useTimeStore.subscribe((state, previous) => {
    if (state.isPaused !== previous.isPaused) syncMotion();
  });
  reducedMotion.addEventListener('change', syncMotion);
  signal.addEventListener('abort', () => {
    unsubscribeBeavers();
    unsubscribeTime();
    reducedMotion.removeEventListener('change', syncMotion);
    app.destroy(true, { children: true });
  }, { once: true });

  syncPopulation(useBeaverStore.getState().beavers.length);
  syncMotion();
}
