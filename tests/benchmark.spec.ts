import { test, expect } from "@playwright/test";
test("fixed resolution downtown walking benchmark", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /New game/ }).click();
  await page.waitForFunction(() => window.vd?.fps > 0);
  await page.evaluate(() => {
    const r = window.vd.renderer;
    r.setPixelRatio(1);
    r.setPixelRatio = () => {};
  });
  await page.keyboard.down("w");
  const result = await page.evaluate(async () => {
    const r = window.vd.renderer,
      gl = r.getContext();
    const t = performance.now();
    let frames = 0,
      calls = 0,
      triangles = 0;
    do {
      await new Promise(requestAnimationFrame);
      frames++;
      calls += r.info.render.calls;
      triangles += r.info.render.triangles;
    } while (performance.now() - t < 10000);
    return {
      frames,
      fps: (frames * 1000) / (performance.now() - t),
      meanCalls: calls / frames,
      meanTriangles: triangles / frames,
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
    };
  });
  console.log("Downtown", JSON.stringify(result));
  expect(result.width).toBe(1280);
  expect(result.height).toBe(720);
});
