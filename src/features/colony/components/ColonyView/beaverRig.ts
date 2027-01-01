import { Container, Graphics, GraphicsContext } from 'pixi.js';

export const beaverWidth = 160;

const ink = 0x11251a;
const fur = 0xb9612a;
const lightFur = 0xd98036;
const ochre = 0xf3b65e;
const darkFur = 0x754126;
const paw = 0x865032;
const ivory = 0xffe6b5;
const outline = { color: ink, width: 4, cap: 'round', join: 'round' } as const;
const detail = { ...outline, width: 2.5 };

function joint(parent: Container, drawing: GraphicsContext, x: number, y: number) {
  const part = new Graphics(drawing);
  part.position.set(x, y);
  parent.addChild(part);
  return part;
}

// The drawings are local to their joints. Every resident shares the same geometry.
const tailDrawing = new GraphicsContext()
  .moveTo(3, -5)
  .bezierCurveTo(-10, -13, -22, -41, -41, -42)
  .bezierCurveTo(-59, -43, -63, -27, -58, -13)
  .bezierCurveTo(-50, 8, -23, 18, 1, 12)
  .closePath().fill(darkFur).stroke(outline)
  .moveTo(-56, -34).quadraticCurveTo(-37, -32, -14, 14)
  .moveTo(-60, -21).quadraticCurveTo(-46, -21, -28, 12)
  .moveTo(-47, -41).quadraticCurveTo(-33, -39, -7, 5)
  .moveTo(-36, -40).quadraticCurveTo(-49, -30, -55, -8)
  .moveTo(-28, -33).quadraticCurveTo(-42, -21, -47, 1)
  .moveTo(-20, -23).quadraticCurveTo(-32, -12, -36, 8)
  .moveTo(-12, -12).quadraticCurveTo(-22, -4, -26, 12)
  .stroke({ ...detail, color: 0x4c3021 });

function drawFoot(color: number) {
  return new GraphicsContext()
    .moveTo(-10, -9).quadraticCurveTo(-5, -16, 5, -10)
    .quadraticCurveTo(10, -3, 17, -2).quadraticCurveTo(23, 0, 23, 7)
    .quadraticCurveTo(16, 11, -12, 8).quadraticCurveTo(-16, 1, -10, -9)
    .closePath().fill(color).stroke(outline)
    .moveTo(9, 3).quadraticCurveTo(13, 4, 14, 8)
    .moveTo(16, 1).quadraticCurveTo(19, 3, 20, 7).stroke(detail);
}

function drawArm(color: number) {
  return new GraphicsContext()
    .moveTo(-9, -5).quadraticCurveTo(4, -14, 11, 0)
    .quadraticCurveTo(16, 13, 11, 24).quadraticCurveTo(8, 31, 0, 28)
    .quadraticCurveTo(-10, 29, -11, 20).quadraticCurveTo(-14, 8, -9, -5)
    .closePath().fill(color).stroke(outline)
    .moveTo(-10, 16).quadraticCurveTo(-1, 10, 12, 16)
    .quadraticCurveTo(12, 31, 2, 28).quadraticCurveTo(-10, 30, -11, 20)
    .closePath().fill(paw)
    .moveTo(-10, 16).quadraticCurveTo(-1, 10, 12, 16)
    .moveTo(-2, 23).quadraticCurveTo(0, 24, 0, 28)
    .moveTo(5, 22).quadraticCurveTo(7, 24, 7, 27).stroke(detail);
}

const farFootDrawing = drawFoot(darkFur);
const nearFootDrawing = drawFoot(paw);
const farArmDrawing = drawArm(darkFur);
const nearArmDrawing = drawArm(lightFur);

const torsoDrawing = new GraphicsContext()
  .moveTo(-34, -42).bezierCurveTo(-26, -60, 12, -62, 27, -43)
  .bezierCurveTo(41, -29, 42, -4, 26, 6)
  .bezierCurveTo(12, 16, -24, 16, -37, 2)
  .bezierCurveTo(-47, -9, -46, -30, -34, -42)
  .closePath().fill(fur)
  .moveTo(6, -38).bezierCurveTo(23, -42, 34, -26, 33, -10)
  .bezierCurveTo(30, 7, 12, 12, -6, 9)
  .bezierCurveTo(-15, -3, -14, -25, 6, -38)
  .closePath().fill(ochre)
  .moveTo(-34, -42).bezierCurveTo(-26, -60, 12, -62, 27, -43)
  .bezierCurveTo(41, -29, 42, -4, 26, 6)
  .bezierCurveTo(12, 16, -24, 16, -37, 2)
  .bezierCurveTo(-47, -9, -46, -30, -34, -42)
  .closePath().stroke(outline);

