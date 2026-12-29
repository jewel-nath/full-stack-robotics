// Build: a ruler on a pencil on a kitchen scale is a shaft on two bearings, for a finger is the second one. Then a stick in two holes, near each other and far apart, and a real bearing.

import { fromEnd } from "../drawing/bearing.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { finger } from "../drawing/hand.js";
import { kitchenScale, ruler } from "../drawing/parts.js";
import { BEARINGS, BOX, LEVER, boxSwing, rolling, show, shows } from "./carry.js";

const [X, SCALE, HIGH, CM] = [400, 560, 150, 21]; // the middle of the scale, y of its plate, how high the mug stands on it, and a centimetre along the ruler
const [HOLE, LEVEL, BIG] = [470, 280, 27]; // the outer wall of the box, y of the stick, and a centimetre there

const mug = () => svg("g", {}, svg("path", { class: "mug-handle", d: `M52 ${-HIGH * 0.72}h26q16 0 16 16v36q0 16 -16 16h-22` }), svg("path", { class: "mug", d: `M-50 ${-HIGH}H50L58 0H-58Z` }));
const pencilEnd = () => svg("path", { class: "pencil-end", d: "M0 -10L9 -5V5L0 10L-9 5V-5Z" });
const soap = () => svg("rect", { class: "soap", x: -46, y: -36, width: 92, height: 36, rx: 12 });
const eraser = () => svg("g", {}, svg("rect", { class: "plastic", x: -52, y: -40, width: 104, height: 44, rx: 8 }), svg("rect", { class: "soap", x: -10, y: -40, width: 62, height: 44, rx: 4 }));
const moved = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);

