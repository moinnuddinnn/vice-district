import { shops } from "./world/shops";
import * as T from "three";
import { scene, camera, renderer, box, resize } from "./rendering/view";
import { city, signals } from "./world/city";
import { stream } from "./rendering/batch";
import { begin, finish, person, vehicle } from "./rendering/actors";
import { p, walk, follow } from "./player";
import { slide, free, sea } from "./world/grid";
import { controls, keys, held, look } from "./input";
import { loop } from "./core/loop";
import { config } from "./config";
import { environment } from "./environment";
import { enable, mix, tone } from "./audio";
import { dist, Point, clamp } from "./utils/math";
import {
  fleet,
  traffic,
  toggle,
  ride,
  drive,
  moveTraffic,
  nearby,
  types,
  car,
  Car,
} from "./vehicles";
import { crowd, pedestrians } from "./npc";
import {
  pursuit,
  cops,
  units,
  barriers,
  heat,
  crime,
  clearHeat,
} from "./police";
import { attack, weapon } from "./combat";
import { save, persist, fresh, slot } from "./storage";
import { advance, start, jobs, Job } from "./missions";
import { sites, tapes, reward, shirts, spend } from "./economy";
import { el, panel, button, chart, settings, hud, note } from "./ui";
city();
shops();
let mode = "title",
  started = false,
  time = 0,
  job: Job | undefined,
  delivery: Car | null = null;
let fps = 0,
  frames = 0,
  elapsed = 0,
  auto = 0,
  scale = config.scale,
  uiTime = 0;
const canvas = renderer.domElement,
  active = () => mode === "play";
