# Simulation and rendering

The local client owns the entire game. The HTML shell paints the boot panel before module loading. Vite bundles Three, Anime and the Rapier compatibility package including WASM. No asset server or CDN is involved. The production build removes the development-only window.vd test interface.

## Coordinates and geometry

One unit is approximately one metre. Y is up and negative Z is north. Yaw zero faces north. A seeded generator builds seven roads per axis, one bridge, one offshore island and a beachfront. Buildings register the same footprint in two indexes.

* The 30 m spatial hash finds nearby rectangles for axis-separated movement and collision. This favors low CPU cost over rotationally exact contact.
* Static Rapier cuboids supply line-of-sight and chase-camera ray tests. Rapier steps once to populate its query pipeline. The fixed-step arcade simulation handles gravity, vehicle movement, damage and steering. There is no full rigid-body vehicle solver.

The 60 m rendering grid retains CPU-side transforms, colors and material references. Near chunks allocate instanced meshes, detail chunks expire sooner and eviction uses a 30 m hysteresis band. Three culls batches outside the frustum. Walls use solid colors with separate window and trim instances. A runtime canvas atlas supplies storefront typography. A 4096-instance dynamic pool draws actors and cars. The sky uses a camera-centered shader sphere. Sea highlights, headlight patches and darkened surfaces approximate lighting. No cubemap captures or real-time water reflection pass are required.

## Update order

The accumulator runs at 60 Hz, clamping a long frame to 150 ms. Menus suspend simulation. Input updates intent. The player or occupied car moves, followed by traffic, pedestrians, police, contracts, pickups and saving. Distant pedestrians suspend walking. Traffic follows repeating lanes and stops at timed signals. Police seek directly or try intermediate road points around buildings. Police sight is blocked by building colliders. Ten consecutive unseen simulation seconds clear heat.

The renderer streams around the current view, draws the sky and city, refills the actor pool and updates the HUD at about 12 Hz. Adaptive resolution changes in small increments once per second. Camera yaw follows vehicle steering, with direct mouse input on foot. The app displays a compatibility message if WebGL 2 is missing.

## Extension

Append new job definitions without changing existing numeric IDs. Add specialized rules in advance and provide world feedback in main. Keep progress migrations additive in storage/decode. The store holds position, economy, clock, purchases, selected shirt, tapes and completed job IDs. Active contracts, pursuit state, exact vehicle placement, damage and NPCs reset on reload. The page saves at five-second simulation intervals, on rewards, at pause and on pagehide. A new game resets the same slot after confirmation. Graphics settings use a separate key.

Main coordinates subsystem lifetimes and menu actions. Data records back the car, NPC and mission collections. This small world does not require a general ECS framework. Rendering, control, persistence and state transitions are separate modules.