const headDrawing = new GraphicsContext()
  .circle(32, -47, 12).fill(fur).stroke(outline)
  .moveTo(-18, -49)
  .quadraticCurveTo(-31, -57, -15, -58)
  .quadraticCurveTo(-18, -63, -25, -66)
  .quadraticCurveTo(-10, -68, 0, -61)
  .quadraticCurveTo(-1, -66, -6, -70)
  .quadraticCurveTo(9, -68, 17, -58)
  .bezierCurveTo(34, -57, 47, -44, 49, -28)
  .quadraticCurveTo(62, -24, 67, -13)
  .lineTo(60, -13).quadraticCurveTo(70, 0, 53, 12)
  .bezierCurveTo(28, 29, -8, 21, -26, 8)
  .quadraticCurveTo(-40, 4, -50, 2).lineTo(-44, -7)
  .lineTo(-54, -5).quadraticCurveTo(-49, -20, -37, -32)
  .bezierCurveTo(-60, -44, -45, -68, -28, -58)
  .quadraticCurveTo(-20, -54, -18, -49)
  .closePath().fill(fur).stroke(outline)
  .moveTo(-38, -40).bezierCurveTo(-49, -46, -40, -57, -31, -52)
  .quadraticCurveTo(-27, -50, -26, -47).quadraticCurveTo(-32, -45, -38, -40)
  .closePath().fill(darkFur)
  .moveTo(-25, -14).quadraticCurveTo(-14, -30, 12, -23)
  .quadraticCurveTo(28, -24, 38, -29).quadraticCurveTo(57, -28, 66, -14)
  .lineTo(59, -14).quadraticCurveTo(68, 0, 51, 11)
  .bezierCurveTo(28, 27, -1, 19, -18, 7)
  .quadraticCurveTo(-28, 2, -22, -7).lineTo(-32, -3)
  .quadraticCurveTo(-29, -10, -25, -14).closePath().fill(ochre)
  .moveTo(24, 2).quadraticCurveTo(39, 3, 51, -2)
  .lineTo(46, 14).quadraticCurveTo(44, 19, 31, 18)
  .quadraticCurveTo(26, 18, 26, 13).closePath().fill(ivory).stroke(detail)
  .moveTo(38, 4).lineTo(36, 17)
  .moveTo(11, -5).quadraticCurveTo(24, 11, 40, -1)
  .quadraticCurveTo(52, 5, 55, -8)
  .moveTo(-22, -14).quadraticCurveTo(-12, -18, -3, -15)
  .moveTo(-20, -7).quadraticCurveTo(-12, -12, -3, -11).stroke(detail)
  .moveTo(29, -16).bezierCurveTo(27, -24, 52, -26, 53, -17)
  .quadraticCurveTo(51, -11, 42, -7).quadraticCurveTo(34, -9, 29, -16)
  .closePath().fill(ink)
  .moveTo(33, -18).quadraticCurveTo(41, -22, 49, -19)
  .stroke({ ...detail, color: 0x4f5240 });

const openEyes = new GraphicsContext()
  .ellipse(6, -32, 11, 11).fill(ivory).stroke(detail)
  .ellipse(43, -34, 5, 8).fill(ivory).stroke(detail)
  .ellipse(10, -31, 5, 7).fill(ink)
  .ellipse(45, -34, 3, 5).fill(ink)
  .circle(12, -34, 1.5).fill(ivory);

const closedEyes = new GraphicsContext()
  .moveTo(-4, -30).quadraticCurveTo(6, -23, 16, -29)
  .moveTo(39, -33).quadraticCurveTo(43, -30, 47, -34).stroke(detail);

const brows = new GraphicsContext()
  .moveTo(-8, -40).quadraticCurveTo(-5, -47, 1, -44)
  .quadraticCurveTo(16, -36, 19, -41).quadraticCurveTo(22, -33, 14, -34)
  .quadraticCurveTo(6, -35, -8, -40).closePath().fill(ink)
  .moveTo(36, -37).quadraticCurveTo(43, -47, 48, -42)
  .quadraticCurveTo(44, -41, 41, -36).quadraticCurveTo(38, -34, 36, -37)
  .closePath().fill(ink);

export function createBeaverRig() {
  const root = new Container();
  const tail = joint(root, tailDrawing, -22, -26);
  const farFoot = joint(root, farFootDrawing, 15, -9);
  const upperBody = root.addChild(new Container());
  const farArm = joint(upperBody, farArmDrawing, 27, -46);
  joint(upperBody, torsoDrawing, 0, -21);
  const nearFoot = joint(root, nearFootDrawing, -15, -9);
  const shoulders = root.addChild(new Container());
  const nearArm = joint(shoulders, nearArmDrawing, -19, -45);
  const neck = shoulders.addChild(new Container());
  neck.position.set(6, -66);
  joint(neck, headDrawing, 0, 0);
  const eyes = joint(neck, openEyes, 0, 0);
  const blink = joint(neck, closedEyes, 0, 0);
  joint(neck, brows, 0, 0);

  function idle(seconds: number) {
    const breath = Math.sin(seconds * 3);
    const blinking = seconds % 3.2 > 3.07;
    upperBody.y = shoulders.y = -breath * 1.5;
    neck.rotation = breath * 0.035;
    tail.rotation = Math.sin(seconds * 2.3) * 0.09;
    nearArm.rotation = 0.18 + breath * 0.04;
    farArm.rotation = -nearArm.rotation;
    nearFoot.position.set(-15, -9);
    farFoot.position.set(15, -9);
    nearFoot.rotation = farFoot.rotation = 0;
    eyes.visible = !blinking;
    blink.visible = blinking;
  }

  function walk(cycles: number, strength: number) {
    const phase = cycles * 2 * Math.PI;
    const stride = Math.cos(phase) * strength;
    const lift = Math.sin(phase) * strength;
    upperBody.y = shoulders.y = -Math.abs(lift) * 3;
    neck.rotation = -0.035 + stride * 0.045;
    tail.rotation = -0.07 + lift * 0.12;
    nearArm.rotation = 0.12 + stride * 0.5;
    farArm.rotation = -nearArm.rotation;
    nearFoot.position.set(-15 + stride * 15, -9 - Math.max(0, -lift) * 11);
    farFoot.position.set(15 - stride * 15, -9 - Math.max(0, lift) * 11);
    nearFoot.rotation = Math.min(0, lift) * 0.2;
    farFoot.rotation = -Math.max(0, lift) * 0.2;
    eyes.visible = true;
    blink.visible = false;
  }

  return { root, idle, walk };
}
