import { clamp, dist, forward, Point, turn } from "../utils/math";
import { slide, free, sea } from "../world/grid";
import { p } from "../player";
import { held, look } from "../input";
export const types = ["Comet", "Sedan", "SUV", "Truck", "Moto", "Patrol"];
export function car(x: number, z: number, type: number, ai = false, yaw = 0) {
  return { x, z, type, ai, yaw, speed: 0, hp: 100, drift: 0, stun: 0 };
}
export type Car = ReturnType<typeof car>;
export const fleet = [
  car(4, 14, 0),
  ...types.slice(1).map((_, i) => car(13 + 4 * i, 30, i + 1)),
];
export const traffic = Array.from({ length: 42 }, (_, i) => {
  const v = i % 2 === 0,
    lane = ((Math.floor(i / 2) % 7) - 3) * 60,
    pos = Math.floor(i / 14) * 120 - 170 + (v ? 0 : 30);
  return car(
    v ? lane + 2 : pos,
    v ? pos : lane + 2,
    i % 5,
    true,
    v ? 0 : Math.PI / 2,
  );
});
export let ride: Car | null = null;
export const nearby = () => fleet.find((c) => dist(c, p) < 3.6 && c.hp > 0);
export function toggle() {
  if (ride) {
    for (const s of [1, -1, 2, -2]) {
      const x = ride.x + Math.cos(ride.yaw) * 2 * s,
        z = ride.z + Math.sin(ride.yaw) * 2 * s;
      if (free(x, z, 0.36) && !sea(x, z)) {
        Object.assign(p, { x, z });
        ride.speed = 0;
        ride = null;
        break;
      }
    }
  } else if (!p.wet) {
    ride = nearby() ?? null;
    if (ride) {
      look.yaw = ride.yaw;
      p.y = p.vy = 0;
      sync(ride);
    }
  }
}
function sync(c: Car) {
  p.x = c.x;
  p.z = c.z;
  p.yaw = c.yaw;
  p.speed = Math.abs(c.speed);
}
export function drive(c: Car, dt: number, others: Car[], crash: () => void) {
  const gas = held("KeyW") - held("KeyS"),
    steer = held("KeyD") - held("KeyA"),
    hand = held("Space");
  const t = c.type;
  c.speed = clamp(
    c.speed + gas * dt * (gas * c.speed < 0 ? 26 : [16, 11, 10, 8, 19, 15][t]),
    -10,
    [43, 31, 29, 24, 38, 39][t],
  );
  c.speed *= Math.exp(-dt * (hand ? 1.45 : gas ? 0.12 : 0.85));
  c.yaw +=
    steer *
    dt *
    [2.1, 1.95, 1.7, 1.32, 2.6, 2][t] *
    clamp(c.speed / 5, -1, 1) *
    (1 + hand * 0.63);
  c.drift += (hand ? steer * 0.78 - c.drift : -c.drift) * dt * 6;
  const f = forward(c.yaw - c.drift),
    x = c.x,
    z = c.z;
  let hit = slide(
    c,
    f.x * c.speed * dt,
    f.z * c.speed * dt,
    t === 4 ? 0.65 : 1.24,
    true,
  );
  for (const o of others)
    if (
      o !== c &&
      dist(c, o) < (t === 4 ? 1.65 : 2.35) &&
      dist(c, o) < dist({ x, z }, o)
    ) {
      c.x = x;
      c.z = z;
      hit = true;
      o.stun = 1;
      break;
    }
  if (hit) {
    if (Math.abs(c.speed) > 5) {
      c.hp = Math.max(0, c.hp - Math.abs(c.speed) * 0.88);
      p.hp -= Math.abs(c.speed) * 0.16;
      crash();
    }
    c.speed *= -0.3;
  }
  look.yaw +=
    turn(look.yaw, c.yaw) * dt * Math.min(4, Math.abs(c.speed) * 0.32);
  sync(c);
  if (!c.hp) toggle();
}
export function moveTraffic(c: Car, dt: number, time: number) {
  if ((c.stun -= dt) > 0) return;
  const v = c.yaw === 0,
    n = v ? c.z : c.x;
  const before = (n + 600) % 60;
  const red = (Math.floor(time / 7) % 2 === 0) === v;
  c.speed =
    red && (v ? before > 8 && before < 9 : before > 51 && before < 52)
      ? 0
      : 9 + c.type;
  if (dist(p, c) < 3) {
    c.stun = 0.5;
    return;
  }
  if (v) c.z = n < -192 ? 192 : n - c.speed * dt;
  else c.x = n > 192 ? -192 : n + c.speed * dt;
}
