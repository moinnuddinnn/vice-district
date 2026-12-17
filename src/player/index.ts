import { clamp, forward, turn } from "../utils/math";
import { held, look } from "../input";
import { ray } from "../physics";
import { camera } from "../rendering/view";
import { Vector3 } from "three";
export const p = {
  x: 6,
  z: 16,
  y: 0,
  vy: 0,
  yaw: 0,
  speed: 0,
  hp: 100,
  wet: false,
  low: false,
};
export function walk(dt: number, move: (dx: number, dz: number) => void) {
  p.low = !!held("ControlLeft") && !p.wet;
  const a = held("KeyW") - held("KeyS"),
    b = held("KeyD") - held("KeyA");
  p.speed =
    a || b
      ? p.wet
        ? 4
        : p.low
          ? 2
          : held("ShiftLeft")
            ? 10
            : held("AltLeft")
              ? 2.6
              : 5.5
      : 0;
  const dir = look.yaw + Math.atan2(b, a),
    v = forward(dir);
  p.yaw += turn(p.yaw, held("Mouse2") || !p.speed ? look.yaw : dir) * 0.25;
  move(v.x * p.speed * dt, v.z * p.speed * dt);
  if (p.wet) {
    p.y = -1.12;
    p.vy = 0;
    return;
  }
  if (held("Space") && p.y === 0 && !p.low) p.vy = 6.8;
  p.vy -= 18 * dt;
  p.y = Math.max(0, p.y + p.vy * dt);
}
export function follow(driving: boolean) {
  const aim = !driving && held("Mouse2"),
    d = aim ? 2 : driving ? 8 : 4.7;
  const f = forward(look.yaw),
    pitch = look.pitch + (driving ? 0.1 : 0);
  const target = new Vector3(
    p.x,
    driving ? 1.8 : p.y + (p.low ? 1 : 1.55),
    p.z,
  );
  if (aim) {
    target.x -= f.z * 0.6;
    target.z += f.x * 0.6;
  }
  const dir = new Vector3(
    -f.x * Math.cos(pitch),
    Math.sin(pitch),
    -f.z * Math.cos(pitch),
  );
  const len = clamp(
    ray(target.x, target.y, target.z, dir.x, dir.y, dir.z, d) - 0.24,
    0.15,
    d,
  );
  camera.position.copy(target).addScaledVector(dir, len);
  camera.position.y = Math.max(0.24, camera.position.y);
  camera.lookAt(target);
}
