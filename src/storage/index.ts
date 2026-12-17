export function fresh() {
  return {
    version: 1,
    x: 6,
    z: 16,
    money: 150,
    done: [] as number[],
    found: [] as number[],
    shirts: [0],
    shirt: 0,
    owned: [] as number[],
    hour: 16.8,
  };
}
export const slot = "vice.district.v1";
export function decode(s: string | null) {
  try {
    const data = { ...fresh(), ...JSON.parse(s || "{}") };
    if (
      [data.x, data.z, data.money, data.hour].every(Number.isFinite) &&
      [data.done, data.found, data.shirts, data.owned].every(Array.isArray) &&
      Math.abs(data.x) < 345 &&
      Math.abs(data.z) < 255
    )
      return data as ReturnType<typeof fresh>;
  } catch {}
  return fresh();
}
export function load() {
  try {
    return decode(localStorage.getItem(slot));
  } catch {
    return fresh();
  }
}
export const save = load();
export function persist() {
  try {
    localStorage.setItem(slot, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