export class Bench {
  now = { ruled: 0, thing: 0, press: 0, left: LEVER.far, lean: 0, wide: BOX.near, stick: 0, clock: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.lever = this.scales();
    this.box = this.walls();
    const { n608 } = BEARINGS;
    this.real = fromEnd(n608, 19, { shaft: false });
    this.bearing = moved([this.real.node, text(0, 290, n608.name, { class: "bearing-name" })], 400, 300);
    this.rolling = rolling(n608);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.lever, this.box, this.bearing);
  }

  things(kit) {
    const own = kitchenScale();
    const { n608 } = BEARINGS;
    const small = fromEnd(n608, 5, { shaft: false });
    small.turn(0, 0.2, 0);
    const drawings = {
      scale: moved([moved(mug(), 0, 0, 0.62), own.node], 0, -12, 0.8), rule: [moved(ruler(12, CM), -126, 10), moved(svg("path", { class: "pencil-end", d: "M-90 34H60L96 43L60 52H-90Z" }), 0, 4)], thing: moved(soap(), 0, 34, 1.2),
      box: [svg("path", { class: "stick-body", d: "M-120 -8H120V2H-120Z" }), svg("rect", { class: "pages", x: -84, y: -40, width: 168, height: 84, rx: 3 })], eraser: moved(eraser(), 0, 34), bearing: moved(small.node, 0, 0),
    };
    return svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => moved([drawings[name], text(0, 96, what, { class: "kit-name" }), text(0, 128, job, { class: "kit-job" })].flat(), n % 2 ? 602 : 200, 96 + Math.floor(n / 2) * 224)));
  }

  /** The scale with the mug and the pencil, the ruler across it, the thing on its right, and a finger that presses on its left. */
  scales() {
    this.reads = kitchenScale();
    const top = SCALE - HIGH - 20;
    this.ruled = moved([moved(ruler(30, CM), -15 * CM, 0)], X, top);
    this.stood = svg("g", {}, moved(mug(), X, SCALE), moved(pencilEnd(), X, SCALE - HIGH - 10));
    this.load = moved(soap(), 0, 0);
    this.hand = svg("g", {}, svg("g", { transform: "rotate(180)" }, finger()));
    this.far = [distance(), distance()];
    this.top = top;
    return svg("g", {}, svg("rect", { class: "wood", x: -900, y: SCALE + kitchenScale.HIGH, width: 2600, height: 24 }), moved(this.reads.node, X, SCALE), this.stood, this.ruled, this.load, this.hand, this.far.map((one) => one.node));
  }

  /** A box cut open, with a stick through two of its walls. */
  walls() {
    this.card = svg("path", { class: "pages" });
    this.stick = svg("rect", { class: "stick-body", y: -6, height: 12, rx: 3 });
    this.turned = svg("g", {}, this.stick);
    [this.apart, this.out, this.tall] = [distance(), distance(), height()];
    this.says = text(0, 0, "", { class: "beside-word" });
    return svg("g", {}, this.turned, this.card, this.apart.node, this.out.node, this.tall.node, this.says);
  }

  open(index) {
    this.index = index;
    const { now } = this;
    [this.kit, this.lever, this.box, this.bearing].forEach((one, n) => (one.style.display = [index === 0, index === 1 || index === 2, index === 3 || index === 4, index === 5][n] ? "" : "none"));
    if (index === 2) Object.assign(now, { ruled: 1, thing: 1, press: 1, left: LEVER.far });
    if (index === 4) Object.assign(now, { wide: BOX.near, stick: 1 });
    now.clock = 0;
  }

  update(seconds) {
    this.now.clock += seconds;
    if (this.index === 1 || this.index === 2) this.weigh(seconds);
    if (this.index === 3 || this.index === 4) this.wobble(seconds);
    if (this.index === 5) this.spin();
  }

  weigh(seconds) {
    const { now, state, index, names, top } = this;
    const { ticks, thing, told } = state;
    const second = index === 2;
    const go = (name, goal) => (now[name] = follow(now[name], goal, seconds * 5));
    go("ruled", second || ticks >= 3 ? 1 : 0);
    go("thing", second || ticks >= 4 ? 1 : 0);
    go("press", second || ticks >= 4 ? 1 : 0);
    go("left", second ? LEVER.near : LEVER.far);
    this.stood.style.opacity = second || ticks >= 2 ? 1 : 0;
    this.ruled.style.opacity = now.ruled;
    this.ruled.setAttribute("transform", `translate(${X} ${top - 80 * (1 - now.ruled)})`);
    const alone = !second && ticks < 2; // the thing is weighed by itself first
    const [x, y] = alone ? [X, SCALE] : [X + LEVER.out * CM, top - 18 - 120 * (1 - now.thing)];
    this.load.setAttribute("transform", `translate(${x} ${y})`);
    this.load.style.opacity = alone ? 1 : now.thing;
    this.hand.setAttribute("transform", `translate(${(X - now.left * CM).toFixed(1)} ${top - 18 - 90 * (1 - now.press)})`);
    this.hand.style.opacity = now.press;
    const shown = alone ? thing : second ? (told ? shows(thing, LEVER.near) : null) : ticks >= 4 ? shows(thing, LEVER.far) : ticks === 2 ? null : 0;
    this.reads.show(shown === null ? "? g" : `${show(shown, 0)} g`);
    const both = now.thing > 0.6;
    const left = second ? LEVER.near : LEVER.far;
    this.far[0].set(X - now.left * CM, both ? X : X - now.left * CM, top - 64, both ? names.cm.replace("{n}", left) : "");
    this.far[1].set(X, both ? X + LEVER.out * CM : X, top - 64, both ? names.cm.replace("{n}", LEVER.out) : "");
  }

  wobble(seconds) {
    const { now, state, index, names } = this;
    const second = index === 4;
    now.wide = follow(now.wide, second ? BOX.far : BOX.near, seconds * 5);
    now.stick = follow(now.stick, second || state.ticks >= 2 ? 1 : 0, seconds * 5);
    const away = HOLE - now.wide * BIG;
    const gap = 12;
    this.card.setAttribute("d", [away, HOLE].map((x) => [[LEVEL - 130, LEVEL - gap], [LEVEL + gap, LEVEL + 130]].map(([from, to]) => `M${x - 4} ${from}H${x + 4}V${to}H${x - 4}Z`).join("")).join("") + `M${away - 4} ${LEVEL - 138}H${HOLE + 4}v8H${away - 4}ZM${away - 4} ${LEVEL + 130}H${HOLE + 4}v8H${away - 4}Z`);
    const whole = second ? boxSwing(state.first) : state.first; // mm that the tip goes, drawn true to size with the centimetres
    const half = (whole / 10) * (BIG / 2);
    const swings = second ? state.told : state.ticks >= 2;
    const sway = swings ? Math.sin(now.clock * 2.6) : 0;
    const room = half / (1 + (2 * BOX.out) / (second ? BOX.far : BOX.near));
    const lean = Math.atan2(half - room, BOX.out * BIG);
    this.stick.setAttribute("x", (-now.wide * BIG - 40).toFixed(1));
    this.stick.setAttribute("width", (now.wide * BIG + 40 + BOX.out * BIG).toFixed(1));
    this.turned.setAttribute("transform", `translate(${HOLE} ${(LEVEL + sway * room).toFixed(2)}) rotate(${((sway * lean * 180) / Math.PI).toFixed(3)})`);
    this.turned.style.opacity = now.stick;
    this.apart.set(away, HOLE, LEVEL + 200, names.cm.replace("{n}", second ? BOX.far : BOX.near));
    this.out.set(HOLE, HOLE + BOX.out * BIG, LEVEL + 200, names.cm.replace("{n}", BOX.out));
    this.tall.set(LEVEL - (swings ? half + 6 : 0), LEVEL + (swings ? half + 6 : 0), HOLE + BOX.out * BIG + 26, "");
    put(this.says, HOLE + BOX.out * BIG, LEVEL - half - 34, second ? (swings ? `${show(whole)} mm` : "? mm") : swings ? `${state.first} mm` : "");
  }

  spin() {
    const angle = this.now.clock * 2;
    this.real.turn(angle, angle * this.rolling.cage, angle * this.rolling.ball);
  }
}
