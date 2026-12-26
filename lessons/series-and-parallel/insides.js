// What a robot has inside, on the ladder: fuse and switch where there is only one way, and behind them, side by side, everything that runs by itself.
// The same with four motors for the question how much its wire has to bear, and with three places for a fuse. What a screen has stands in SCENES.

import { say, svg, text, tint } from "../drawing/draw.js";
import { Fork } from "../drawing/fork.js";
import { waves } from "../drawing/heat.js";
import { ladder } from "../drawing/ladder.js";
import { fuse } from "../drawing/multimeter.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { switchSign } from "../drawing/symbols.js";
import { CELL, CELLS } from "./circuit.js";
import { headlight, shine } from "./robots.js";

export const SCENES = {
  "learn-8": { things: [["light", 388], ["light", 464], ["motor", 556], ["sensor", 668]], fuse: true, lever: true },
  "practice-2": { things: [["motor", 302], ["motor", 424], ["motor", 546], ["motor", 668]], asks: true },
  "practice-3": { things: [["light", 450], ["light", 600]], lever: true, places: true },
};

const [LEFT, TOP, BOTTOM, FOOT, STEP] = [132, 62, 648, 604, 122]; // the loop and the battery, as in the main picture
const LEVEL = 355; // y of the middle of each thing
const HALF = { light: 36, motor: 50, sensor: 44 }; // of a thing, from its middle to the wire above it
const PART = { light: 1, motor: 2, sensor: 1 }; // how much of the current each takes. Only to be seen, not to scale
const EACH = 0.7; // beads a second for one such part
const [FUSE, LEVER] = [[176, 84], [296, 68]]; // x and length of the fuse and of the switch in the upper wire
const TAKEN = 24; // how far a thing that was taken out stands aside
const RING = 226; // x of the ring that says what the battery's wire bears

const SPOTS = [[215, TOP, 0], [450, 190, 90], [250, LEVEL, 90]]; // the three places for the fuse, and how it lies there
const CONTACT = [[600, 150], [700, 150], [700, 560], [600, 560]]; // where the two wires of the right light touch
const RUSH = 11; // beads a second in a short
/** What happens after the fuse was put in a place: from which second on. `melts` is when it has got too much, `short` when the two wires touch. */
const EVENTS = [{ short: 1.2, melts: 2.2 }, { short: 1.2, melts: Infinity }, { short: 2.6, melts: 0.7 }];

export class Insides {
  out = new Set(); // the things that were taken out, by their number, and "fuse" and "switch" when they cut the way
  chosen = null; // the place where the only fuse was put
  time = 0; // s since then

  constructor(words, hear) {
    this.words = words;
    this.hear = hear;
    this.battery = ladder({ x: LEFT, foot: FOOT, step: STEP, count: CELLS, each: CELL });
    this.battery.show(CELLS, true);
    const wire = () => svg("path", { class: "wire" });
    Object.assign(this, { before: wire(), between: wire(), high: wire(), low: wire(), contact: wire(), bypass: wire() }); // before the fuse, between it and the switch, and behind both; then the wire back
    this.branches = svg("g", {});
    this.things = svg("g", {});
    this.names = svg("g", {});
    this.fuse = svg("g", { class: "in-way" }, place(fuse(FUSE[1], 34), FUSE[0], TOP));
    this.lever = svg("g", { class: "in-way" }, svg("path", { class: "gap", d: `M${LEVER[0] + 12} ${TOP}H${LEVER[0] + LEVER[1] - 12}` }), place((this.sign = switchSign(LEVER[1], words.switch)), LEVER[0], TOP));
    this.sign.addEventListener("click", () => hear("switch"));
    this.fuse.addEventListener("click", () => hear("fuse"));
    this.flow = new Fork();
    this.ring = svg("circle", { class: "tag-ring", cx: RING, cy: TOP, r: 18 });
    this.asked = text(RING, 130, "", { class: "amps" });
    this.spots = SPOTS.map(([x, y], n) => svg("g", { class: "fuse-spot" }, svg("circle", { class: "spot-face", cx: x, cy: y, r: 21 }), text(x, y + 10, String(n + 1))));
    this.only = SPOTS.map(([x, y, turn]) => svg("g", {}, place(place(fuse(76, 32), -38, 0), x, y, turn)));
    this.spark = svg("g", { class: "spark" }, svg("path", { d: "M700 318L712 344L738 334L722 356L742 374L714 370L706 398L694 370L664 378L680 356L662 336L690 344Z" }), text(712, 440, words.short, { "text-anchor": "start" }));
    this.steam = [212, 360, 510].map((x) => ({ x, ...waves({ count: 2, gap: 34 }) }));
    this.node = svg("svg", { class: "insides", viewBox: "0 0 800 700", role: "group" }, shine(), this.bypass, this.before, this.between, this.high, this.low, this.branches, this.contact, this.battery.node, this.flow.node,
      this.things, this.fuse, this.lever, this.names, this.ring, this.asked, this.only, this.spots, this.spark, this.steam.map(({ node, x }) => svg("g", { transform: `translate(${x} ${BOTTOM - 14})` }, node)));
  }

