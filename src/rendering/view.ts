import * as T from "three";
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(63, 1, 0.08, 500);
const canvas = document.createElement("canvas");
if (!canvas.getContext("webgl2")) {
  document.body.innerText =
    "WebGL 2 unavailable. Enable hardware acceleration or try another browser.";
  throw Error("WebGL 2 required");
}
export const renderer = new T.WebGLRenderer({ canvas, antialias: false });
document.body.prepend(canvas);
export function resize(scale = 1) {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(scale);
  renderer.setSize(innerWidth, innerHeight);
}
resize();
scene.background = new T.Color(0xffb09c);
export const sun = new T.DirectionalLight(0xffebca, 2);
sun.position.set(-50, 75, 20);
export const sky = new T.HemisphereLight(0xfffaff, 0xe5aacd, 1.7);
scene.add(sun, sky);
export const cube = new T.BoxGeometry(),
  mat = new T.MeshLambertMaterial();
export function box(
  parent: T.Object3D,
  color: T.ColorRepresentation,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = new T.Mesh(cube, new T.MeshLambertMaterial({ color }));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
