import { Application, Assets, Sprite, type Texture } from 'pixi.js';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useTimeStore } from '@/store/useTimeStore';
import beaverImage from './beaver.webp?no-inline';

// Match the panorama's 3:1 aspect ratio so the sprites stay on the banks.
const width = 1080;
const height = 360;
const rowsPerBank = 3;

export async function mountBeaverScene(element: HTMLDivElement, signal: AbortSignal) {
  const texture = await Assets.load<Texture>(beaverImage);
  if (signal.aborted) return;

  const app = new Application();
  await app.init({ width, height, backgroundAlpha: 0, autoStart: false, preference: ['canvas'] });
  if (signal.aborted) {
    app.destroy(true, { children: true });
    return;
  }

  app.canvas.className = 'block size-full';
  element.append(app.canvas);

  const sprites: Sprite[] = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let seconds = 0;

  function positionSprites() {
    const columns = Math.max(3, Math.ceil(sprites.length / (2 * rowsPerBank)));
    const spacing = width * 0.19 / columns;

    sprites.forEach((sprite, index) => {
      const bankSlot = Math.floor(index / 2);
      const row = bankSlot % rowsPerBank;
      const column = Math.floor(bankSlot / rowsPerBank);
      const offset = Math.ceil(column / 2) * (column % 2 === 0 ? 1 : -1);
      const bankCenter = index % 2 === 0 ? 0.235 : 0.835;
      const phase = seconds * 1.7 + index * 2.4;
      const stride = seconds * 13 + index * 1.8;
      const direction = Math.cos(phase) >= 0 ? 1 : -1;

      const scale = spacing * (0.66 + row * 0.08) / texture.width;
      sprite.scale.set(scale * direction, scale);
      sprite.position.set(
        width * bankCenter + spacing * (offset + Math.sin(phase) * 0.18),
        height * (0.57 + row * 0.083) - Math.abs(Math.sin(stride)) * sprite.height * 0.09,
      );
      sprite.rotation = Math.sin(stride) * 0.04;
      sprite.zIndex = row;
    });
  }

  function syncPopulation(count: number) {
    for (const sprite of sprites.splice(count)) sprite.destroy();
    while (sprites.length < count) {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5, 1);
      sprites.push(sprite);
      app.stage.addChild(sprite);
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
