import type { Season } from '@/utils/gameTimeHelper';

export const riverWidth = 1080;
export const riverHeight = 360;

const waterBySeason = {
  Winter: { speed: 0.65, caustic: '#8ecbda', current: '#b5e7ee', light: '#e6f7ff', clarity: 0.5 },
  Spring: { speed: 1.25, caustic: '#95eedb', current: '#bcf4f3', light: '#edffef', clarity: 0.8 },
  Summer: { speed: 0.9, caustic: '#bcf7ce', current: '#c2f5ee', light: '#fffbd7', clarity: 1 },
  Autumn: { speed: 0.8, caustic: '#9dddc6', current: '#a8e7de', light: '#ffdc9c', clarity: 0.75 },
} satisfies Record<Season, { speed: number; caustic: string; current: string; light: string; clarity: number }>;

// Cross-sections of the shared 3:1 panorama, sampled from upstream to downstream.
const channel = [
  [136, 550, 618], [151, 600, 685], [163, 472, 654], [177, 426, 564],
  [190, 420, 547], [206, 505, 642], [222, 551, 730], [242, 556, 770],
  [261, 488, 780], [281, 383, 757], [302, 308, 707], [325, 235, 680],
  [344, 230, 709], [360, 248, 766],
] as const;

function riverX(y: number, across: number) {
  const section = channel.findIndex(([depth]) => depth >= y);
  const [nearY, nearLeft, nearRight] = channel[section];
  const [farY, farLeft, farRight] = channel[section - 1];
  const distance = (y - farY) / (nearY - farY);
  const left = farLeft + distance * (nearLeft - farLeft);
  const right = farRight + distance * (nearRight - farRight);
  return left + across * (right - left);
}

function waterMask() {
  const mask = new Path2D(`M 550 136 C 606 135 659 139 684 146
    C 717 158 629 167 580 173 C 542 181 532 190 575 199
    C 632 210 737 216 766 234 C 793 252 782 276 744 290
    C 716 299 688 311 678 325 C 675 340 725 347 766 360
    L 248 360 C 233 347 211 336 234 324 C 283 304 325 297 377 283
    C 462 263 556 250 555 235 C 544 219 529 212 492 206
    C 451 199 406 198 408 186 C 409 171 459 162 521 156
    C 566 152 624 153 614 148 C 600 142 563 141 550 136 Z`);

  // Large rocks in the shallows occlude the light and current.
  for (const [x, y, rx, ry] of [[670, 305, 23, 8], [621, 325, 23, 8], [550, 343, 23, 9], [252, 311, 24, 8]]) {
    mask.moveTo(x + rx, y);
    mask.ellipse(x, y, rx, ry, -0.07, 0, Math.PI * 2);
  }
  return mask;
}

function paintCaustics(context: CanvasRenderingContext2D, time: number, clarity: number) {
  for (let index = 0; index < 38; index++) {
    const phase = time * 1.25 + index * 2.4;
    const y = 182 + (index * 47 % 169) + Math.sin(phase) * 2;
    const x = riverX(y, 0.1 + (index * 37 % 79) / 100) + Math.cos(phase) * 6;
    const spread = 5 + (y - 182) * 0.085;
    context.globalAlpha = (0.075 + Math.sin(phase) * 0.045) * clarity;
    context.lineWidth = 0.65 + spread * 0.025;
    context.beginPath();
    context.moveTo(x - spread, y + 2);
    context.quadraticCurveTo(x - spread * 0.48, y - 5, x, y - 1);
    context.quadraticCurveTo(x + spread * 0.55, y + 3 + Math.sin(phase) * 2, x + spread, y - 3);
    context.moveTo(x, y - 1);
    context.quadraticCurveTo(x + spread * 0.22, y + 3, x - spread * 0.32, y + 6);
    context.stroke();
  }
}

function paintCurrent(context: CanvasRenderingContext2D, time: number) {
  for (let index = 0; index < 34; index++) {
    const progress = (time * (0.071 + (index % 5) * 0.007) + index * 0.618) % 1;
    const y = 142 + progress ** 1.45 * 214;
    const lane = 0.12 + (index * 31 % 77) / 100;
    const tailY = Math.max(140, y - 2 - progress * (4 + index % 8));
    const headX = riverX(y, lane);
    const tailX = riverX(tailY, lane);
    const bend = 5 + progress * 9;
    context.globalAlpha = (0.12 + (index % 4) * 0.035) * Math.sin(progress * Math.PI);
    context.lineWidth = 0.55 + progress * 0.8;
    context.beginPath();
    context.moveTo(tailX + bend, tailY);
    context.quadraticCurveTo((tailX + headX) / 2 - bend, y - 1, headX - bend * 0.55, y);
    context.stroke();
  }
}

function paintReflections(context: CanvasRenderingContext2D, time: number, clarity: number) {
  for (let index = 0; index < 32; index++) {
    const phase = time * (0.9 + (index % 7) * 0.24) + index * 2.4;
    const shine = ((1 + Math.cos(phase)) / 2) ** 5;
    const y = 153 + (index * 59 % 197) + Math.sin(phase) * 2;
    const x = riverX(y, 0.18 + (index * 29 % 53) / 100) + Math.sin(phase) * 4;
    const spread = 1.5 + (y - 150) * 0.031;
    context.globalAlpha = shine * (0.18 + clarity * 0.31);
    context.beginPath();
    context.ellipse(x, y, spread * (0.45 + shine), 0.4 + spread * 0.12, -0.14, 0, Math.PI * 2);
    context.fill();
  }
}

export function createRiverPainter(context: CanvasRenderingContext2D, season: Season) {
  const mask = waterMask();
  const water = waterBySeason[season];

  return (seconds: number) => {
    context.clearRect(0, 0, riverWidth, riverHeight);
    context.save();
    context.clip(mask, 'evenodd');
    context.lineCap = 'round';

    context.strokeStyle = water.caustic;
    paintCaustics(context, seconds, water.clarity);
    context.strokeStyle = water.current;
    paintCurrent(context, seconds * water.speed);
    context.fillStyle = water.light;
    paintReflections(context, seconds, water.clarity);

    context.restore();
  };
}
