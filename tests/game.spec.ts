import { test, expect } from "@playwright/test";
test("play, drive, dispatch, save, resume and measure", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const press = (k: string) => page.keyboard.press(k);
  const click = (text: string) =>
    page
      .getByRole("button", { name: new RegExp(text) })
      .first()
      .click();
  await page.goto("/");
  await click("Settings");
  await page.selectOption("#quality", { label: "Low" });
  await click("Back");
  await click("New game");
  await expect(page.locator("#prompt")).toContainText("Drive", {
    timeout: 15000,
  });
  await press("f");
  await page.waitForFunction(() => !!window.vd.ride);
  await page.keyboard.down("w");
  await page.waitForFunction(() => window.vd.p.z < 12);
  await page.keyboard.up("w");
  await press("f");
  await page.waitForFunction(() => !window.vd.ride);
  await press("m");
  await page.locator("#chart").click();
  await press("m");
  await page.evaluate(() => Object.assign(window.vd.p, { x: 6, z: 16 }));
  await press("e");
  await click("Dead drop");
  for (let i = 0; i < 3; i++) {
    await page.evaluate((i) => {
      const v = window.vd;
      Object.assign(v.p, v.job.path[i]);
    }, i);
    await page.waitForFunction((i) => window.vd.job?.index !== i, i);
  }
  await expect(page.locator("#stats")).toContainText("$460");
  await page.reload();
  await click("Continue");
  await expect(page.locator("#stats")).toContainText("$460");
  await page.keyboard.down("w");
  const sample = await page.evaluate(async () => {
    const v = window.vd,
      gl = v.renderer.getContext();
    const start = performance.now();
    let n = 0;
    do {
      await new Promise(requestAnimationFrame);
      n++;
    } while (performance.now() - start < 8000);
    return {
      fps: (n * 1000) / (performance.now() - start),
      frames: n,
      drawCalls: v.renderer.info.render.calls,
      triangles: v.renderer.info.render.triangles,
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      renderer: gl.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
      ),
    };
  });
  console.log(JSON.stringify(sample));
  await page.keyboard.up("w");
  await press("Escape");
  await expect(page.getByText("Paused")).toBeVisible();
  expect(errors).toEqual([]);
});
