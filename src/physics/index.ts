import R from "@dimforge/rapier3d-compat";
await R.init();
export const world = new R.World({ x: 0, y: -18, z: 0 });
world.timestep = 1 / 60;
export function solid(x: number, z: number, w: number, d: number, h: number) {
  world.createCollider(
    R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, h / 2, z),
  );
}
export function ray(
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number,
  max: number,
) {
  return (
    world.castRay(new R.Ray({ x, y, z }, { x: dx, y: dy, z: dz }), max, true)
      ?.timeOfImpact ?? max
  );
}
