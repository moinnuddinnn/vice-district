import { p } from "../player";
import { crowd } from "../npc";
import { ride } from "../vehicles";
import { cops, crime } from "../police";
import { dist } from "../utils/math";
import { sees } from "../ai";
import { camera } from "../rendering/view";
import { Vector3 } from "three";
export const weapon = { ammo: 12, cool: 0, reload: 0 };
export function attack(
  aim: boolean,
  count: number,
  sound: (f: number, t: number) => void,
) {
  if (ride || weapon.cool > 0 || weapon.reload > 0 || p.wet) return;
  if (aim) {
    if (!weapon.ammo) {
      weapon.reload = 1;
      return;
    }
    weapon.ammo--;
    crime();
  }
  sound(aim ? 105 : 62, 0.13);
  weapon.cool = aim ? 0.25 : 0.42;
  const list = [
    ...crowd.slice(0, count).filter((n) => n.down <= 0),
    ...cops.filter((c) => c.stun <= 0),
  ];
  for (const n of crowd) if (dist(n, p) < 23) n.panic = 4;
  for (const n of list.sort((a, b) => dist(a, p) - dist(b, p))) {
    const d = dist(n, p),
      v = new Vector3(n.x, 1.12, n.z).project(camera);
    if (
      !sees(p, n) ||
      d > (aim ? 60 : 2.35) ||
      v.z > 1 ||
      Math.abs(v.x) > (aim ? 0.48 / d + 0.022 : 0.43) ||
      (aim && Math.abs(v.y) > 1.55 / d + 0.02)
    )
      continue;
    if ("down" in n) n.down = 9;
    else n.stun = 6;
    crime();
    break;
  }
}
