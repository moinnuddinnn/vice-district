# Performance notes

Measured on a Linux cloud worker with headless Chromium 131, ANGLE and Vulkan SwiftShader. This is CPU software rendering. The worker has no verified Intel Iris Xe device. The target of 30–60 FPS on Iris Xe remains unverified. These runs have a small sample size and provide no evidence of long-term memory stability.

## Fixed buffer

The Low downtown benchmark records requestAnimationFrame callbacks for at least 10 seconds after the HUD begins reporting FPS. The test holds W, locks the drawing buffer at 1280 × 720 and disables resolution changes for the measurement. The simulation caps catch-up at 150 ms per frame, so on this slow renderer the player travels less distance than on faster hardware.

| Metric | Serial test run |
| --- | ---: |
| Frames | 22 |
| Mean FPS | 2.18 |
| Mean draw calls per frame | 59.5 |
| Mean submitted triangles per frame | 24,268 |

The production JS file is 2,584,612 bytes, about 904 kB under gzip. Vite warns that this chunk exceeds 500 kB. Rapier's embedded WASM accounts for much of the transfer. Serving locally avoids a remote dependency. The asset archive contains the production bundle, and raw transfer size applies to an uncompressed static server.

## Repeat

Install dependencies and a Playwright Chromium binary as described in the README. Run npm run e2e -- benchmark for fixed resolution and npm run e2e -- game for adaptive scaling. The tests use Vite development mode. A headless browser configured for SwiftShader cannot predict a laptop GPU result. For an interactive GPU measurement launch npm run preview after building and follow the test guide using a hardware-accelerated browser.

Low starts at 80% linear resolution, 145 m fog range, 38 pedestrians, 18 traffic vehicles and no shadow map. Medium uses 92%, 190 m, 58 and 30. High starts at 100%, 240 m, 90 and 42, with directional shadows. All presets can fall to 55% linear resolution. The UI remains at CSS resolution.
