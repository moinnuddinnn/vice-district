import * as T from "three";
import { cube, mat, scene } from "./view";
import { Car } from "../vehicles";
import { Point } from "../utils/math";
const pool = new T.InstancedMesh(cube, mat, 4096),
  obj = new T.Object3D(),
  local = new T.Object3D(),
  col = new T.Color();
pool.frustumCulled = false;
pool.castShadow = true;
scene.add(pool);
const black = 0x191627,
  white = 0xfff7d8;
export function begin() {
  pool.count = 0;
}
export function finish() {
  pool.instanceMatrix.needsUpdate = true;
  if (pool.instanceColor) pool.instanceColor.needsUpdate = true;
}
function root(o: Point, y: number, yaw: number, h = 1) {
  obj.position.set(o.x, y, o.z);
  obj.rotation.y = -yaw;
  obj.scale.y = h;
  obj.updateMatrix();
}
function part(
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rx = 0,
) {
  local.position.set(x, y, z);
  local.rotation.x = rx;
  local.scale.set(w, h, d);
  local.updateMatrix();
  pool.setMatrixAt(pool.count, local.matrix.premultiply(obj.matrix));
  pool.setColorAt(pool.count++, col.set(color));
}
export function person(
  o: Point & { yaw: number },
  time: number,
  shirt: number,
  pace: number,
  y = 0,
  low = false,
  attack = false,
) {
  root(o, y, o.yaw, low ? 0.65 : 1);
  const swing = Math.sin(time * 10) * Math.min(0.54, pace * 0.16);
  for (const s of [-1, 1]) {
    part(0x232342, s * 0.13, 0.42, 0, 0.21, 0.76, 0.23, s * swing);
    part(white, s * 0.13, 0.1, -0.06 - s * swing * 0.35, 0.22, 0.16, 0.34);
    part(
      0xb87255,
      s * 0.34,
      1.08,
      attack ? -0.29 : 0,
      0.16,
      0.64,
      0.18,
      attack ? 1.48 : -s * swing,
    );
    part(shirt, s * 0.34, 1.29, 0, 0.19, 0.27, 0.25);
  }
  part(shirt, 0, 1.08, 0, 0.54, 0.68, 0.32);
  part(0xcc835c, 0, 1.64, 0, 0.37, 0.4, 0.35);
  part(black, 0, 1.83, 0.016, 0.41, 0.18, 0.4);
  part(black, 0, 1.71, 0.15, 0.4, 0.23, 0.13);
  part(white, 0, 1.19, 0.167, 0.28, 0.048, 0.016);
  if (attack) part(black, 0.31, 1.16, -0.68, 0.13, 0.14, 0.36);
}
export function vehicle(c: Car, time: number, night: boolean) {
  const t = c.type,
    m = t === 4,
    w = m ? 0.58 : 2,
    d = m ? 2.2 : t === 3 ? 5 : 4.1,
    h = [1.24, 1.51, 1.83, 2, 1, 1.5][t];
  root(c, 0, c.yaw);
  const paint =
    c.hp <= 0
      ? black
      : [0xff325e, 0x57bcec, 0xf9ad36, 0x37ae99, 0xdd43ff, 0x192b49][t];
  part(paint, 0, 0.62, 0, w, 0.64, d);
  part(
    0x28334c,
    0,
    0.99,
    m ? -0.6 : t === 3 ? -1 : 0.16,
    w * 0.88,
    h - 0.72,
    d * 0.54,
  );
  part(paint, 0, h, 0.17 - (t === 3 ? 1.2 : 0), w * 0.92, 0.13, d * 0.49);
  if (t === 3) part(white, 0, 1.34, 1.04, 2.12, 2, 2.8);
  if (t === 0) part(black, 0, 1.04, 1.86, 2, 0.1, 0.36);
  if (t === 5)
    for (const s of [-1, 1])
      part(
        Math.sin(time * 14) * s > 0 ? 0xff263a : 0x28caff,
        s * 0.38,
        h + 0.18,
        0,
        0.76,
        0.21,
        0.4,
      );
  for (const s of [-1, 1]) {
    for (const end of [-1, 1])
      part(black, s * w * 0.46, 0.36, d * 0.32 * end, 0.31, 0.68, 0.76);
    part(
      night ? 0xffffbb : white,
      s * w * 0.32,
      0.72,
      -d * 0.5,
      w * 0.24,
      0.19,
      0.07,
    );
    part(0xff1638, s * w * 0.32, 0.72, d * 0.5, w * 0.27, 0.18, 0.07);
    if (night)
      part(0xffdf92, s * w * 0.32, 0.068, -d * 0.5 - 1.5, 0.6, 0.018, 3);
  }
  part(white, 0, 0.55, d * 0.5, 0.46, 0.21, 0.1);
}