  open(key) {
    this.scene = SCENES[key];
    this.out.clear();
    Object.assign(this, { chosen: null, time: 0, told: false });
    const { things, fuse: whole, lever, asks, places } = this.scene;
    const { words } = this;
    this.all = things.map(([kind, x], n) => ({ kind, x, ...THINGS[kind](x, () => this.hear(n)) }));
    this.things.replaceChildren(...this.all.map((one) => one.node));
    this.wires = things.map(([kind, x]) => [svg("path", { class: "wire", d: `M${x} ${TOP}V${LEVEL - HALF[kind]}` }), svg("path", { class: "wire", d: `M${x} ${LEVEL + HALF[kind]}V${BOTTOM}` })]);
    this.branches.replaceChildren(...this.wires.flat());
    const above = (x, what) => text(x, TOP - 24, what);
    const below = ([x, long], what) => text(x + long / 2, TOP + 56, what);
    const rated = asks ? things.map(([, x]) => text(x + 14, LEVEL + 96, "0.5 A", { class: "takes", "text-anchor": "start" })) : [];
    const lights = things.filter(([kind]) => kind === "light");
    const own = places ? [] : [...things.filter(([kind]) => kind !== "light").map(([kind, x]) => above(x, words[kind])), ...(lights.length ? [above((lights[0][1] + lights.at(-1)[1]) / 2, words.lights)] : [])];
    this.names.replaceChildren(...own, ...rated, ...(whole ? [below(FUSE, words.fuse)] : []), ...(lever ? [below(LEVER, words.switch)] : []));
    for (const [node, on] of [[this.fuse, whole], [this.lever, lever], [this.ring, asks]]) node.classList.toggle("away", !on);
  }

  /** Puts the only fuse in one of the three places. Then one sees what comes of it. */
  put(n) {
    this.chosen = n;
    this.time = 0;
  }

  /** Whether the current rushes through the place where two wires touch, whether the fuse has melted, and whether it joins + and − itself. */
  get events() {
    if (this.chosen === null) return {};
    const { short, melts } = EVENTS[this.chosen];
    const [melted, touch] = [this.time >= melts, this.time >= short];
    return { melted, touch, dead: melted && this.chosen === 0, bridge: this.chosen === 2 && !melted };
  }

  update(seconds) {
    const { out, scene, all } = this;
    this.time += seconds;
    const { melted, touch, dead, bridge } = this.events;
    const rush = bridge || (touch && !dead);
    const [cutFirst, cutSecond] = [out.has("fuse") || dead, out.has("switch")];
    const alive = !cutFirst && !cutSecond && !rush; // whether the things get their volts
    const runs = all.map((_, n) => alive && !out.has(n) && !(melted && this.chosen === 1 && n === 0));
    this.paint(cutFirst, cutSecond, rush, touch);
    all.forEach((one, n) => {
      one.node.setAttribute("transform", `translate(${out.has(n) ? TAKEN : 0} 0)`);
      one.node.classList.toggle("taken", out.has(n));
      one.run(runs[n], seconds);
    });
    this.fuse.classList.toggle("blown", out.has("fuse"));
    this.sign.setAttribute("aria-checked", !out.has("switch"));
    this.lever.classList.toggle("open", out.has("switch"));
    this.spots.forEach((one, n) => one.classList.toggle("away", !scene.places || n === this.chosen));
    this.only.forEach((one, n) => {
      one.classList.toggle("away", !scene.places || n !== this.chosen);
      one.classList.toggle("blown", Boolean(melted));
    });
    this.spark.classList.toggle("away", !touch);
    this.spark.classList.toggle("calm", !rush);
    say(this.asked, scene.asks ? (this.told ? "2 A" : "? A") : "");
    this.node.classList.toggle("hot", rush);
    for (const one of this.steam) one.move(rush ? 2 : 0, seconds);
    this.run(runs, rush, bridge, seconds);
  }

