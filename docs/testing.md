# Verification guide

Use npm test for the deterministic Vitest checks. Use npm run e2e with Chromium installed for the browser suite. The Playwright server binds only to loopback. No tests connect to a remote service. Tests exercise separate browser storage contexts.

| Test | Evidence | Coverage limit |
| --- | --- | --- |
| unit | Geometry, bridge and shoreline, heading wrap, wall slide, timeout and success for eight jobs, contract gates, wallet, shirt unlock, malformed saves | Does not simulate a human driver |
| benchmark | Renderer at fixed 1280 × 720 with W held for ten seconds after first FPS update | Software rendering can be CPU-bound |
| contracts | Select seven jobs via Dispatch, step through checkpoints, check seven completions and buy Mint | Assigns vehicle coordinates inside the page. Skips navigation |
| controls | Jump, switch to swimming in ocean, return to land, shoot under mouse capture, escalate to five stars and reload | Sets coordinates for shoreline transition |
| game | Pick Low, enter car, accelerate with W, exit, use map, complete Dead drop, reload and verify cash, measure walking, pause | Assigns contract checkpoint coordinates. Measures a short path |

## Manual acceptance on the target laptop

1. Plug in the laptop and enable browser hardware acceleration. Confirm the renderer in the browser GPU diagnostics and close other GPU-heavy tabs.
2. Serve the production build. Set 1280 × 720 and Low. Note whether power saving or thermal throttling is active.
3. Drive from Mirage Center to the port, along the beach and across the bridge. Record displayed FPS and actual canvas drawing buffer size separately. The HUD reports frame throughput while the internal resolution changes.
4. Repeat with a high wanted level, then hide behind buildings for ten simulation seconds. Check that pursuit clears and no roadside barriers remain.
5. Play through each job without moving the player via developer tools. Check that the timers allow recovery after a missed turn.
6. Reload at the same origin to verify position, funds, wardrobe, garage ownership, tapes and contract history. Leave the tab open through multiple game days and compare heap snapshots taken in the same district.
7. Test a second hardware-accelerated browser and check mouse capture, audio, collision recovery and high-quality shadows. Build the optional container on a Docker host before relying on deployment.
