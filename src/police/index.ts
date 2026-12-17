import { car, Car, ride } from "../vehicles";
import { road } from "../world/grid";
import { dist } from "../utils/math";
import { p } from "../player";
import { seek, sees } from "../ai";
export const heat = { stars: 0, hidden: 0 };
export const cops: Car[] = [],
  units: Car[] = [],
  barriers: Car[] = [];
export function clearHeat() {
  cops.length = units.length = barriers.length = heat.stars = heat.hidden = 0;
}
export function crime(n = 1) {
  heat.stars = Math.min(5, heat.stars + n);
  heat.hidden = 0;
}
export function pursuit(dt: number) {
  const s = heat.stars;
  if (!s) return;
  const x = road(p.x),
    z = Math.max(-120, Math.min(120, road(p.z)));
  while (cops.length < s + (s === 5 ? 3 : 0))
    cops.push(
      car(
        x + ((cops.length % 3) - 1) * 2,
        z + (cops.length % 2 ? 1 : -1) * (17 + cops.length * 2),
        5,
      ),
    );
  while (units.length < Math.max(0, s - 2))
    units.push(car(x, z + (units.length % 2 ? -31 : 31), 5));
  if (s >= 4 && !barriers.length)
    for (const k of [-1, 1])
      for (const j of [-2, 2])
        barriers.push(
          car(x + j, z + 35 * k, 5, false, Math.PI / 2),
          car(x + 35 * k, z + j, 5),
        );
  let seen = false;
  for (const c of [...cops, ...units]) {
    if ((c.stun -= dt) > 0) continue;
    const motor = units.includes(c),
      d = dist(c, p);
    if (d < 54 && sees(c, p)) {
      seen = true;
      if (d < (motor ? 3 : s === 5 ? 18 : 8)) p.hp -= dt * (ride ? 2 : 5);
    }
    if (d > 1.5) seek(c, p, motor ? 22 : 4 + s * 0.6, dt, motor ? 1.2 : 0.35);
  }
  heat.hidden = seen ? 0 : heat.hidden + dt;
  if (heat.hidden >= 10) clearHeat();
}
