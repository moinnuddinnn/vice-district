import { resize, sun, renderer } from "../rendering/view";
export const config = {
  preset: 0,
  npc: 38,
  cars: 18,
  shadows: false,
  audio: true,
  scale: 0.8,
  range: 145,
};
try {
  Object.assign(config, JSON.parse(localStorage.getItem("vd.options") || "{}"));
} catch {}
export function apply() {
  renderer.shadowMap.enabled = sun.castShadow = config.shadows;
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    bottom: -23,
    top: 23,
    far: 100,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.001;
  resize(config.scale);
  try {
    localStorage.setItem("vd.options", JSON.stringify(config));
  } catch {}
}
export function preset(i: number) {
  Object.assign(config, {
    preset: i,
    range: [145, 190, 240][i],
    scale: [0.8, 0.92, 1][i],
    npc: [38, 58, 90][i],
    cars: [18, 30, 42][i],
    shadows: i === 2,
  });
  apply();
}
apply();
addEventListener("resize", () => resize(config.scale));
