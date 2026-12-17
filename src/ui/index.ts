import "./style.css";
import anime from "animejs";
import { config, preset, apply } from "../config";
import { Point, dist } from "../utils/math";
import { p } from "../player";
import { grid, blocks, district } from "../world/grid";
import { sites, tapes } from "../economy";
import { save } from "../storage";
import { cops, heat } from "../police";
import { ride, types, fleet } from "../vehicles";
import { weapon } from "../combat";
import { Job } from "../missions";
export const el = (s: string) => document.getElementById(s)!;
document.body.insertAdjacentHTML(
  "beforeend",
  '<div id="hud" hidden><div id="location"></div><div id="stats"></div><div id="life"><div></div></div><canvas id="radar" width="300" height="300"></canvas><div id="prompt"></div><div id="contract"></div><div id="notice"></div><div id="speed"></div><div id="reticle"></div></div><div id="overlay"></div>',
);
const layer = el("overlay");
export function panel(title: string, content = "", main = false) {
  layer.className = "";
  layer.innerHTML =
    "<section><small>◒ &nbsp; Sol Coast &nbsp; / &nbsp; FL &nbsp; 01</small>" +
    (main ? "<h1>VICE<span>DISTRICT</span></h1>" : "<h2>" + title + "</h2>") +
    content +
    "</section>";
  anime({
    targets: "section",
    translateX: [-18, 0],
    opacity: [0, 1],
    duration: 310,
    easing: "easeOutQuad",
  });
}
export function button(text: string, fn: () => void, primary = false) {
  const b = document.createElement("button");
  b.innerHTML = text;
  b.onclick = fn;
  if (primary) b.className = "primary";
  layer.querySelector("section")!.append(b);
}
export function settings(back: () => void) {
  panel(
    "Settings",
    '<label>Graphics<select id="quality"><option>Low</option><option>Medium</option><option>High</option></select></label>',
  );
  const q = el("quality") as HTMLSelectElement;
  q.selectedIndex = config.preset;
  q.onchange = () => {
    preset(q.selectedIndex);
    settings(back);
  };
  for (const k of ["npc", "cars", "shadows", "audio"] as const) {
    const l = document.createElement("label");
    l.textContent = {
      npc: "Pedestrians",
      cars: "Traffic",
      shadows: "Shadows",
      audio: "Sound",
    }[k];
    const a = document.createElement("input");
    l.append(a);
    layer.querySelector("section")!.append(l);
    if (k === "npc" || k === "cars") {
      a.type = "range";
      a.min = "0";
      a.max = k === "npc" ? "90" : "42";
      a.value = String(config[k]);
      a.oninput = () => {
        config[k] = +a.value;
        apply();
      };
    } else {
      a.type = "checkbox";
      a.checked = config[k];
      a.onchange = () => {
        config[k] = a.checked;
        apply();
      };
    }
  }
  button("Back", back);
}
let timer = 0;
export function note(s: string) {
  el("notice").textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el("notice").textContent = ""), 4200);
}
export let pin: Point | undefined;
function drawMap(big: boolean, goal?: Point) {
  const canvas = el(big ? "chart" : "radar") as HTMLCanvasElement,
    c = canvas.getContext("2d")!,
    w = canvas.width,
    s = big ? w / 700 : 1.65;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#17516a";
  c.fillRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  c.scale(s, s);
  if (!big) c.translate(-p.x, -p.z);
  c.fillStyle = "#715b53";
  c.fillRect(196, -196, 38, 392);
  c.fillStyle = "#28223e";
  c.fillRect(-196, -196, 392, 392);
  c.fillRect(-315, -24, 44, 48);
  c.fillStyle = "#443853";
  for (const b of blocks) c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  c.fillStyle = "#837795";
  for (const n of grid) {
    c.fillRect(-196, n - 5, 392, 10);
    c.fillRect(n - 5, -196, 10, 392);
  }
  c.fillRect(-286, -6, 90, 12);
  function mark(o: Point, color: string, r: number, text = "") {
    c.fillStyle = color;
    c.beginPath();
    c.arc(o.x, o.z, r / s, 0, 7);
    c.fill();
    if (text) {
      c.font = "bold " + (r * 1.35) / s + "px Arial";
      c.textAlign = "center";
      c.fillStyle = "#18132a";
      c.fillText(text, o.x, o.z + (r * 0.45) / s);
    }
  }
  for (const car of fleet) mark(car, "#d7d4ff", 3);
  for (const site of sites) mark(site, "#63ebd1", big ? 12 : 9, site.symbol);
  for (const n of cops) mark(n, "#ff3654", 6);
  tapes.forEach((t, i) => {
    if (!save.found.includes(i) && dist(t, p) < 30) mark(t, "#ffa752", 5);
  });
  if (pin) mark(pin, "#fa4ea5", 9);
  if (goal) mark(goal, "#ffcf50", 11, "!");
  c.translate(p.x, p.z);
  c.rotate(p.yaw);
  c.fillStyle = "white";
  c.beginPath();
  c.moveTo(0, -9);
  c.lineTo(6, 6);
  c.lineTo(0, 3);
  c.lineTo(-6, 6);
  c.fill();
}
export function chart(goal: Point | undefined, back: () => void) {
  layer.className = "map";
  layer.innerHTML =
    '<section><canvas id="chart" width="900" height="900"></canvas><p>North ↑ · Click to pin · D Dispatch · H Home · G Garage · T Threads · + Clinic · P Police</p></section>';
  drawMap(true, goal);
  el("chart").onclick = (e) => {
    const r = el("chart").getBoundingClientRect();
    pin = {
      x: ((e.clientX - r.left) / r.width - 0.5) * 700,
      z: ((e.clientY - r.top) / r.height - 0.5) * 700,
    };
    drawMap(true, goal);
  };
  button("Resume   /   M", back);
}
export function hud(
  fps: number,
  prompt: string,
  j: Job | undefined,
  aim: boolean,
) {
  const goal = j?.path[j.index];
  if (pin && dist(p, pin) < 4) pin = undefined;
  drawMap(false, goal);
  el("location").innerHTML =
    district(p) +
    "<br><small>" +
    String(Math.floor(save.hour)).padStart(2, "0") +
    ":" +
    String(Math.floor((save.hour % 1) * 60)).padStart(2, "0") +
    " · " +
    fps +
    " FPS</small>";
  el("stats").innerHTML =
    "$" +
    save.money +
    "<br><strong>" +
    "★".repeat(heat.stars) +
    "☆".repeat(5 - heat.stars) +
    "</strong><br><em>" +
    (heat.hidden
      ? "Hidden " + Math.ceil(10 - heat.hidden) + "s"
      : weapon.reload > 0
        ? "Reloading"
        : weapon.ammo + " / 12") +
    "</em>";
  el("life").firstElementChild!.setAttribute("style", "width:" + p.hp + "%");
  el("contract").innerHTML =
    j && goal
      ? "<small>" +
        j.name +
        " · " +
        Math.ceil(j.left) +
        "s</small><br>" +
        j.kind +
        " " +
        (j.index + 1) +
        "/" +
        j.path.length +
        " · " +
        Math.round(dist(p, goal)) +
        " m"
      : pin
        ? "Waypoint · " + Math.round(dist(p, pin)) + " m"
        : "";
  el("prompt").textContent = prompt;
  el("speed").innerHTML = ride
    ? Math.round(p.speed * 3.6) +
      " <small>km/h</small><br><small>" +
      types[ride.type] +
      " · " +
      Math.ceil(ride.hp) +
      "%</small>"
    : "";
  el("reticle").textContent = aim ? "+" : "";
}