  /** Every wire in the colour of its voltage, or red where far too much flows. */
  paint(cutFirst, cutSecond, rush, touch) {
    const { all, scene } = this;
    const last = all.at(-1).x;
    const [fuseEnd, leverEnd] = [scene.places ? SPOTS[0][0] : FUSE[0] + FUSE[1] / 2, scene.lever ? LEVER[0] + LEVER[1] : RING];
    const set = (wire, d, volts, much = rush) => {
      wire.setAttribute("d", d);
      wire.style.stroke = much ? "var(--danger)" : tint(volts);
    };
    const behind = Number(!cutFirst && !cutSecond);
    const { bridge } = this.events;
    set(this.before, `M${LEFT} ${FOOT - CELLS * STEP}V${TOP}H${fuseEnd}`, 1);
    set(this.between, `M${fuseEnd} ${TOP}H${scene.lever ? LEVER[0] : leverEnd}`, Number(!cutFirst), rush);
    set(this.high, `M${leverEnd} ${TOP}H${last}`, behind, rush && !bridge);
    set(this.low, `M${last} ${BOTTOM}H${LEFT}V${FOOT}`, 0);
    const [x] = SPOTS[2];
    set(this.bypass, this.chosen === 2 ? `M${x} ${TOP}V${LEVEL - 36}M${x} ${LEVEL + 36}V${BOTTOM}` : scene.places ? `M${x} ${TOP}V${BOTTOM}` : "", 1, bridge);
    if (!bridge) this.bypass.style.stroke = "var(--loose)";
    this.bypass.classList.toggle("only-thought-of", this.chosen !== 2);
    set(this.contact, touch ? `M${CONTACT.map((one) => one.join(" ")).join("L")}` : "", 1);
    if (!rush) this.contact.style.stroke = "var(--loose)";
    this.wires.forEach(([up, down], n) => {
      const carries = rush && !bridge && n === 1; // the wires of the right light lead to the place where they touch
      up.style.stroke = carries ? "var(--danger)" : tint(rush ? 0 : behind);
      down.style.stroke = carries ? "var(--danger)" : tint(0);
    });
  }

  run(runs, rush, bridge, seconds) {
    const { all, flow } = this;
    const first = all[0].x;
    const battery = [[LEFT, BOTTOM], [LEFT, TOP]];
    if (rush) { // everything goes the easy way
      const [x] = SPOTS[2];
      const end = bridge ? x : CONTACT[0][0];
      const [[, from], [aside], , [, to]] = CONTACT;
      flow.lay([[end, BOTTOM], ...battery, [end, TOP]], [bridge ? [[x, TOP], [x, BOTTOM]] : [[end, TOP], [end, from], [aside, from], [aside, to], [end, to], [end, BOTTOM]]], [1]);
      return flow.move(RUSH * seconds);
    }
    const parts = all.map(({ kind }, n) => (runs[n] ? PART[kind] : 0));
    const corners = all.map(({ x, kind }) => [[first, TOP], [x, TOP], [x, LEVEL - HALF[kind]], [x, LEVEL + HALF[kind]], [x, BOTTOM], [first, BOTTOM]]);
    flow.lay([[first, BOTTOM], ...battery, [first, TOP]], corners, parts, corners.map(() => [2, 3]));
    return flow.move(parts.reduce((a, b) => a + b, 0) * EACH * seconds);
  }
}

// ---- what a robot has. Each runs or stands still, and can be taken out by a press ----

const THINGS = {
  light(x, press) {
    const one = headlight(x, LEVEL, press, HALF.light);
    return { node: svg("g", {}, one.glow, one.node), run: (on, seconds) => one.show(true, on ? 1 : 0, seconds) };
  },
  motor(x, press) {
    const one = wheel(HALF.motor);
    let angle = 0;
    const node = svg("g", { class: "lamp" }, place(one.node, x, LEVEL));
    node.addEventListener("click", press);
    return {
      node,
      run(on, seconds) {
        if (on) angle += seconds * 2.4;
        one.turn(angle);
      },
    };
  },
  sensor(x, press) {
    const dot = svg("circle", { class: "sensor-dot", cx: x, cy: LEVEL - 26, r: 7 });
    const node = svg("g", { class: "lamp sensor" }, svg("rect", { class: "sensor-body", x: x - 37, y: LEVEL - HALF.sensor, width: 74, height: 2 * HALF.sensor, rx: 9 }), [-17, 17].map((at) => svg("circle", { class: "sensor-eye", cx: x + at, cy: LEVEL + 10, r: 13 })), dot);
    node.addEventListener("click", press);
    return { node, run: (on) => dot.classList.toggle("on", on) };
  },
};
