export type Point = { x: number; z: number };
export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(b, x));
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const forward = (yaw: number) => ({
  x: Math.sin(yaw),
  z: -Math.cos(yaw),
});
export function angle(a: Point, b: Point) {
  return Math.atan2(b.x - a.x, a.z - b.z);
}
export function turn(a: number, b: number) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}
export function rng(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
