// The robot that stands still, cut free: on a floor, with a rope at its middle, and on a slope. An arrow that pushes ends at the thing that it pushes.

import { ROUND_ROBOT, cutting, force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, centre } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { robot } from "../drawing/robot.js";
import { PULL, ROBOT, SHAPE, held, parked, show } from "./free.js";

const UNIT = 11; // units for 1 N
const GAP = 9; // between a wheel and the arrow that pushes it
const SCENES = { // where the robot is, how large, and whether it is cut free from the beginning
  "learn-1": { x: 400, y: 400, size: 1.7 },
  "learn-4": { x: 400, y: 400, size: 1.7 },
  "learn-7": { x: 300, y: 432, size: 1.55, cut: true },
  "learn-11": { x: 0, y: 0, size: 1.35, cut: true },
};
const FOOT = [150, 520]; // of the slope
const [LONG, ALONG] = [580, 330]; // units of the slope, and from its foot to the robot
const CHAIN = 7; // units for 1 N where the arrows stand head to tail
const radians = (degrees) => (degrees * Math.PI) / 180;

export class Stand {
  now = { cut: 0, slant: 30, slope: 20, side: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.floor = svg("g", {}, svg("rect", { class: "wood", x: -900, y: 0, width: 2600, height: 30 }), svg("path", { class: "wood-lines", d: Array.from({ length: 13 }, (_, n) => `M${-900 + n * 200} 0v30`).join("") }));
    this.ramp = svg("path", { class: "wood" });
    this.robot = robot();
    this.line = cutting(ROUND_ROBOT);
    this.slab = cutting("M34 -10H766Q776 -10 776 0V32Q776 42 766 42H34Q24 42 24 32V0Q24 -10 34 -10Z");
    this.body = svg("g", {}, this.robot.node);
    this.own = svg("g", {}, this.body, svg("g", { transform: `translate(${SHAPE.middle} ${-SHAPE.high}) scale(0.75)` }, centre()), this.line.node);
    this.hand = pushing();
    this.rope = svg("path", { class: "pull-rope" });
    this.pull = svg("g", {}, this.rope, this.hand);
    [this.weight, this.rear, this.front, this.press, this.pressed, this.friction, this.grip, this.tug] = ["load", "push", "push", "hold", "hold", "push", "push", "own"].map(force);
    this.chain = ["load", "own", "push", "push"].map(arrow);
    [this.above, this.below, this.around] = ["pull-name", "pull-name", "around-name"].map((name) => text(0, 0, "", { class: name }));
    this.node = svg("svg", { class: "stand-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.ramp, this.pull, this.own, this.slab.node, [this.weight, this.rear, this.front, this.press, this.pressed, this.friction, this.grip, this.tug, ...this.chain].map((one) => one.node), this.above, this.below, this.around);
  }

  open(key) {
    this.scene = SCENES[key];
    this.key = key;
    const [ropes, climbs] = [key === "learn-7", key === "learn-11"];
    Object.assign(this, { ropes, climbs });
    for (const [node, on] of [[this.floor, !climbs], [this.ramp, climbs], [this.pull, ropes]]) node.style.display = on ? "" : "none";
    Object.assign(this.now, { cut: this.scene.cut ? 1 : 0, slant: this.state.slant, slope: this.state.slope });
    for (const one of [this.weight, this.rear, this.front, this.press, this.pressed, this.friction, this.grip, this.tug]) one.none();
    for (const one of this.chain) one.set(0, 0, 0, 0);
    for (const one of [this.above, this.below, this.around]) put(one, 0, 0, "");
    this.slab.set(0);
    const { x, y, size } = this.scene;
    this.floor.setAttribute("transform", `translate(0 ${y})`);
    this.slab.node.setAttribute("transform", `translate(0 ${y})`);
    this.own.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    this.own.style.opacity = 1;
  }

  update(seconds) {
    const { now, state, key } = this;
    now.slant = follow(now.slant, state.slant, seconds * 6);
    now.slope = follow(now.slope, state.slope, seconds * 6);
    if (key === "learn-1") now.cut = state.cut ? Math.min(1, now.cut + seconds / 1.5) : 0;
    if (key === "learn-4") this.whose();
    else if (this.climbs) this.park();
    else this.stand(seconds);
  }

  /** How strong the arrows are: they come in when the line is closed. */
  get grown() {
    return Math.min(1, Math.max(0, (this.now.cut - 0.94) / 0.06));
  }

  fade(cut) {
    this.floor.style.opacity = 1 - 0.78 * cut;
    this.ramp.style.opacity = 1 - 0.62 * cut;
    this.pull.style.opacity = 1 - 0.45 * cut;
    this.body.style.opacity = 1 - 0.55 * cut;
  }

  /** Where a place of the robot is in the picture. */
  at(along, high) {
    const { x, y, size } = this.scene;
    return [x + along * size, y - high * size];
  }

  stand(seconds) {
    const { now, scene, words, ropes } = this;
    this.line.set(now.cut);
    this.fade(now.cut);
    this.shown = now.cut < 1 ? 0 : follow(this.shown ?? 0, 1, seconds * 5);
    const all = ropes ? 1 : this.shown;
    const hook = this.at(...SHAPE.hook);
    const { floor, front, rear, friction } = held(now.slant, ropes ? PULL : 0);
    const goal = held(this.state.slant, ropes ? PULL : 0);
    const [middle, back, ahead] = [this.at(SHAPE.middle, SHAPE.high), this.at(SHAPE.rear, 0), this.at(SHAPE.front, 0)];
    const long = ROBOT * UNIT * all;
    this.weight.set(...middle, 0, long, `${words.weight} ${ROBOT} N`, ropes ? [ahead[0] - 12, middle[1] + long + 44, "end"] : [middle[0], middle[1] + long + 72]);
    const up = (one, [x, y], newtons, says, side) => one.set(x, y + GAP + newtons * UNIT * all, 0, -newtons * UNIT * all, says, [x + side * 20, y + 76, side < 0 ? "end" : "start"]);
    up(this.rear, back, rear, ropes ? "" : `${words.floor} ${show(rear)} N`, -1);
    up(this.front, ahead, front, ropes ? words.all.replace("{what}", words.floor).replace("{n}", show(goal.floor)) : `${words.floor} ${show(front)} N`, 1);
    if (!ropes) return;
    const lean = radians(now.slant);
    const [dx, dy] = [Math.cos(lean), -Math.sin(lean)];
    const end = [hook[0] + 122 * dx, hook[1] + 122 * dy];
    this.rope.setAttribute("d", `M${hook.join(" ")}L${end.join(" ")}`);
    this.hand.setAttribute("transform", `translate(${end.join(" ")}) rotate(${-90 - now.slant})`);
    this.tug.set(...hook, PULL * UNIT * dx, PULL * UNIT * dy, `${words.rope} ${PULL} N`, [hook[0] + 60 * dx + 14, hook[1] + 60 * dy + 52, "start"]);
    this.brake([back, ahead], [rear / floor, front / floor], friction, [-1, 0], `${words.friction} ${show(goal.friction)} N`, [back[0] - 14, back[1] + 68, "end"]);
    const [x, y] = [668, 96];
    const to = [x + PULL * CHAIN * dx, y + ROBOT * CHAIN + PULL * CHAIN * dy];
    this.chain[0].set(x, y, 0, ROBOT * CHAIN);
    this.chain[1].set(x, y + ROBOT * CHAIN, to[0] - x, to[1] - y - ROBOT * CHAIN);
    this.chain[2].set(...to, 0, -floor * CHAIN);
    this.chain[3].set(to[0], to[1] - floor * CHAIN, -friction * CHAIN, 0);
    put(this.around, 736, 62, words.around, "end");
  }

  /** Friction at both wheels: each holds as much of it as it carries of the load. It has one name for both. */
  brake(places, shares, friction, [dx, dy], says, spot) {
    [this.grip, this.friction].forEach((one, n) => {
      const long = friction * shares[n] * UNIT;
      one.set(places[n][0] + dx * 5, places[n][1] + dy * 5 - 3, dx * long, dy * long, n ? says : "", spot);
    });
  }

  /** The two pushes between the robot and the floor, and which of them belongs to whom. */
  whose() {
    const { state: { whose }, words, now } = this;
    const [own, ground] = [whose === "robot", whose === "ground"];
    this.line.set(own ? 1 : 0);
    this.slab.set(ground ? 1 : 0);
    this.fade(0);
    this.floor.style.opacity = own ? 0.22 : 1;
    this.own.style.opacity = ground ? 0.3 : 1;
    this.body.style.opacity = own ? 0.45 : 0.6;
    const [middle, back, ahead] = [this.at(SHAPE.middle, SHAPE.high), this.at(SHAPE.rear, 0), this.at(SHAPE.front, 0)];
    const half = (ROBOT / 2) * UNIT;
    [[this.rear, back], [this.front, ahead]].forEach(([one, [x, y]]) => (ground ? one.none() : one.set(x, y + (own ? GAP : 40) + half, 0, -half + (own ? 0 : 6))));
    [[this.press, back], [this.pressed, ahead]].forEach(([one, [x, y]]) => (own ? one.none() : one.set(x, y - half - (ground ? 14 : 6), 0, half)));
    if (own) this.weight.set(...middle, 0, ROBOT * UNIT, `${words.weight} ${ROBOT} N`, [middle[0], middle[1] + ROBOT * UNIT + 72]);
    else this.weight.none();
    put(this.above, 400, 150, own ? "" : `${words.robot} → ${words.floor}: 2 × ${ROBOT / 2} N`);
    put(this.below, 400, own ? 656 : 612, ground ? "" : `${words.floor} → ${words.robot}: 2 × ${ROBOT / 2} N`);
    now.cut = own || ground ? 1 : 0;
  }

  park() {
    const { now: { slope }, state, scene: { size }, words } = this;
    const [fx, fy] = FOOT;
    const lean = radians(slope);
    const at = (far, high) => [fx + far * Math.cos(lean) - high * Math.sin(lean), fy - far * Math.sin(lean) - high * Math.cos(lean)];
    const spot = (along, high) => at(ALONG + along * size, high * size);
    const top = at(LONG, 0);
    this.ramp.setAttribute("d", `M${fx} ${fy}H${top[0]}V${top[1]}Z`);
    this.own.setAttribute("transform", `translate(${at(ALONG, 0).join(" ")}) rotate(${-slope}) scale(${size})`);
    this.line.set(1);
    this.fade(1);
    const { front, rear, floor, friction } = parked(slope);
    const goal = parked(state.slope);
    const out = [Math.sin(lean), Math.cos(lean)]; // straight into the slope
    const middle = spot(SHAPE.middle, SHAPE.high);
    const down = ROBOT * UNIT;
    this.weight.set(...middle, 0, down, `${words.weight} ${ROBOT} N`, slope < 3 ? [middle[0], middle[1] + down + 44] : slope < 22 ? [middle[0] + 24, middle[1] + down - 24, "start"] : [middle[0] - 16, middle[1] + down + 6, "end"]); // where no other arrow is
    const push = (one, along, newtons, says) => {
      const [x, y] = spot(along, 0);
      const [tail, tip] = [GAP + newtons * UNIT, GAP].map((far) => [x + out[0] * far, y + out[1] * far]);
      one.set(...tail, tip[0] - tail[0], tip[1] - tail[1], says, slope < 3 ? [tail[0] - 16, tail[1] - 30, "end"] : [tail[0] + 14, tail[1] + 34, "start"]);
    };
    push(this.rear, SHAPE.rear, rear, words.all.replace("{what}", words.slope).replace("{n}", show(goal.floor)));
    push(this.front, SHAPE.front, front, "");
    const y = spot(SHAPE.front + 60, 0)[1];
    this.brake([spot(SHAPE.rear, 0), spot(SHAPE.front, 0)], [rear / floor, front / floor], friction, [Math.cos(lean), -Math.sin(lean)], `${words.friction} ${show(goal.friction)} N`, [784, y - 40, "end"]);
    const [cx, cy] = [170, 100];
    const [toX, toY] = [cx - floor * CHAIN * out[0], cy + ROBOT * CHAIN - floor * CHAIN * out[1]];
    this.chain[0].set(cx, cy, 0, ROBOT * CHAIN);
    this.chain[2].set(cx, cy + ROBOT * CHAIN, toX - cx, toY - cy - ROBOT * CHAIN);
    this.chain[3].set(toX, toY, cx - toX, cy - toY);
    put(this.around, 24, 66, words.around, "start");
  }
}
