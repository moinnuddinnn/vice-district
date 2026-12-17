import { test, expect } from "@playwright/test";
test("dispatch, reward, unlock and spend in game", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const choose = (name: string) =>
    page.getByRole("button", { name: new RegExp(name) }).click();
  const key = (k: string) => page.keyboard.press(k);
  await choose("New game");
  await key("f");
  await page.waitForFunction(() => !!window.vd.ride);
  for (const title of [
    "First light",
    "Neon circuit",
    "Last fare",
    "Causeway run",
    "Tail lights",
    "Postcards",
    "Radio silence",
  ]) {
    await page.evaluate(() => {
      const v = window.vd;
      for (const o of [v.p, v.ride])
        Object.assign(o, { x: 4, z: 14, speed: 0 });
    });
    await key("e");
    await choose(title);
    const n = await page.evaluate(() => window.vd.job.path.length);
    for (let i = 0; i < n; i++) {
      await page.evaluate((i) => {
        const v = window.vd;
        Object.assign(v.ride, v.job.path[i]);
      }, i);
      await page.waitForFunction((i) => window.vd.job?.index !== i, i, {
        timeout: 60000,
      });
    }
    expect(
      await page.evaluate(() => window.vd.save.done.length),
    ).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => window.vd.save.done.length)).toBe(7);
  await key("f");
  await page.evaluate(() => Object.assign(window.vd.p, { x: 80, z: 7 }));
  await key("e");
  await choose("Mint");
  expect(await page.evaluate(() => window.vd.save.shirt)).toBe(1);
  expect(
    await page.evaluate(() => window.vd.save.shirts.includes(3)),
  ).toBeTruthy();
  expect(errors).toEqual([]);
});
