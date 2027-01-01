export type FoamPainter = (context: CanvasRenderingContext2D, seconds: number, color: string) => void;

type Point = readonly [x: number, y: number];
type Bend = readonly [start: Point, firstControl: Point, secondControl: Point, end: Point];

// Trace the painted wakes around the bends, in downstream order.
// Coordinates are in the same 1080 × 360 space as the river mask.
const foamPatches = [
  { x: 617, y: 152, radiusX: 36, radiusY: 10, wake: [[606, 145], [657, 148], [651, 153], [598, 159]] },
  { x: 520, y: 187, radiusX: 43, radiusY: 15, wake: [[566, 173], [489, 182], [494, 190], [566, 198]] },
  { x: 566, y: 242, radiusX: 58, radiusY: 25, wake: [[556, 226], [636, 242], [598, 254], [492, 269]] },
  { x: 491, y: 297, radiusX: 66, radiusY: 23, wake: [[571, 273], [548, 283], [465, 293], [445, 313]] },
  { x: 422, y: 330, radiusX: 75, radiusY: 24, wake: [[490, 303], [457, 313], [385, 322], [397, 348]] },
] satisfies { x: number; y: number; radiusX: number; radiusY: number; wake: Bend }[];

function alongBend([start, first, second, end]: Bend, progress: number): Point {
  const remaining = 1 - progress;
  const a = remaining ** 3;
  const b = 3 * remaining ** 2 * progress;
  const c = 3 * remaining * progress ** 2;
  const d = progress ** 3;
  return [
    a * start[0] + b * first[0] + c * second[0] + d * end[0],
    a * start[1] + b * first[1] + c * second[1] + d * end[1],
  ];
}

function paintWake(context: CanvasRenderingContext2D, wake: Bend, seconds: number, index: number, color: string) {
  context.save();
  context.strokeStyle = color;
  for (let fleck = 0; fleck < 7; fleck++) {
    const progress = (seconds * (0.32 + fleck % 3 * 0.045) + fleck * 0.371 + index * 0.22) % 1;
    const length = 0.028 + fleck % 3 * 0.011;
    const [x, y] = alongBend(wake, progress);
    const [midX, midY] = alongBend(wake, Math.max(0, progress - length / 2));
    const [tailX, tailY] = alongBend(wake, Math.max(0, progress - length));
    const offset = (fleck - 3) * (0.55 + index * 0.21);
    context.globalAlpha = Math.sin(progress * Math.PI) * (0.22 + fleck % 3 * 0.11);
    context.lineWidth = 0.7 + index * 0.15;
    context.beginPath();
    context.moveTo(tailX, tailY + offset);
    context.quadraticCurveTo(midX, midY + offset, x, y + offset);
    context.stroke();
  }
  context.restore();
}

export function createFoamPainter(image: HTMLImageElement, sceneWidth: number, sceneHeight: number): FoamPainter {
  const sourceScaleX = image.naturalWidth / sceneWidth;
  const sourceScaleY = image.naturalHeight / sceneHeight;

  const layers = foamPatches.flatMap(({ x, y, radiusX, radiusY, wake }, index) => {
    const tile = document.createElement('canvas');
    const width = tile.width = radiusX * 2;
    const height = tile.height = radiusY * 2;
    const layer = tile.getContext('2d');
    if (!layer) return [];

    const left = x - radiusX;
    const top = y - radiusY;
    const feather = layer.createRadialGradient(0, 0, 0.53, 0, 0, 1);
    feather.addColorStop(0, '#fff');
    feather.addColorStop(1, '#fff0');
    const [restX, restY] = alongBend(wake, 0.5);

    const sample = (progress: number) => {
      const [flowX, flowY] = alongBend(wake, 0.39 + progress * 0.22);
      layer.drawImage(image,
        (left + restX - flowX) * sourceScaleX, (top + restY - flowY) * sourceScaleY,
        width * sourceScaleX, height * sourceScaleY, 0, 0, width, height);
    };

    return [(context: CanvasRenderingContext2D, seconds: number) => {
      // Two drifting crops dissolve into one another before either wraps.
      const progress = (seconds * 0.8 + index * 0.31) % 1;
      const mix = Math.cos(progress * Math.PI) ** 2;
      layer.globalCompositeOperation = 'copy';
      sample(progress);
      layer.globalCompositeOperation = 'source-over';
      layer.globalAlpha = mix;
      sample((progress + 0.5) % 1);
      layer.globalAlpha = 1;

      layer.globalCompositeOperation = 'destination-in';
      layer.save();
      layer.translate(radiusX, radiusY);
      layer.scale(radiusX, radiusY);
      layer.fillStyle = feather;
      layer.fillRect(-1, -1, 2, 2);
      layer.restore();

      context.drawImage(tile, left, top);
    }];
  });

  return (context, seconds, color) => {
    for (const layer of layers) layer(context, seconds);
    foamPatches.forEach(({ wake }, index) => paintWake(context, wake, seconds, index, color));
  };
}
