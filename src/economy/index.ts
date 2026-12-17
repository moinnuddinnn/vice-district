import { save } from "../storage";
export const shirts = [0xff4386, 0x43eac5, 0xffb132, 0x733eff];
export const sites = [
  { x: 7, z: 13, name: "Dispatch", symbol: "D" },
  { x: 14, z: 35, name: "Safehouse", symbol: "H" },
  { x: 39, z: 35, name: "Garage", symbol: "G" },
  { x: 80, z: 7, name: "Threads", symbol: "T" },
  { x: -7, z: -24, name: "Clinic", symbol: "+" },
  { x: -66, z: 18, name: "Police station", symbol: "P" },
];
export const tapes = [
  [-302, -15],
  [225, 147],
  [226, -99],
  [-166, 127],
  [38, -53],
  [-127, -159],
].map(([x, z]) => ({ x, z }));
export function spend(cost: number) {
  if (save.money < cost) return false;
  save.money -= cost;
  return true;
}
export function reward(id: number, cash: number) {
  save.money += cash;
  if (!save.done.includes(id)) save.done.push(id);
  if (save.done.length >= 3 && !save.shirts.includes(3)) save.shirts.push(3);
}
