# Vice District 1.0.0

An original single-player arcade sandbox set on Sol Coast. Everything runs in a desktop browser. The city, characters, vehicles, storefronts, sound and sky are generated locally.

## Start on Ubuntu

Use Node 22 or 24, npm and a browser with WebGL 2 enabled. Extract the archive and open a terminal in vice-district.

```bash
npm install
npm run dev
```

Open the local address printed by Vite, usually http://localhost:5173. The first installation downloads dependencies. Subsequent play needs no Internet. The included production build also runs without npm.

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8080. Use the same hostname and port each time to keep your save. Opening index.html directly from disk will fail because the build uses ES modules.

## Your first drive

Choose New game and allow mouse capture. Press F beside the red Comet, then E at Dispatch. Pick First light. The car starts facing north. Turn around, follow the yellow marker south and turn west at the port. Finish in the original vehicle. Use M to check your location, pin a point or find the bridge on the west side. Return to D for the next job. If stuck, Esc offers a return to the safehouse that ends the current contract.

| Input | On foot | In a vehicle |
| --- | --- | --- |
| WASD | Run relative to camera | W accelerate, S brake or reverse, A/D steer |
| Shift / Alt / Ctrl | Sprint / walk / crouch | — |
| Space | Jump | Handbrake and slide |
| Mouse / arrow left or right | Look / turn | Look / turn camera |
| Left click | Melee, or shoot while aiming | — |
| Hold right / R | Aim / reload | — |
| F | Enter nearby parked vehicle | Exit |
| E | Use nearby service or talk | Use nearby service |
| M / Esc | Map / pause or close panel | Same |

Walk into the sea to swim. Click the canvas if the mouse becomes free. Some browsers reserve Ctrl+W and Alt shortcuts. Release modifiers before switching tabs. The radar is north-up. White dots are available parked vehicles, red dots are police, gold marks show nearby tapes or the next checkpoint. Turning off pedestrian density disables conversations.

## Dispatch

| Job | Objective | Seconds | Cash |
| --- | --- | ---: | ---: |
| First light | Deliver one vehicle through two gates | 90 | 250 |
| Neon circuit | Clear the five timed checkpoints | 52 | 410 |
| Dead drop | Collect three packages on foot | 150 | 310 |
| Last fare | Pick up Sol and drive east | 105 | 330 |
| Radio silence | Lose three stars and reach Radio Cay | 145 | 570 |
| Postcards | Visit two beach sites and the harbor | 180 | 290 |
| Causeway run | Beat the ghost across the bridge | 31 to beat ghost | 480 |
| Tail lights | Intercept a moving courier by car | 22 | 430 |

The timers use simulation seconds. Injury can force a return home. Police escalate from officers to cars, roadblocks and tactical squads. Hide behind buildings or get far away for ten seconds. H restores health at dawn, G sells and recalls cars, T changes clothing, + restores health and P clears heat for a fee. Three distinct completed jobs unlock violet. Find six gold tapes worth $80 each. A newly purchased vehicle appears at the east end of the starter lot.

## Build and check

```bash
npm ci
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run preview
```

Set CHROME_BIN to a compatible local Chromium executable to skip browser installation. Playwright starts its own server on 5191. Tests use isolated saves. The development build exposes window.vd to inspect player, car, job, heat, save, renderer and FPS. The production build removes it. GitHub Actions runs tests and builds the Docker image and a downloadable dist artifact on push and pull request. The workflow does not publish the game externally.

Optional container launch with Docker Compose

```bash
docker compose up --build
```

Visit http://127.0.0.1:8080. The first Docker build needs network access for base images and packages. Stop with docker compose down.

## Scope

This is a miniature sandbox with a bounded city, arcade movement and simple pursuit. The commercial services use menus at storefronts. Buildings have no walkable interiors. Cars in traffic follow repeating lanes and cannot be commandeered. Some street furniture is scenery-only. Pedestrians can occasionally snag on walls and vehicles can clip through corners. Taxi passengers and packages are tracked through checkpoints. The weather cycle includes short rain showers. The ocean has stylized glints, without reflected scene geometry. Sound uses synthesized noise and tones.

See [architecture](docs/architecture.md) for implementation and persistence, [benchmarks](docs/performance.md) for measured results and [third-party notices](public/NOTICE.txt) for runtime licenses.

The [test guide](docs/testing.md) identifies exactly which browser interactions use simulated coordinates. The supplied Git history is local. No repository or public deployment has been created. The project carries no public redistribution license by default.
