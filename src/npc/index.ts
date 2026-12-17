import { rng, dist, angle, forward } from "../utils/math";
import { p } from "../player";
import { slide } from "../world/grid";
const rand = rng(121);
export const crowd = Array.from({ length: 90 }, (_, i) => {
  const x = i === 0 ? 7 : Math.floor(rand() * 6) * 60 - 173,
    z = i === 0 ? 10 : Math.floor(rand() * 6) * 60 - 173;
  return {
    x,
    z,
    yaw: 0,
    panic: 0,
    down: 0,
    pace: 1.6,
    shirt: [0xeabe48, 0x34b8ab, 0xd04764, 0x6543b3][i % 4],
    route: [
      { x, z: z + 46 },
      { x: x + 46, z: z + 46 },
      { x: x + 46, z },
      { x: x + 60, z },
      { x, z },
    ],
    index: 0,
  };
});
export function pedestrians(dt: number, count: number) {
  for (let i = 0; i < count; i++) {
    const n = crowd[i];
    if ((n.down -= dt) > 0 || dist(n, p) > 85) continue;
    const g = n.route[n.index];
    if (dist(n, g) < 0.6) n.index = (n.index + 1) % n.route.length;
    const flee = (n.panic -= dt) > 0 || dist(n, p) < 1.2;
    n.pace = flee ? 5 : 1.55;
    n.yaw = flee ? angle(p, n) : angle(n, g);
    const f = forward(n.yaw);
    if (slide(n, f.x * n.pace * dt, f.z * n.pace * dt, 0.3, true))
      n.index = (n.index + 1) % n.route.length;
  }
}
