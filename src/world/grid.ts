import { clamp, Point } from "../utils/math";
export const grid = [-180, -120, -60, 0, 60, 120, 180];
export const sea = (x: number, z: number) =>
  !(
    (Math.abs(z) <= 196 && x >= -196 && x <= 234) ||
    (Math.abs(z) < 7 && x >= -295 && x < 0) ||
    (x >= -315 && x <= -271 && Math.abs(z) <= 24)
  );
export const district = ({ x, z }: Point) =>
  x > 187
    ? "Sol Beach"
    : x < -195
      ? "Radio Cay"
      : z > 110
        ? "Port Indigo"
        : x > 75
          ? "Coral Strip"
          : z < -70
            ? "Palm Heights"
            : "Mirage Center";
type Rect = { x: number; z: number; w: number; d: number };
export const blocks: Rect[] = [];
const cells = new Map<number, Rect[]>();
const key = (x: number, z: number) =>
  Math.floor(x / 30) * 100 + Math.floor(z / 30);
export function addRect(r: Rect) {
  blocks.push(r);
  for (let i = -30; i <= 30; i += 30)
    for (let j = -30; j <= 30; j += 30) {
      const k = key(r.x + i, r.z + j);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k)!.push(r);
    }
}
export function free(x: number, z: number, r: number) {
  return (
    Math.abs(x) < 345 &&
    Math.abs(z) < 255 &&
    !cells
      .get(key(x, z))
      ?.some(
        (b) =>
          Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r,
      )
  );
}
export function slide(
  o: Point,
  dx: number,
  dz: number,
  r = 0.36,
  land = false,
) {
  const ok = (x: number, z: number) => free(x, z, r) && (!land || !sea(x, z));
  let hit = false;
  if (ok(o.x + dx, o.z)) o.x += dx;
  else hit = true;
  if (ok(o.x, o.z + dz)) o.z += dz;
  else hit = true;
  return hit;
}
export function road(n: number) {
  return clamp(Math.round(n / 60) * 60, -180, 180);
}