const markers = sites.map((s) =>
  box(scene, 0x45ffe1, s.x, 2.5, s.z, 0.76, 0.76, 0.76),
);
const items = tapes.map((t) =>
  box(scene, 0xffae19, t.x, 1, t.z, 0.6, 0.6, 0.6),
);
const beacon = new T.Mesh(
  new T.CylinderGeometry(1.45, 1.45, 12, 16),
  new T.MeshBasicMaterial({
    color: 0xffc238,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  }),
);
scene.add(beacon);
function store() {
  if (!started) return;
  save.x = p.x;
  save.z = p.z;
  if (!persist()) note("Local storage unavailable");
}
function menu(name = "panel") {
  mode = name;
  keys.clear();
  document.exitPointerLock?.();
  el("hud").hidden = true;
  mix(false, 0, 0);
}
function resume() {
  mode = "play";
  el("overlay").innerHTML = "";
  el("hud").hidden = false;
  enable();
  canvas.requestPointerLock?.()?.catch(() => {});
  scale = config.scale;
  resize(scale);
}
function spawn(type: number) {
  const c = car(35, 30, type);
  const old = fleet.find((v) => v.x === 35 && v.z === 30);
  if (old) Object.assign(old, c);
  else fleet.push(c);
}
function launch(reset: boolean) {
  if (reset) Object.assign(save, fresh());
  started = true;
  if (free(save.x, save.z, 0.36)) Object.assign(p, { x: save.x, z: save.z });
  p.wet = sea(p.x, p.z);
  if (save.owned.length) spawn(save.owned.at(-1)!);
  resume();
  store();
  note("E  Dispatch   ·   F  Drive   ·   M  Map   ·   Esc  Controls");
}
function title() {
  menu("title");
  panel("", "", true);
  let has = false;
  try {
    has = !!localStorage.getItem(slot);
  } catch {}
  if (has) button("Continue  →", () => launch(false), true);
  button(
    "New game  →",
    () => {
      if (!has) return launch(true);
      panel("Replace local save?");
      button("Start over", () => launch(true));
      button("Back", title);
    },
    !has,
  );
  button("Settings", () => settings(title));
}
function pause() {
  menu();
  store();
  panel(
    "Paused",
    "<p>WASD move · Alt walk · Shift sprint · Ctrl crouch · Space jump or handbrake · F vehicle · E interact<br>Mouse look · Hold right to aim · Left melee or fire · R reload · Arrow keys turn · M map</p><p>" +
      save.done.length +
      " contracts cleared · " +
      save.found.length +
      "/6 tapes</p>",
  );
  button("Resume", resume, true);
  button("City map", map);
  button("Settings", () => settings(pause));
  if (job)
    button("Abandon contract", () => {
      job = undefined;
      resume();
    });
  button("Return to safehouse", () => {
    respawn();
    resume();
  });
  button("Save and quit to title", () => {
    store();
    location.reload();
  });
}
function map() {
  menu("map");
  chart(job?.path[job.index], resume);
}
function site() {
  return sites.find((s) => dist(p, s) < 5);
}
function talk() {
  const s = site();
  if (!s) {
    const n = crowd
      .slice(0, config.npc)
      .find((n) => n.down <= 0 && dist(n, p) < 4);
    if (n)
      note(
        n.panic > 0
          ? "Get away!"
          : "Sol • There’s a gold tape behind the palms on Radio Cay.",
      );
    return;
  }
  menu();
  panel(s.name, "<p>$" + save.money + " available</p>");
  const buy = (cost: number, fn: () => void) => {
    if (spend(cost)) {
      fn();
      store();
      resume();
      tone(550);
    } else {
      resume();
      note("Insufficient cash");
    }
  };
  switch (s.symbol) {
    case "D":
      if (job)
        button("Cancel " + job.name, () => {
          job = undefined;
          resume();
        });
      else
        jobs.forEach(([name, , limit, cash, kind], id) =>
          button(
            (save.done.includes(id) ? "✓ " : "") +
              name +
              " <b>$" +
              cash +
              "</b><br><small>" +
              kind +
              " · " +
              limit +
              "s</small>",
            () => {
              job = start(id);
              delivery = ride;
              if (id === 4) crime(3);
              resume();
              note(job.line);
            },
          ),
        );
      break;
    case "H":
      button("Rest until morning · Free", () =>
        buy(0, () => {
          p.hp = 100;
          save.hour = 8;
        }),
      );
      break;
    case "+":
      button("Restore health · $30", () => buy(30, () => (p.hp = 100)));
      break;
    case "P":
      button("Clear record · $200", () => buy(200, clearHeat));
      break;
    case "G":
      types.slice(0, 5).forEach((name, i) => {
        const cost = save.owned.includes(i) ? 0 : [600, 220, 390, 420, 300][i];
        button(name + " · " + (cost ? "$" + cost : "Recall"), () =>
          buy(cost, () => {
            if (cost) save.owned.push(i);
            spawn(i);
            note("Ready at the east end of the parking lot");
          }),
        );
      });
      break;
    case "T":
      ["Rose", "Mint", "Amber", "Violet"].forEach((name, i) => {
        if (i === 3 && !save.shirts.includes(i)) {
          el("overlay")
            .querySelector("section")!
            .insertAdjacentHTML(
              "beforeend",
              "<p>Violet unlocks after three different jobs.</p>",
            );
          return;
        }
        const cost = save.shirts.includes(i) ? 0 : 65;
        button(name + (cost ? " · $65" : " · Wear"), () =>
          buy(cost, () => {
            if (cost) save.shirts.push(i);
            save.shirt = i;
          }),
        );
      });
  }
  button("Leave", resume);
}
function respawn() {
  if (ride) toggle();
  Object.assign(p, { x: 14, z: 34, y: 0, vy: 0, hp: 100, wet: false });
  clearHeat();
  job = undefined;
  store();
}
controls(canvas, active, (k) => {
  if (!active()) {
    if (started && (k === "Escape" || (mode === "map" && k === "KeyM")))
      resume();
    return;
  }
  if (k === "Escape") pause();
  if (k === "KeyM") map();
  if (k === "KeyE") talk();
  if (k === "KeyF") {
    const prev = ride;
    toggle();
    if (prev !== ride) {
      tone(180, 0.1);
      canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], 220);
      if (ride?.type === 5) crime();
    }
  }
  if (k === "KeyR" && !weapon.reload && weapon.ammo < 12) weapon.reload = 1.1;
  if (k === "Mouse0") attack(!!held("Mouse2"), config.npc, tone);
});
document.addEventListener("pointerlockchange", () => {
  if (active() && !document.pointerLockElement) pause();
});
addEventListener("pagehide", store);
function contract(dt: number) {
  if (!job) return;
  const result = advance(
    job,
    p,
    !!ride,
    heat.stars,
    dt,
    !delivery || ride === delivery,
  );
  if (!delivery && ride) delivery = ride;
  if (result === "next") {
    tone(470);
    note(
      job.id === 3
        ? "Sol • Perfect. Drop me at the beach."
        : "Checkpoint reached",
    );
  }
  if (result === "won") {
    reward(job.id, job.reward);
    note(job.name + " complete  +$" + job.reward);
    tone(760);
    job = undefined;
    store();
  }
  if (result === "failed") {
    job = undefined;
    note("Contract failed · Retry at Dispatch");
    tone(97);
  }
}
function step(dt: number) {
  if (!active()) return;
  time += dt;
  save.hour = (save.hour + dt / 32) % 24;
  look.yaw += (held("ArrowRight") - held("ArrowLeft")) * dt * 2;
  weapon.cool -= dt;
  if (weapon.reload > 0 && (weapon.reload -= dt) <= 0) weapon.ammo = 12;
  const cars = traffic.slice(0, config.cars);
  if (ride)
    drive(ride, dt, [...fleet, ...cars, ...units, ...barriers], () => tone(55));
  else {
    walk(dt, (x, z) => slide(p, x, z));
    p.wet = sea(p.x, p.z);
  }
  for (const c of cars) {
    if (
      dist(c, p) < 75 &&
      dist(c, p) < 1.55 &&
      c.speed > 4 &&
      c.stun <= 0 &&
      !ride
    ) {
      p.hp -= 9;
      tone(80);
    }
    moveTraffic(c, dt, time);
  }
  pedestrians(dt, config.npc);
  for (const n of crowd.slice(0, config.npc)) {
    if (n.down > 0) continue;
    if (ride && p.speed > 5 && dist(n, p) < 1.7) {
      crime();
      n.down = 7;
    } else if (cars.some((c) => dist(c, n) < 2.5 && c.speed > 2)) n.panic = 2;
  }
  pursuit(dt);
  contract(dt);
  tapes.forEach((o, i) => {
    if (!save.found.includes(i) && dist(p, o) < 2) {
      save.found.push(i);
      save.money += 80;
      tone(820);
      note("Hidden tape " + save.found.length + "/6 · +$80");
      store();
    }
  });
  if (p.hp <= 0) {
    respawn();
    note("Recovered at the safehouse");
  }
  if ((auto += dt) > 5) {
    store();
    auto = 0;
  }
}
let preview = 0;
function draw(dt: number) {
  if (started && !active()) return;
  if (!started) {
    preview += dt;
    camera.position.set(211, 5.5, 112 + Math.sin(preview * 0.13) * 8);
    camera.lookAt(184, 7, 58);
  } else follow(!!ride);
  const focus = started ? p : camera.position;
  stream(focus, config.range);
  signals(time);
  const night = environment(started ? time : preview, config.range);
  begin();
  if (job?.id === 6)
    vehicle(
      car(
        Math.max(-290, 4 - (35 - job.left) * 9.49),
        -2,
        1,
        false,
        -Math.PI / 2,
      ),
      time,
      night,
    );
  if (job?.id === 7) vehicle(car(0, job.path[0].z, 2), time, night);
  if (job?.id === 3 && job.index === 0)
    person({ ...job.path[0], yaw: 2 }, time, 0xffcd35, 0);
  if (!ride || ride.type === 4)
    person(
      p,
      time,
      shirts[save.shirt],
      p.speed,
      ride?.type === 4 ? 0.67 : p.y,
      p.low || !!ride,
      !!held("Mouse2") || weapon.cool > 0.12,
    );
  let trafficMix = 0;
  for (const c of [
    ...fleet,
    ...traffic.slice(0, config.cars),
    ...units,
    ...barriers,
  ]) {
    if (dist(c, focus) < config.range) vehicle(c, time, night);
    if (c.ai) trafficMix = Math.max(trafficMix, 1 - dist(c, p) / 23);
  }
  for (const n of crowd.slice(0, config.npc))
    if (n.down <= 0 && dist(n, focus) < 85) person(n, time, n.shirt, n.pace);
  for (const n of cops)
    if (n.stun <= 0)
      person(
        n,
        time,
        heat.stars === 5 ? 0x121424 : 0x243999,
        5,
        0,
        false,
        true,
      );
  finish();
  markers.forEach((m, i) => {
    m.rotation.set(0.7, time * 1.7, 0.65);
    m.visible = dist(sites[i], focus) < 70;
  });
  items.forEach((m, i) => {
    m.visible = !save.found.includes(i);
    m.rotation.y = time * 2;
  });
  const g = job?.path[job.index];
  beacon.visible = !!g;
  if (g) beacon.position.set(g.x, 6, g.z);
  renderer.render(scene, camera);
  if (!active()) return;
  mix(config.audio, ride ? p.speed : -1, trafficMix);
  frames++;
  elapsed += dt;
  if (elapsed >= 1) {
    fps = Math.round(frames / elapsed);
    elapsed = frames = 0;
    const next = clamp(
      scale + (fps < 28 ? -0.06 : fps > 52 ? 0.03 : 0),
      0.55,
      config.scale,
    );
    if (scale !== next) {
      scale = next;
      resize(scale);
    }
  }
  if ((uiTime -= dt) <= 0) {
    uiTime = 0.08;
    const hints = [];
    if (site()) hints.push("E  " + site()!.name);
    else if (
      crowd.slice(0, config.npc).some((n) => n.down <= 0 && dist(n, p) < 4)
    )
      hints.push("E  Talk");
    if (!ride && nearby()) hints.push("F  Drive " + types[nearby()!.type]);
    if (job && g && dist(p, g) > 12) {
      const dir = Math.atan2(g.x - p.x, p.z - g.z) - look.yaw;
      hints.push(
        ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
          ((Math.round((dir * 4) / Math.PI) % 8) + 8) % 8
        ] +
          "  " +
          job.kind,
      );
    }
    if (!document.pointerLockElement) hints.push("Click to capture mouse");
    hud(fps, hints.join("   /   "), job, !ride && !!held("Mouse2"));
  }
}
el("boot").remove();
title();
loop(step, draw);
if (import.meta.env.DEV)
  Object.assign(window, {
    vd: {
      p,
      save,
      renderer,
      heat,
      get job() {
        return job;
      },
      get ride() {
        return ride;
      },
      get fps() {
        return fps;
      },
    },
  });
