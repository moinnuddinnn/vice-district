import * as T from "three";
import { tile as b } from "../rendering/batch";
import { scene, box } from "../rendering/view";
import { solid, world } from "../physics";
import { grid, addRect } from "./grid";
import { rng } from "../utils/math";
const random = rng(99),
  asphalt = 0x44465a,
  cream = 0xffedca,
  ink = 0x233852;
const lamps = new T.InstancedMesh(
  new T.BoxGeometry(0.5, 0.28, 0.5),
  new T.MeshBasicMaterial(),
  98,
);
export function signals(t: number) {
  const phase = Math.floor(t / 7) % 2;
  if (lamps.userData.phase === phase) return;
  lamps.userData.phase = phase;
  for (let i = 0; i < 98; i++)
    lamps.setColorAt(i, new T.Color(i % 2 === phase ? 0xff302e : 0x17ffa7));
  lamps.instanceColor!.needsUpdate = true;
}
function palm(x: number, z: number) {
  const h = 4 + random() * 4;
  b(0x915a41, x, h / 2, z, 0.34, h, 0.34, false, 0, 0.055);
  for (let i = 0; i < 8; i++)
    b(
      i % 2 ? 0x298557 : 0x74bd53,
      x + Math.cos(i * 0.785) * 1.45,
      h,
      z - Math.sin(i * 0.785) * 1.45,
      3.65,
      0.18,
      0.85,
      false,
      i * 0.785,
      random() * 0.7 - 0.4,
    );
  b(0xbd9784, x, 0.055, z, 1.7, 0.02, 1.7, true, 0.7);
}
function building(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color: number,
) {
  solid(x, z, w, d, h);
  addRect({ x, z, w, d });
  b(color, x, h / 2, z, w, h, d);
  b(cream, x, h, z, w + 0.6, 0.5, d + 0.6);
  b(0x8489a0, x + 0.8, h + 0.6, z, 4, 1.4, 3, true);
  for (let y = 2.6; y < h - 1; y += 3.6) {
    for (const s of [-1, 1]) {
      const glass =
        random() < 0.19 ? 0xffc07e : random() < 0.5 ? 0x365378 : 0x346d82;
      b(glass, x, y, z + (s * d) / 2, w * 0.87, 1.77, 0.12, true);
      b(glass, x + (s * w) / 2, y, z, 0.12, 1.77, d * 0.87, true);
    }
  }
  for (let i = -1; i <= 1; i++)
    for (const s of [-1, 1]) {
      b(
        color,
        x + i * w * 0.26,
        h / 2,
        z + s * (d / 2 + 0.06),
        0.37,
        h,
        0.22,
        true,
      );
      b(
        color,
        x + s * (w / 2 + 0.06),
        h / 2,
        z + i * d * 0.26,
        0.22,
        h,
        0.37,
        true,
      );
    }
}
export function city() {
  let li = 0;
  scene.add(lamps);
  signals(0);
  box(scene, 0xdacfc4, 0, -0.3, 0, 392, 0.6, 392).receiveShadow = true;
  box(scene, 0xffda9f, 215, -0.32, 0, 38, 0.64, 392);
  box(scene, 0xffcf88, -293, -0.34, 0, 44, 0.68, 48);
  box(scene, asphalt, -233, -0.25, 0, 106, 0.54, 14);
  for (let x = -278; x < -192; x += 9)
    for (const s of [-6.8, 6.8]) b(cream, x, 0.4, s, 9, 0.8, 0.32);
  for (const x of grid) {
    for (const s of [0, 1]) {
      const width = x === -120 ? 15 : 11;
      box(
        scene,
        asphalt,
        s ? 0 : x,
        0.011,
        s ? x : 0,
        s ? 392 : width,
        0.02,
        s ? width : 392,
      ).receiveShadow = true;
      for (let j = -188; j < 195; j += 6) {
        const road = (c: number, o: number, w: number, d: number) =>
          b(
            c,
            s ? j : x + o,
            0.033,
            s ? x + o : j,
            s ? d : w,
            0.017,
            s ? w : d,
            true,
          );
        road(0xffc261, 0, 0.14, 3);
        if (Math.abs(j % 60) > 6 && Math.abs(j % 60) < 54)
          for (const sign of [-1, 1])
            road(cream, sign * (width / 2 - 0.3), 0.14, 6);
      }
    }
    for (const z of grid) {
      for (let j = -4; j <= 4; j++)
        b(cream, x + j, 0.035, z + 5, 0.47, 0.02, 1.7, true);
      b(ink, x - 6, 2, z - 6, 0.12, 4, 0.12, true);
      b(ink, x - 6, 4, z - 6, 0.47, 1.4, 0.47, true);
      lamps.setMatrixAt(
        li++,
        new T.Matrix4().makeTranslation(x - 6, 4.4, z - 6),
      );
      lamps.setMatrixAt(
        li++,
        new T.Matrix4().makeTranslation(x + 6, 4.4, z + 6),
      );
      b(ink, x + 6, 2.2, z + 6, 0.16, 4.4, 0.16, true);
      if (x === 180 || z === 180) continue;
      const colors = [
        0xf9b88f, 0xff94a7, 0x93c8cb, 0x7194b6, 0xf6e3ca, 0xad9ec8,
      ];
      const h =
        z >= 120
          ? 8
          : z < -60
            ? 5
            : Math.max(9, 53 - Math.hypot(x + 30, z + 30) * 0.24) *
              (0.55 + random() * 0.75);
      b(0xcfbcb6, x + 30, 0.016, z + 30, 43, 0.03, 43);
      if ((x === 0 && z === 0) || random() < 0.14) {
        for (let j = 0; j < 9; j++)
          b(cream, x + 12 + j * 4, 0.05, z + 30, 0.12, 0.02, 8, true);
        building(x + 30, z + 43, 32, 12, 6, 0xfc9886);
      } else {
        for (const i of [19, 41])
          building(
            x + i,
            z + 30,
            17,
            32,
            Math.max(5, h * (0.65 + random() * 0.55)),
            colors[Math.floor(random() * 6)],
          );
      }
      for (const j of [13, 47]) palm(x + 9, z + j);
      b(ink, x + 7, 3, z + 31, 0.16, 6, 0.16, true);
      b(ink, x + 6, 6, z + 31, 2.2, 0.16, 0.17, true);
      b(0xffeaac, x + 5.2, 5.85, z + 31, 1, 0.24, 0.46, true, 0, 0, true);
    }
  }
  for (let z = -185; z < 196; z += 12) {
    palm(193 + random() * 8, z);
    b(0xff6578, 217, 2, z, 3.6, 0.22, 3.6, false, 0.7);
    b(cream, 217, 1, z, 0.1, 2, 0.1);
  }
  palm(-301, 11);
  palm(-284, -13);
  for (let i = 0; i < 5; i++) {
    const x = -173 + 60 * i;
    for (const z of [191, 195]) b(0xde674b, x, 1.4, z, 11, 2.8, 3.8);
    b(0xffba32, x, 8, 190, 0.8, 16, 0.8);
    b(0xffba32, x, 16, 197, 1, 1, 24);
    b(ink, x, 12, 207, 0.1, 8, 0.1);
  }
  world.step();
}
