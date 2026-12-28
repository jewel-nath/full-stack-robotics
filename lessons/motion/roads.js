// Robots that brake at a line and roll on: how far says the strip under the floor.

import { force } from "../drawing/cut.js";
import { put, svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { blocks } from "./cart.js";
import { FIRST, STOPPED, show, stops } from "./motion.js";

const SLOW = 0.6; // so much slower than really
const REST = 1.6;
const cm = (way) => `${Math.round(way * 100)} cm`;
const metres = (way) => `${show(way)} m`;

/** Each road: its floor, where the line is on it, and how large a metre. `runs(state)` says what drives there. */
const SCENES = {
  "learn-0": { metre: 900, from: 235, says: cm, roads: [{ y: 235, most: 1 }, { y: 530, most: 3 }], runs: ({ tried }) => FIRST.masses.map((mass) => ({ mass, own: mass === 4 ? 2 : 0, speed: FIRST.speed, brake: FIRST.brake, goes: tried, tells: tried })) },
  "learn-8": { metre: 400, from: 200, marks: 1, says: metres, roads: [{ y: 420, most: 4 }], arrows: true, runs: ({ heavy, brake }) => [{ mass: heavy, own: heavy - 2, speed: 1, brake, goes: true, tells: true }] },
  "practice-1": { metre: 420, from: 260, marks: 1, says: metres, roads: [{ y: 420, most: 1 }], arrows: true, runs: ({ told }) => [{ ...STOPPED, own: 0, goes: told, tells: told }] },
  "practice-2": { metre: 520, from: 560, says: cm, wall: 0.25, roads: [{ y: 420, most: 3 }], runs: ({ tried, picked }) => [{ mass: 4, own: 2, speed: 1, brake: FIRST.brake, goes: tried, tells: tried, begins: tried ? [0, -0.25, -0.75][picked] : 0 }] },
};

export class Roads {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.all = Object.fromEntries(Object.entries(SCENES).map(([key, scene]) => {
      const { metre, from, marks = 0, roads, wall } = scene;
      const own = roads.map(({ y, most }) => {
        const floor = lane({ y, from, metre });
        const metresBelow = marks ? [0, 1].map((n) => [svg("path", { class: "marks", d: `M${from + n * metre} ${y + 38}v12` }), text(from + n * metre, y + 80, n ? "1 m" : "0", { class: "metre-word" })]) : []; // below the strip, so that it does not hide them
        const one = rider({ y, from, metre, size: 0.8 });
        const load = blocks(most);
        one.carry(svg("g", { transform: "scale(1.2)" }, load.node));
        const line = svg("path", { class: "brake-line" });
        const arrow = force("push");
        return { y, floor, one, load, line, arrow, node: svg("g", {}, floor.node, metresBelow, line, one.node, arrow.node) };
      });
      const stands = wall ? svg("rect", { class: "stop-wall", x: from + wall * metre, y: roads[0].y - 190, width: 26, height: 190 }) : [];
      return [key, { ...scene, own, node: svg("g", {}, own.map((one) => one.node), stands) }];
    }));
    this.speed = text(400, 90, "", { class: "speed-words" });
    this.node = svg("svg", { class: "roads-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.all).map((one) => one.node), this.speed);
  }

  open(key) {
    for (const [name, one] of Object.entries(this.all)) one.node.style.display = name === key ? "" : "none";
    Object.assign(this, { key, scene: this.all[key], setting: null });
    put(this.speed, 400, 90, "");
  }

  update(seconds) {
    const { now, state, scene } = this;
    const setting = JSON.stringify(state);
    if (setting !== this.setting) Object.assign(this, { setting, runs: scene.runs(state) }), (now.time = 0);
    now.time += seconds * SLOW;
    let last = 0;
    this.runs.forEach((run, n) => {
      const { y, floor, one, load, line, arrow } = scene.own[n];
      const { slows, way } = stops(run.speed, run.brake, run.mass);
      const begins = run.begins ?? 0;
      const lead = Math.min(0.7, (scene.from + begins * scene.metre + 60) / scene.metre / run.speed); // s that it drives before the line, from the edge of the picture
      const t = now.time - lead;
      const brakes = run.goes && t > 0;
      let gone = t < 0 ? begins + t * run.speed : begins;
      let speed = t < 0 || !run.goes ? run.speed : Math.max(0, run.speed - slows * t);
      if (brakes) gone = begins + (speed > 0 ? run.speed * t - (slows * t * t) / 2 : way);
      if (scene.wall && gone > scene.wall) [gone, speed] = [scene.wall, 0];

      last = Math.max(last, lead + (run.goes ? run.speed / slows : 0));
      load.set(run.own);
      const top = run.own * load.high * 0.96;
      one.to(gone, `${run.mass} kg`, top);
      const x = scene.from + begins * scene.metre;
      line.setAttribute("d", `M${x} ${y - 8}v-150`);
      floor.strip(run.tells && !begins && brakes ? gone : 0, run.tells && !begins && brakes && speed === 0 ? (scene.wall ? "" : scene.says(gone)) : "");
      const nose = scene.from + gone * scene.metre;
      load.name(nose > 170); // not while they come in from the side
      if (scene.arrows && brakes && speed > 0) arrow.set(nose + 24 + run.brake * 16, y - 15, -run.brake * 16, 0, `${run.brake} N`, [nose + 24 + run.brake * 8, y - 46]);
      else arrow.none();
      if (scene.arrows) put(this.speed, 400, 90, `${show(speed, 1)} m/s`);
    });
    if (now.time > last + REST * SLOW) now.time = 0;
  }
}
