import * as T from "three";
import { sites } from "../economy";
import { scene } from "../rendering/view";
import { tile } from "../rendering/batch";
export function shops() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = sites.length * 96;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.font = "italic 900 58px Arial";
  sites.forEach((s, i) => {
    ctx.fillStyle = [
      "#962459",
      "#9b4f55",
      "#177a7a",
      "#933779",
      "#d54156",
      "#254b91",
    ][i];
    ctx.fillRect(0, i * 96, 512, 96);
    ctx.fillStyle = "#fff2d6";
    ctx.fillText(s.name.toUpperCase(), 256, i * 96 + 69, 490);
  });
  const atlas = new T.CanvasTexture(canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshBasicMaterial({ map: atlas, side: T.DoubleSide });
  sites.forEach((s, i) => {
    const x = [10, 18, 40, 80, -10, -70][i],
      z = [14, 36.9, 36.9, 10, -24, 18][i];
    const side = i === 0 || i >= 4;
    const plane = new T.PlaneGeometry(5, 1);
    const uv = plane.attributes.uv;
    for (let j = 0; j < uv.count; j++)
      uv.setY(j, (sites.length - 1 - i + uv.getY(j)) / sites.length);
    const sign = new T.Mesh(plane, material);
    sign.position.set(x, 3.5, z);
    sign.rotation.y = side ? ((i === 0 ? -1 : 1) * Math.PI) / 2 : Math.PI;
    scene.add(sign);
    const offset = i === 0 ? 1 : -1;
    tile(
      0x222038,
      x + (side ? offset * 0.17 : 0),
      1.6,
      z + (side ? 0 : 0.17),
      side ? 0.22 : 5.4,
      3.9,
      side ? 5.4 : 0.22,
    );
    tile(0xffc477, x, 2.8, z, side ? 1.4 : 5.5, 0.18, side ? 5.5 : 1.4);
    for (const k of [-1, 1])
      tile(
        0x3998ac,
        x + (side ? 0 : k * 1.13),
        1.34,
        z + (side ? k * 1.13 : 0),
        side ? 0.1 : 2.09,
        2.54,
        side ? 2.09 : 0.1,
      );
  });
}
