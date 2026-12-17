import { test, expect } from "@playwright/test";
test("jump, swim, fire, reload and escalate", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: /New game/ }).click();
  await page.keyboard.down("Space");
  await page.waitForFunction(() => window.vd.p.y > 0.1);
  await page.keyboard.up("Space");
  await page.evaluate(() => Object.assign(window.vd.p, { x: 242, z: 0 }));
  await page.waitForFunction(() => window.vd.p.wet);
  await page.evaluate(() => Object.assign(window.vd.p, { x: 6, z: 16 }));
  await page.waitForFunction(() => !window.vd.p.wet);
  if (!(await page.evaluate(() => !!document.pointerLockElement)))
    await page.mouse.click(600, 320);
  await page.waitForFunction(() => !!document.pointerLockElement);
  await page.mouse.down({ button: "right" });
  for (let i = 1; i <= 5; i++) {
    await page.mouse.click(600, 320);
    await page.waitForFunction((i) => window.vd.heat.stars >= i, i, {
      timeout: 5000,
    });
    await page.waitForTimeout(720);
  }
  await page.mouse.up({ button: "right" });
  await page.keyboard.press("r");
  await expect(page.locator("#stats")).toContainText("12 / 12", {
    timeout: 15000,
  });
  expect(errors).toEqual([]);
});
