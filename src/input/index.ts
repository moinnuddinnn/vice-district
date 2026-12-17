import { clamp } from "../utils/math";
export const keys = new Set<string>();
export const held = (k: string) => Number(keys.has(k));
export const look = { yaw: 0, pitch: 0.19 };
export function controls(
  canvas: HTMLCanvasElement,
  active: () => boolean,
  action: (k: string) => void,
) {
  addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement && e.code !== "Escape") return;
    if (active() && ["Space", "ControlLeft", "KeyW"].includes(e.code))
      e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      action(e.code);
    }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onmousedown = (e) => {
    if (!active()) return;
    if (!document.pointerLockElement) {
      canvas.requestPointerLock?.()?.catch(() => {});
      return;
    }
    keys.add("Mouse" + e.button);
    action("Mouse" + e.button);
  };
  addEventListener("mouseup", (e) => keys.delete("Mouse" + e.button));
  addEventListener("mousemove", (e) => {
    if (
      active() &&
      document.pointerLockElement &&
      Math.abs(e.movementX) + Math.abs(e.movementY) < 240
    ) {
      look.yaw += e.movementX * 0.0028;
      look.pitch = clamp(look.pitch + e.movementY * 0.002, -0.17, 0.9);
    }
  });
  addEventListener("blur", () => {
    keys.clear();
    if (active()) action("Escape");
  });
}
