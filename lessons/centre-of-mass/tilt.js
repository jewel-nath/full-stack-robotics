// Robots on a board that is lifted at one end: which of them falls first, whether a heavier one stands longer, and how much is left on a ramp.

import { follow, put, svg, text } from "../drawing/draw.js";
import { GENTLE, HALF, HIGH, LOW, MIDDLE, RAMP, centreOf, show, tips } from "./mass.js";
import { CM, LYING, TOP, plumb, tower } from "./tower.js";

const FLOOR = 610; // y
const SCENES = { // x of the lower end of the board, its length, how steep it gets, and the robots on it: place along the board, battery, size
  "learn-0": { end: 690, long: 640, steep: 33, robots: [{ at: 530, up: LOW }, { at: 300, up: HIGH }], size: 0.56 },
  "learn-6": { end: 700, long: 650, steep: 33, robots: [{ at: 540, up: MIDDLE }, { at: 270, up: MIDDLE }], size: 0.56 },
  "learn-11": { end: 740, long: 720, steep: RAMP, robots: [{ at: 380 }], size: 0.98 },
};
const RISE = 9; // degrees a second

export class Tilt {
  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.now = { tilt: 0, along: 0, up: MIDDLE };
    this.towers = [tower(), tower()];
    this.places = this.towers.map((one) => svg("g", {}, one.node));
    this.board = svg("rect", { class: "wood", y: 0, height: 20, rx: 4 });
    this.leaning = svg("g", {}, this.board, this.places);
    this.post = svg("path", { class: "board-post" });
    this.string = plumb();
    this.hanging = svg("g", {}, this.string.node);
    this.names = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.angle = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "tilt-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "ground-floor", x: -900, y: FLOOR + 22, width: 2600, height: 20 }), this.post, this.leaning, this.hanging, this.names, this.angle);
  }

  open(key) {
    const { state, now } = this;
    this.key = key;
    this.scene = SCENES[key];
    this.ramp = key === "learn-11";
    this.node.classList.toggle("unmarked", key === "learn-0"); // what the sign means comes later
    const { long, end, size, robots } = this.scene;
    this.board.setAttribute("x", -long);
    this.board.setAttribute("width", long + 14);
    this.places.forEach((node, n) => {
      node.style.display = robots[n] ? "" : "none";
      if (!robots[n]) return;
      node.setAttribute("transform", `translate(${-robots[n].at} 0) scale(${size})`);
      this.towers[n].set({ up: robots[n].up });
    });
    this.string.node.style.display = this.ramp ? "" : "none";
    this.end = [end, FLOOR];
    Object.assign(now, { tilt: this.ramp ? RAMP : state.tried ? this.scene.steep : 0, along: state.along, up: state.up, falls: [0, 0] });
    now.falls = robots.map((one) => (state.tried && !this.ramp && now.tilt > this.tip(one) ? LYING : 0));
    now.speeds = robots.map(() => 0);
  }

  tip = ({ up }) => tips(HALF, centreOf(0, up).high);

  update(seconds) {
    const { now, state, scene, words, towers, ramp } = this;
    if (!ramp) now.tilt = state.tried ? Math.min(scene.steep, now.tilt + RISE * seconds) : 0;
    const [ex, ey] = this.end;
    const lean = (now.tilt * Math.PI) / 180;
    this.leaning.setAttribute("transform", `translate(${ex} ${ey}) rotate(${now.tilt.toFixed(2)})`);
    const top = [ex - scene.long * 0.94 * Math.cos(lean), ey - scene.long * 0.94 * Math.sin(lean)];
    this.post.setAttribute("d", now.tilt > 1 ? `M${top[0].toFixed(1)} ${(top[1] + 20).toFixed(1)}V${FLOOR + 22}` : "");
    const spot = (n, [x, y]) => { // from the robot's own place to the picture
      const [bx, by] = [-scene.robots[n].at + x * scene.size, y * scene.size];
      return [ex + bx * Math.cos(lean) - by * Math.sin(lean), ey + bx * Math.sin(lean) + by * Math.cos(lean)];
    };
    if (ramp) return this.stand(seconds, spot);
    scene.robots.forEach((one, n) => {
      if (now.tilt > this.tip(one) && now.falls[n] < LYING) {
        now.speeds[n] += (30 + now.falls[n] * 6) * seconds;
        now.falls[n] = Math.min(LYING, now.falls[n] + now.speeds[n] * seconds);
      }
      towers[n].lean(now.falls[n]);
      const [x, y] = spot(n, [0, -TOP - 34]);
      put(this.names[n], x, y, this.key === "learn-6" && now.falls[n] < 4 ? `${n ? 4 : 2} kg` : "");
    });
    put(this.angle, ex - 40, FLOOR + 78, now.tilt > 1 ? `${Math.round(now.tilt)}°` : "", "end");
  }

  /** On the ramp it stands still, and one sees how far its string is from the front wheel. */
  stand(seconds, spot) {
    const { now, state, words, towers: [one] } = this;
    now.along = follow(now.along, state.along, seconds * 7);
    now.up = follow(now.up, state.up, seconds * 7);
    one.lean(0); // it may have fallen on another screen
    one.set({ along: now.along, up: now.up });
    const { x, high } = one.own;
    const [cx, cy] = spot(0, [x * CM, -high * CM]);
    const lean = (RAMP * Math.PI) / 180;
    const swing = (GENTLE * Math.PI) / 180; // it brakes, so its string hangs a little forwards
    const down = FLOOR - (this.end[0] - cx) * Math.tan(lean) - 3 - cy; // straight below it
    this.string.set(0, 0, down / (Math.cos(swing) - Math.sin(swing) * Math.tan(lean)));
    this.hanging.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${-GENTLE})`);
    const goal = centreOf(state.along, state.up);
    put(this.names[0], 400, 60, words.tipsAt.replace("{n}", show(tips(HALF - goal.x, goal.high), 0)));
    put(this.names[1], 0, 0, "");
    put(this.angle, this.end[0] - 90, FLOOR + 78, `${RAMP}°`, "end");
  }
}
