// Pulls at a crate, seen from above: robots with ropes, an arrow for each pull, and one arrow in ink for what they do together.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { fromAbove } from "../drawing/robot.js";
import { PAIR, THREE, TWO, show, together } from "./force.js";

const SCENES = { // where the crate is, units for 1 N, and how long the ropes are
  "learn-0": { at: [270, 350], newton: 21, rope: 246, sum: "told" },
  "learn-1": { at: [330, 380], newton: 21, one: true },
  "learn-3": { at: [170, 430], newton: 72, squares: true, chain: true, sum: "yes" },
  "learn-8": { at: [330, 400], newton: 23, rope: 256, sum: "yes", squares: true },
  "practice-0": { at: [170, 430], newton: 72, squares: true, chain: true, sum: "told", sweeps: true },
};
const LEGS = 5; // s: a pull is shown at the crate, slides to the end of the other one, and rests there

const crate = () => svg("g", { class: "crate" }, svg("rect", { class: "crate-body", x: -40, y: -40, width: 80, height: 80, rx: 7 }), svg("path", { class: "crate-boards", d: "M-40 -14H40M-40 14H40" }), svg("circle", { class: "crate-hook", r: 9 }));

export class Yard {
  now = { angles: [0, 0, 0], newtons: [0, 0, 0] };
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.back = svg("path", { class: "floor-squares" });
    this.crate = crate();
    this.ropes = svg("path", { class: "pull-rope" });
    this.robots = [0, 1, 2].map(fromAbove);
    this.pale = [0, 1, 2].map(() => arrow("hold pale-pull"));
    this.pulls = [0, 1, 2].map(() => arrow("hold"));
    this.both = arrow("sum");
    this.names = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.total = text(0, 0, "", { class: "sum-name" });
    this.sizes = this.table(words.sizes);
    this.node = svg("svg", { class: "yard-picture", viewBox: "0 0 800 700", role: "group" }, this.back, this.ropes, this.robots, this.crate, this.pale.map((one) => one.node), this.pulls.map((one) => one.node), this.both.node, this.names, this.total, this.sizes);
  }

  /** Some pulls that one knows. */
  table({ head, rows }) {
    return svg("g", { class: "table", transform: "translate(420 24)" }, svg("g", { class: "table-head" }, text(0, 24, head, { "text-anchor": "start" })), rows.map(([what, much], n) => svg("g", { transform: `translate(0 ${42 + n * 48})` }, svg("path", { class: "table-line", d: "M0 0H340" }), text(0, 34, what, { "text-anchor": "start" }), text(340, 34, much, { "text-anchor": "end" }))));
  }

  /** The pulls of the open screen, each [N, degrees]. */
  get goals() {
    const { state, scene } = this;
    if (scene === SCENES["learn-0"]) return [[PAIR.each, state.apart / 2], [PAIR.each, -state.apart / 2]];
    if (scene.one) return [[state.strong, state.way]];
    if (scene.chain) return [[TWO[0], 0], [TWO[1], scene.sweeps && state.told ? 90 - 90 * Math.cos(this.time * 0.8) : state.between]];
    return THREE;
  }

  open(key) {
    this.scene = SCENES[key];
    const { at: [x, y], squares, newton } = this.scene;
    const count = Math.ceil(800 / newton);
    this.back.setAttribute("d", squares && newton > 40 ? Array.from({ length: 2 * count }, (_, n) => (n - count) * newton).map((one) => `${x + one > 20 && x + one < 780 ? `M${x + one} 70V646` : ""}${y + one > 60 && y + one < 650 ? `M26 ${y + one}H774` : ""}`).join("") : "");
    this.crate.setAttribute("transform", `translate(${x} ${y})`);
    this.sizes.style.display = this.scene.one ? "" : "none";
    this.time = 0;
    this.goals.forEach(([newtons, angle], n) => {
      this.now.newtons[n] = newtons;
      this.now.angles[n] = angle;
    });
  }

  update(seconds) {
    const { scene, state, now } = this;
    const { at: [x, y], newton, rope, chain } = scene;
    this.time += seconds;
    const { goals } = this;
    goals.forEach(([newtons, angle], n) => {
      now.newtons[n] = follow(now.newtons[n], newtons, seconds * 6);
      now.angles[n] = follow(now.angles[n], angle, seconds * 6);
    });
    const end = (n, [fromX, fromY] = [x, y]) => {
      const lean = (now.angles[n] * Math.PI) / 180;
      return [fromX + now.newtons[n] * newton * Math.cos(lean), fromY - now.newtons[n] * newton * Math.sin(lean)];
    };
    const linked = chain ? Math.min(1, Math.max(0, (this.time % (LEGS + 2)) - 1.2) / 1.4) : state.chain ? Math.min(1, (this.linked = Math.min(1, (this.linked ?? 0) + seconds))) : (this.linked = 0);
    const shares = scene.sweeps ? 1 : linked * linked * (3 - 2 * linked);
    let tail = [x, y];
    let ropes = "";
    [0, 1, 2].forEach((n) => {
      const here = n < goals.length;
      const lean = (now.angles[n] * Math.PI) / 180;
      const from = here ? [x + (tail[0] - x) * shares, y + (tail[1] - y) * shares] : [0, 0];
      const to = here ? end(n, from) : [0, 0];
      this.pulls[n].set(...from, to[0] - from[0], to[1] - from[1]);
      const home = here && n && shares > 0.05 ? end(n) : [x, y];
      this.pale[n].set(x, y, home[0] - x, home[1] - y);
      const [side, middle] = [Math.abs(Math.sin(lean)) > 0.94 ? [rope && shares < 0.5 ? -18 : 34, 8] : [0, Math.sin(lean) > 0.01 ? -20 : 42], [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]];
      const against = chain && n === 1 && state.between > 150; // beside each other they need two sides of the line
      put(this.names[n], middle[0] + side[0], middle[1] + (against ? -26 : side[1]), here ? `${show(goals[n][0])} N` : "", side[0] > 0 ? "start" : side[0] ? "end" : "middle");
      const robot = here && rope;
      this.robots[n].style.display = robot ? "" : "none";
      if (robot) {
        const [far, turn] = [rope, 90 - now.angles[n]];
        this.robots[n].setAttribute("transform", `translate(${x + (far + 66) * Math.cos(lean)} ${y - (far + 66) * Math.sin(lean)}) rotate(${turn})`);
        ropes += `M${x} ${y}L${x + far * Math.cos(lean)} ${y - far * Math.sin(lean)}`;
      }
      if (here) tail = end(n, tail);
    });
    this.ropes.setAttribute("d", ropes);
    const known = scene.sum === "yes" || (scene.sum === "told" && state.told);
    const seen = known && (!(chain || state.chain) || shares > 0.98);
    const sum = together(goals);
    const [toX, toY] = tail;
    this.both.set(x, y, seen ? toX - x : 0, seen ? toY - y : 0);
    const flat = Math.abs(toY - y) < 40;
    const [nameX, nameY, anchor] = flat ? [Math.max(x + 56, (x + toX) / 2), y + (chain ? 92 : -26), "middle"] : scene.rope ? [(x + toX) / 2 + 30, (y + toY) / 2 + 30, "start"] : toX > 600 ? [toX + 20, toY - 34, "middle"] : [toX + 24, toY - 4, "start"];
    put(this.total, nameX, nameY, seen ? `${show(sum.newtons)} N` : "", anchor);
  }
}
