import { Point, dist, angle, forward } from "../utils/math";
import { slide, road } from "../world/grid";
import { ray } from "../physics";
export function sees(a: Point, b: Point) {
  const d = dist(a, b);
  return (
    d < 0.1 ||
    ray(a.x, 1.3, a.z, (b.x - a.x) / d, 0, (b.z - a.z) / d, d) >= d - 0.01
  );
}
export function seek(
  o: Point & { yaw: number },
  goal: Point,
  speed: number,
  dt: number,
  r = 0.34,
) {
  let t = goal;
  if (!sees(o, goal)) {
    const x = road(o.x),
      z = road(o.z);
    if (Math.abs(o.x - x) > 2 && Math.abs(o.z - z) > 2)
      t = Math.abs(o.x - x) < Math.abs(o.z - z) ? { x, z: o.z } : { x: o.x, z };
    else if (Math.abs(o.x - x) <= 2 && Math.abs(o.z - z) > 2)
      t = {
        x,
        z:
          z +
          Math.sign(goal.z - o.z) * 60 * (Math.abs(goal.z - z) > 30 ? 1 : 0),
      };
    else t = { x: road(goal.x), z };
  }
  o.yaw = angle(o, t);
  const f = forward(o.yaw);
  slide(o, f.x * speed * dt, f.z * speed * dt, r, true);
}
