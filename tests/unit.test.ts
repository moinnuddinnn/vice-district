import { expect, test } from "vitest";
import { forward, turn, angle } from "../src/utils/math";
test("north is negative Z and steering crosses wrap", () => {
  expect(forward(0).z).toBe(-1);
  expect(turn(3, -3)).toBeCloseTo(0.283);
  expect(angle({ x: 0, z: 0 }, { x: 1, z: 0 })).toBeCloseTo(Math.PI / 2);
});
import { slide, sea, addRect } from "../src/world/grid";
test("shore, bridge and sliding along walls", () => {
  expect(sea(-230, 0)).toBe(false);
  expect(sea(-230, 10)).toBe(true);
  addRect({ x: 3, z: 2, w: 2, d: 6 });
  const o = { x: 1, z: 1 };
  expect(slide(o, 1, 1)).toBe(true);
  expect(o).toEqual({ x: 1, z: 2 });
});
import { advance, start, jobs } from "../src/missions";
import { fresh, decode, save } from "../src/storage";
import { reward, spend } from "../src/economy";
jobs.forEach(([title], id) =>
  test(title + " success and timeout", () => {
    const j = start(id);
    j.path.forEach((g, i) =>
      expect(advance(j, g, id !== 2, 0, 0.1)).toBe(
        i === j.path.length - 1 ? "won" : "next",
      ),
    );
    expect(advance(start(id), { x: 0, z: 0 }, true, 0, 200)).toBe("failed");
  }),
);
test("escape, collection and delivery constraints", () => {
  for (const id of [2, 4]) {
    const j = start(id);
    expect(advance(j, j.path[0], true, 2, 0.1)).toBeUndefined();
  }
  expect(advance(start(0), { x: 0, z: 120 }, true, 0, 0.1, false)).toBe(
    "failed",
  );
});
test("broken save, balance, permanent rewards", () => {
  expect(decode("{")).toEqual(fresh());
  expect(spend(151)).toBe(false);
  for (let i = 0; i < 3; i++) reward(i, 50);
  expect(decode(JSON.stringify(save)).shirts).toContain(3);
  expect(save.money).toBe(300);
});
