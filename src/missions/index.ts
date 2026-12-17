import { Point, dist } from "../utils/math";
export const jobs = [
  [
    "First light",
    "Mara • Take this car to the port. Keep it in one piece.",
    90,
    250,
    "Delivery",
    [
      [0, 120],
      [-60, 171],
    ],
  ],
  [
    "Neon circuit",
    "Vic • Beat my 52 second lap through the strip.",
    52,
    410,
    "Time trial",
    [
      [60, 0],
      [120, 0],
      [120, -60],
      [0, -60],
      [0, 12],
    ],
  ],
  [
    "Dead drop",
    "Mara • Grab the tapes on foot. Meet me at the beach.",
    150,
    310,
    "Collect on foot",
    [
      [7, -22],
      [68, -53],
      [200, -60],
    ],
  ],
  [
    "Last fare",
    "Sol • Pick me up at Coral Strip and take me to the pier.",
    105,
    330,
    "Taxi",
    [
      [120, 60],
      [180, 60],
      [192, 120],
    ],
  ],
  [
    "Radio silence",
    "Mara • Lose the patrols and bring the signal back to Radio Cay.",
    145,
    570,
    "Escape",
    [[-290, 0]],
  ],
  [
    "Postcards",
    "Sol • Find the old beach clubs and the harbor.",
    180,
    290,
    "Explore",
    [
      [208, -172],
      [206, 168],
      [-120, 180],
    ],
  ],
  [
    "Causeway run",
    "Vic • Beat my ghost to the island.",
    35,
    480,
    "Race",
    [
      [-60, 0],
      [-180, 0],
      [-290, 0],
    ],
  ],
  [
    "Tail lights",
    "Mara • Catch the courier heading north before the border.",
    22,
    430,
    "Chase",
    [[0, -50]],
  ],
] as const;
export function start(id: number) {
  const [name, line, limit, reward, kind, path] = jobs[id];
  return {
    id,
    name,
    line,
    left: Number(limit),
    reward,
    kind,
    path: path.map(([x, z]) => ({ x: Number(x), z: Number(z) })),
    index: 0,
  };
}
export type Job = ReturnType<typeof start>;
export function advance(
  j: Job,
  pos: Point,
  driving: boolean,
  wanted: number,
  dt: number,
  original = true,
) {
  j.left -= dt;
  const g = j.path[j.index];
  if (j.id === 7) g.z -= dt * 6;
  if (j.left <= 0 || (j.id === 0 && !original) || (j.id === 6 && j.left < 4))
    return "failed";
  if (
    (j.id === 4 && wanted) ||
    (j.id === 2 && driving) ||
    ([0, 1, 3, 6, 7].includes(j.id) && !driving)
  )
    return;
  if (dist(g, pos) < (j.id === 2 ? 3 : 8))
    return ++j.index === j.path.length ? "won" : "next";
}
