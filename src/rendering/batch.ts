import * as T from "three";
import { scene, cube, mat } from "./view";
import { Point, dist } from "../utils/math";
type Entry = [T.Matrix4, T.Color];
export const light = new T.MeshBasicMaterial();
const chunks = new Map<
  string,
  {
    x: number;
    z: number;
    detail: boolean;
    material: T.Material;
    data: Entry[];
    mesh?: T.InstancedMesh;
  }
>();
const temp = new T.Object3D();
export function tile(
  c: T.ColorRepresentation,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  detail = false,
  ry = 0,
  rz = 0,
  lit = false,
) {
  const i = Math.floor(x / 60),
    j = Math.floor(z / 60),
    key = [i, j, detail, lit].join();
  if (!chunks.has(key))
    chunks.set(key, {
      x: i * 60 + 30,
      z: j * 60 + 30,
      detail,
      material: lit ? light : mat,
      data: [],
    });
  temp.position.set(x, y, z);
  temp.rotation.set(0, ry, rz);
  temp.scale.set(w, h, d);
  temp.updateMatrix();
  chunks.get(key)!.data.push([temp.matrix.clone(), new T.Color(c)]);
}
export function stream(p: Point, range: number) {
  for (const c of chunks.values()) {
    const d = dist(c, p) - (c.detail ? Math.min(115, range * 0.66) : range);
    if (d < 45 && !c.mesh) {
      const m = (c.mesh = new T.InstancedMesh(cube, c.material, c.data.length));
      c.data.forEach(([a, b], i) => {
        m.setMatrixAt(i, a);
        m.setColorAt(i, b);
      });
      m.receiveShadow = true;
      scene.add(m);
    } else if (d > 75 && c.mesh) {
      scene.remove(c.mesh);
      c.mesh.dispose();
      c.mesh = undefined;
    }
  }
}
