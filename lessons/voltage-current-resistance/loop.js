// The flat picture: one loop from the battery's + to its −. On the left every cell lifts the voltage a step, on the right something takes it
// down again, and the colour shows it all the way. What else is there depends on the screen: see SCENES. A screen shows no number, sign or name
// before it has been explained.

import { Fade, Flow, pace, pressable, put, say, svg, text, tint } from "../drawing/draw.js";
import { glass, ladder } from "../drawing/ladder.js";
import { table, tag } from "../drawing/notes.js";
import { led, meter, place, probe } from "../drawing/parts.js";
import { switchSign, zigzag } from "../drawing/symbols.js";
import { CELL, CELLS, FULL, LED, PACE, SERVO, TOO_MUCH, digits, shown } from "./circuit.js";
import { far, night } from "./scenery.js";

const SCENES = {
  "learn-0": { led: true, lever: true, night: true, names: ["battery", "switch", "led"] },
  "learn-1": { lever: true, names: ["battery", "switch", "resistor", "later", "instead"] },
  "learn-2": { lever: true, names: ["battery", "resistor", "later"] },
  "learn-3": { lever: true, names: ["resistor", "later", "gets", "gives"] },
  "learn-4": { lever: true, names: ["resistor", "later"], volts: "all", sizes: "volts" },
  "learn-5": { lever: true, names: ["resistor", "later"], volts: "ends", tag: "above", rate: true, sizes: "amps" },
  "learn-6": { lever: true, volts: "ends", tag: "above", ohms: "right", sizes: "ohms" },
  "learn-7": { lever: "below", volts: "all", tag: "above", ohms: "left", falls: true }, // behind the resistor, so that both its sides keep their volts when it opens
  "learn-8": { volts: "all", tag: "above", ohms: "right", tried: true },
  "learn-9": { volts: "ends", tag: "above", ohms: "right", sum: true },
  "learn-10": { volts: "ends", tag: "above", ohms: "right", sum: true },
  "learn-11": { led: true, lever: true, night: true, volts: "ends", tag: "below", ohms: "under", shares: true },
  "learn-12": { led: true, lever: true, night: true, volts: "ends", tag: "below", shares: true },
  "learn-13": { led: true, lever: true, night: true, driving: true, volts: "ends", tag: "below", ohms: "under", shares: true },
  "practice-0": { names: ["before", "after"], volts: "ends", count: true, tag: "above", ohms: "right" }, // beads are counted at two places
  "practice-1": { volts: "ends", asking: true, tag: "above", ohms: "right" }, // ohms and current are not told before the learner has said something
  "practice-2": { led: true, volts: "ends", probing: true, ohms: "under" }, // a broken wire is looked for with a meter
  "practice-3": { far: true, volts: "ends", tag: "beside" }, // a servo at the end of a long wire
};
const PARTS = ["led", "lever", "night", "count", "probing", "far", "tag", "volts", "sizes", "tried", "sum"]; // what loop.css hides unless the screen has it

const [LEFT, RIGHT, TOP, BOTTOM] = [132, 604, 62, 648]; // the loop
const [FOOT, STEP] = [604, 122]; // y where the lowest cell stands, and from one cell to the next
const LEVER = [212, 292]; // x of the switch, in the upper or in the lower wire
const ACROSS = [352, 512]; // x of a resistor in the upper wire
const UPRIGHT = [245, 465]; // y of the resistor on the right
const LAMP = [330, 374]; // y of the LED's two legs, on the right
const CUT = [140, 182]; // y of the break, on the right
const FASTEST = 900; // units a second: faster beads would seem to stand or to run back
const GATE = 448; // x where beads are counted, in the upper and in the lower wire
const COUNTING = 2; // s that it takes to count them
const HOLD = 0.5; // s that a setting has to stand before it is written down
const TAGS = { above: [GATE, TOP, GATE, 142], below: [368, BOTTOM, 368, 560], beside: [RIGHT, 190, 462, 190] }; // where the ring is, and its box
const NAMES = {
  battery: [LEFT, 692, "middle"], switch: [252, 110, "middle"], led: [660, 440, "middle"], resistor: [RIGHT + 64, 352, "start"], later: [RIGHT + 64, 388, "start"], instead: [RIGHT - 64, 365, "end"],
  gets: [LEFT + 46, 365, "start"], gives: [RIGHT - 64, 365, "end"],
  before: [GATE, 32, "middle"], after: [GATE, 690, "middle"],
};
const OHMS = { right: [RIGHT + 64, 365, "start"], left: [RIGHT - 64, 244, "end"], under: [432, 128, "middle"] }; // where its ohms stand beside a resistor
const POINTS = [ // where the red probe can touch: its number, the bare joint, the wire there, and the probe: its tip, its turn, and how its cable hangs
  { sign: [250, 24], joint: [250, TOP], wire: `M214 ${TOP}h72`, to: [250, 70, 0, 690, 250, 620] },
  { sign: [556, 24], joint: [556, TOP], wire: `M526 ${TOP}h60`, to: [556, 70, 0, 690, 556, 600] },
  { sign: [650, 250], joint: [RIGHT, 250], wire: `M${RIGHT} 214v72`, to: [596, 250, 45, 590, 474, 430] },
  { sign: [650, 470], joint: [RIGHT, 470], wire: `M${RIGHT} 434v72`, to: [596, 470, 45, 590, 440, 650] },
];
const HANGING = [528, 330, 20, 640, 480, 560];
const METER = [276, 196];
const LEADS = { black: METER[0] + 94, red: METER[0] + 148, y: METER[1] + 322 }; // where the meter's leads come out: at its lower edge, because its holes are for building

const RISE = `M${LEFT} ${FOOT}V${TOP}`; // up through the battery
const HOME = `V${BOTTOM}H${LEFT}V${FOOT}`; // back to its foot

/** How far the zigzag swings: more ohms, a longer way. */
const swing = (ohms) => Math.max(2, Math.min(42, 26 * Math.log10(Math.max(ohms, 1) / 30)));
/** Ohms as they stand beside a resistor: 300 Ω, and 0.333 Ω for an answer that went wrong. */
const written = (ohms) => `${Number(ohms.toPrecision(3))} Ω`;

export class Loop {
  touched = new Set(); // points that the red probe has been at
  kept = []; // what was tried with the sliders, a row of the table each
  sought = "I"; // what the sum in the picture works out: "I", "V" or "R"
  point = null; // where it is now
  reach = [...HANGING];

  /** `press()` hears the switch, `touch(n)` a point of the wire. */
  constructor(words, circuit, { press, touch }) {
    Object.assign(this, { words, circuit });
    this.wires = Array.from({ length: 5 }, () => svg("path", { class: "wire" })); // each has the voltage of one step of circuit.state.levels
    this.patch = svg("path", { class: "wire patch", d: `M${RIGHT} ${CUT[0]}V${CUT[1]}` }); // over the break, until it is found
    this.upright = new Fade([RIGHT, UPRIGHT[0]], [RIGHT, UPRIGHT[1]]);
    this.across = new Fade([ACROSS[0], TOP], [ACROSS[1], TOP]);
    this.inner = svg("path", { class: "inner" }); // the zigzag in the resistor
    this.flow = new Flow();
    this.lever = pressable(switchSign(LEVER[1] - LEVER[0], words.names.switch), press);
    this.leverPlace = svg("g", {}, this.lever);
    this.lamp = led();
    this.tags = [tag("first"), tag("second")];
    this.ohms = text(0, 0, "", { class: "ohms" });
    this.names = Object.entries(NAMES).map(([name, [x, y, anchor]]) => [name, text(x, y, words.names[name], { class: `name-${name}`, "text-anchor": anchor })]);
    this.night = night();
    this.battery = ladder({ x: LEFT, foot: FOOT, step: STEP, count: CELLS, each: CELL });
    this.falls = falls();
    this.sizes = Object.fromEntries(Object.entries(words.sizes).map(([name, own]) => [name, sizes(own)]));
    this.tried = table({ x: 196, y: 262, wide: 322, columns: [[50, "middle"], [160, "middle"], [271, "middle"]], line: 50, most: 6, head: words.tried });
    this.sum = sum();
    this.shares = [text((ACROSS[0] + ACROSS[1]) / 2, 31, "", { class: "share" }), text(676, 440, "", { class: "share" }), text(676, 478, "", { class: "share too-much" })]; // of the resistor, of the LED, and what is left over
    this.far = far(words.far, { left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM });
    this.meter = meter();
    this.red = probe("red");
    this.lead = svg("path", { class: "lead red" });
    const black = svg("path", { class: "lead black", d: `M${LEADS.black} ${LEADS.y}C370 590 190 430 190 511` });
    this.marks = POINTS.map(({ wire }) => svg("path", { class: "wire", d: wire })); // the colour that a touched place turns out to have
    this.points = POINTS.map(({ sign: [x, y] }, n) => pressable(svg("g", { class: "point", role: "button", "aria-label": String(n + 1) },
      svg("circle", { class: "hit", cx: x, cy: y, r: 32 }), svg("circle", { class: "point-face", cx: x, cy: y, r: 19 }), text(x, y + 9, String(n + 1))), () => touch(n)));

    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "circuit", viewBox: "0 0 800 700", role: "group" },
      this.upright.node, this.across.node, only("night", this.night.node), only("sizes", Object.values(this.sizes).map((one) => one.node)), only("tried", this.tried.node), only("sum", this.sum.node),
      glass(RIGHT - 52, 212, 104, 286, "upright"), glass(ACROSS[0], TOP - 30, ACROSS[1] - ACROSS[0], 60, "across"),
      this.wires, only("probing", this.patch, this.marks, POINTS.map(({ joint: [cx, cy] }) => svg("circle", { class: "joint", cx, cy, r: 12 })), svg("circle", { class: "found-ring", cx: RIGHT, cy: (CUT[0] + CUT[1]) / 2, r: 40 })),
      this.inner, this.battery.node, only("far", this.far.wires), this.flow.node,
      only("lever", this.leverPlace), only("led", place(this.lamp.node, RIGHT, LAMP[0])), only("far", this.far.node),
      this.tags.map((one) => one.node), this.ohms, this.names.map(([, one]) => one), this.falls.node, this.shares,
      only("probing", place(this.meter.node, ...METER), text(METER[0] + 94, METER[1] + 200, words.kit.meter[0], { class: "meter-name" }), black, place(probe("black").node, 190, BOTTOM - 8, 180), this.lead, this.red.node, this.points));
  }

  /** A screen opens: the parts that it needs come, and the wires are laid anew. */
  open(key) {
    const scene = (this.scene = SCENES[key]);
    this.touched.clear();
    Object.assign(this, { point: null, reach: [...HANGING], guess: null, counting: null, solved: false, sought: "I", kept: [], held: 0 }); // `solved`: the break is found, or what the long wire takes
    for (const part of PARTS) this.node.classList.toggle(`has-${part}`, part in scene);
    for (const [name, node] of this.names) node.classList.toggle("away", !scene.names?.includes(name));
    for (const [name, { node }] of Object.entries(this.sizes)) node.classList.toggle("away", scene.sizes !== name);
    this.falls.node.classList.toggle("away", !scene.falls);
    this.leverPlace.setAttribute("transform", `translate(${LEVER[0]} ${scene.lever === "below" ? BOTTOM : TOP})`);
    if (scene.tag) this.tags[0].put(...TAGS[scene.tag], { tall: Boolean(scene.rate || scene.count), ...(scene.sum && { wide: 212 }) });
    this.tags[1].put(GATE, BOTTOM, GATE, 538, { tall: true });
    this.lay();
  }

  /** The red probe goes to a point. */
  touch(n) {
    this.point = n;
  }

  /** Counts the beads before and after the resistor for a while, and then says how many there were. */
  count() {
    return new Promise((done) => {
      this.counting = { left: COUNTING, done };
    });
  }

  /** How many beads have passed the ring of a tag. */
  passes(n) {
    const { flow } = this;
    return flow.passed(n ? flow.long - (GATE - LEFT) - (BOTTOM - FOOT) : FOOT - TOP + (GATE - LEFT));
  }

  // ---- laying the wires ----

  lay() {
    const { scene, circuit: { cells, ohms } } = this;
    this.laid = `${cells} ${ohms}`;
    const { wires, inner = "", way } = scene.far ? this.layFar() : scene.led ? this.layLed() : this.layResistor();
    this.wires.forEach((wire, n) => wire.setAttribute("d", wires[n] ?? ""));
    this.inner.setAttribute("d", inner);
    this.node.classList.toggle("no-resistor", !inner);
    this.flow.along(way); // it begins and ends at the battery's foot, and runs up through the cells
    this.battery.show(cells, scene.volts === "all");
  }

  /** The first two wires: from the battery to the switch and from there on, or in one if there is no switch in the upper wire. */
  start(on) {
    const from = `M${LEFT} ${FOOT - this.circuit.cells * STEP}V${TOP}`;
    return this.scene.lever === true ? [`${from}H${LEVER[0]}`, `M${LEVER[1]} ${TOP}${on}`] : ["", from + on];
  }

  /** One resistor, upright on the right. */
  layResistor() {
    const on = `H${RIGHT}V${UPRIGHT[0]}`;
    const inside = zigzag(UPRIGHT[1] - UPRIGHT[0], swing(this.circuit.ohms), { down: true, teeth: 7 });
    const from = `M${RIGHT} ${UPRIGHT[1]}`;
    const home = this.scene.lever === "below" ? [`${from}V${BOTTOM}H${LEVER[1]}`, `M${LEVER[0]} ${BOTTOM}H${LEFT}V${FOOT}`] : [from + HOME];
    return { wires: [...this.start(on), ...home], inner: `M${RIGHT} ${UPRIGHT[0]}${inside}`, way: `${RISE}${on}${inside}${HOME}` };
  }

  /** An LED on the right, and perhaps a resistor in the upper wire. */
  layLed() {
    const { ohms } = this.circuit;
    const on = `H${RIGHT}V${LAMP[0]}`;
    const inside = ohms ? zigzag(ACROSS[1] - ACROSS[0], swing(ohms) / 2) : "";
    const before = this.start(ohms ? `H${ACROSS[0]}` : on);
    const [after, below] = this.scene.probing ? [`H${RIGHT}V${CUT[0]}`, `M${RIGHT} ${CUT[1]}V${LAMP[0]}`] : [on, ""];
    return {
      wires: [...before, ohms ? `M${ACROSS[1]} ${TOP}${after}` : "", below, `M${RIGHT} ${LAMP[1]}${HOME}`],
      inner: ohms ? `M${ACROSS[0]} ${TOP}${inside}` : "",
      way: `${RISE}H${ACROSS[0]}${inside}${on}${this.lamp.way}${HOME}`,
    };
  }

  /** The long, thin wires draw themselves. Here are only the two ends at the battery. */
  layFar() {
    const { out, back } = this.far;
    return { wires: [this.start("")[1], "", "", "", `M${LEFT} ${BOTTOM}V${FOOT}`], way: `${RISE}${out}V${BOTTOM}${back}V${FOOT}` };
  }

  // ---- every moment ----

  update(seconds) {
    const { circuit, scene, flow } = this;
    const { amps, levels } = circuit.state;
    if (this.laid !== `${circuit.cells} ${circuit.ohms}`) this.lay();

    const known = !scene.probing || this.solved; // while the break is looked for, only the touched places show their colour
    const colour = (n) => (levels[n] === null ? "var(--loose)" : tint(levels[n] / FULL));
    this.wires.forEach((wire, n) => (wire.style.stroke = known ? colour(n) : ""));
    this.patch.style.stroke = known ? colour(2) : "";
    this.marks.forEach((mark, n) => (mark.style.stroke = known || !this.touched.has(n) ? "none" : colour(n + 1)));
    const fade = scene.led ? this.across : this.upright;
    const whole = known && levels[1] !== null && levels[2] !== null;
    if (whole) fade.set(levels[1] / FULL, levels[2] / FULL);
    this.inner.style.stroke = whole ? fade.paint : "var(--loose)";

    flow.move(this.speed * seconds);
    flow.hole = this.gap;
    this.lever.setAttribute("aria-checked", !this.gap);

    this.shine(amps);
    this.read(amps, seconds);
    if (scene.falls) this.falls.show(levels[1], levels[2]);
    if (scene.tried) this.keep(amps, seconds);
    if (scene.sum) this.sum.show(this.sought, circuit.volts, circuit.ohms, amps);
    if (scene.far) this.far.update(this.solved, seconds);
    if (scene.probing) this.measure(levels, seconds);
    this.write(amps);
    if (scene.night) this.night.update(amps / LED.limit, scene.driving ? seconds : 0);
  }

  /** Where the switch leaves a hole in the way, if it is open. The lower one is the `cut` of the circuit. */
  get gap() {
    const { circuit, scene, flow } = this;
    const below = scene.lever === "below";
    if (!scene.lever || !(below ? circuit.cut : !circuit.closed)) return null;
    const ends = LEVER.map((x) => (below ? flow.long - (x - LEFT) - (BOTTOM - FOOT) : FOOT - TOP + x - LEFT));
    return below ? ends.reverse() : ends;
  }

  /** Units a second that the beads run. */
  get speed() {
    return this.scene.far ? pace(SERVO) : Math.min(FASTEST, this.circuit.state.amps * PACE);
  }

  /** How many beads pass in a second. */
  get rate() {
    return String(Math.round(this.circuit.state.amps * 1000) / 10);
  }

  shine(amps) {
    this.lamp.shine(this.circuit.burnt ? 0 : amps / LED.limit);
    this.lamp.burn(this.circuit.burnt);
    this.lamp.node.classList.toggle("over", amps > TOO_MUCH);
  }

  /** Whether the screen asks for something that the learner has not said yet. */
  get waiting() {
    return this.scene.asking && this.guess === null;
  }

  /** What stands beside the resistor, and how the resistor and the LED share the voltage. */
  write(amps) {
    const { scene, circuit: { ohms, volts } } = this;
    const [x, y, anchor] = OHMS[scene.ohms] ?? [0, 0, "start"];
    put(this.ohms, x, y, !scene.ohms || !ohms ? "" : this.waiting ? "? Ω" : written(ohms), anchor);
    const [sharing, rest] = [scene.shares && amps > 0, `${volts - LED.keeps} V`];
    [sharing && ohms ? rest : "", sharing ? `${LED.keeps} V` : "", sharing && !ohms ? this.words.left.replace("{n}", rest) : ""].forEach((words, n) => say(this.shares[n], words));
  }

  /** The rings on the wire, and what their boxes say. */
  read(amps, seconds) {
    const { scene, tags, counting, words } = this;
    if (!scene.tag) return;
    const each = words.each.replace("{n}", this.rate); // beads a second
    if (scene.count) {
      if (counting?.left > 0 && (counting.left -= seconds) <= 0) counting.done();
      const note = !counting ? "" : counting.left > 0 ? words.counting : each;
      tags.forEach((one, n) => {
        one.show(counting?.left <= 0 ? shown(amps) : "?", note);
        one.blink(this.passes(n));
      });
      return;
    }
    tags[0].show(scene.far ? `${SERVO} A` : this.waiting ? "?" : `${scene.sum ? "I = " : ""}${shown(amps)}`, scene.rate ? each : "");
    tags[0].node.classList.toggle("over", amps > TOO_MUCH);
    if (scene.tag === "above") tags[0].blink(this.passes(0));
  }

  /** Whether both pairs were tried: twice the voltage on the same resistor, and twice the resistance on the same battery. */
  get found() {
    const pair = (same, other) => this.kept.some((a) => this.kept.some((b) => a[same] === b[same] && parseFloat(b[other]) === 2 * parseFloat(a[other])));
    return pair(1, 0) && pair(0, 1);
  }

  /** Writes down what was tried: each setting that stands for a moment, and what flows then. */
  keep(amps, seconds) {
    const { circuit: { volts, ohms }, kept } = this;
    const own = [`${volts} V`, `${ohms} Ω`, `${digits(amps).milli} mA`];
    const at = kept.findIndex((one) => one.join() === own.join());
    this.held = own.join() === this.now ? this.held + seconds : 0;
    this.now = own.join();
    if (at < 0 && (this.held > HOLD || !kept.length)) kept.push(own);
    if (kept.length > 6) kept.shift();
    this.tried.show(kept, at);
  }

  /** The probe on its way to a point, and what the meter says when it is there. */
  measure(levels, seconds) {
    const goal = this.point === null ? HANGING : POINTS[this.point].to;
    this.reach = this.reach.map((one, n) => one + (goal[n] - one) * Math.min(1, seconds * 7));
    const [x, y, turn, low, bendX, bendY] = this.reach;
    const there = this.point !== null && Math.hypot(x - goal[0], y - goal[1]) < 4;
    if (there) this.touched.add(this.point);
    const [tailX, tailY] = [x - this.red.tail[1] * Math.sin((turn * Math.PI) / 180), y + this.red.tail[1] * Math.cos((turn * Math.PI) / 180)];
    this.red.node.setAttribute("transform", `translate(${x} ${y}) rotate(${turn})`);
    this.lead.setAttribute("d", `M${LEADS.red} ${LEADS.y}C${LEADS.red} ${low} ${bendX} ${bendY} ${tailX} ${tailY}`);
    this.meter.show(there ? (levels[this.point + 1] ?? 0).toFixed(2) : "", "V");
    this.points.forEach((one, n) => one.classList.toggle("on", n === this.point));
    this.node.classList.toggle("mended", this.solved && !this.circuit.cut);
    this.node.classList.toggle("found", this.solved);
  }
}

// ---- what is written inside the loop and beside the resistor ----

/** Sizes that one knows, with a line above them that says what they are, and perhaps a warning below. */
function sizes({ head, rows, danger = "" }) {
  const [x, y, line] = [192, 318, 48];
  const all = table({ x, y, wide: 336, columns: [[0, "start"], [336, "end"]], line, most: rows.length, head: [head] });
  all.show(rows);
  return { node: svg("g", {}, all.node, text(x, y + (rows.length + 1) * line + 26, danger, { class: "size-danger", "text-anchor": "start" })) };
}

/** The voltage beside an upright resistor: it falls bit by bit, as it climbed in the battery. */
function falls() {
  const steps = Array.from({ length: CELLS + 1 }, (_, n) => text(RIGHT + 64, UPRIGHT[0] + ((UPRIGHT[1] - UPRIGHT[0]) * n) / CELLS + 9, "", { class: "rung", "text-anchor": "start" }));
  return {
    node: svg("g", {}, steps),
    show(from, to) {
      steps.forEach((one, n) => {
        const volts = from + ((to - from) * n) / CELLS;
        one.style.fill = tint(volts / FULL, true);
        say(one, `${volts} V`);
      });
    },
  };
}

/**
 * Ohm's law with the numbers of the picture, one step on each line, for whichever of the three is sought. The letters V and R stand at the resistor:
 * V is what falls from its one end to the other.
 */
function sum() {
  const [x, first, line] = [224, 268, 62];
  const lines = [0, 1, 2, 3].map((n) => text(x + 12, first + n * line, "", { "text-anchor": "start" }));
  const [head, times] = [text(x, first, "", { "text-anchor": "end" }), text(x + 146, first + 3 * line, "", { class: "times", "text-anchor": "start" })];
  const span = svg("path", { class: "span", d: `M${RIGHT - 82} ${UPRIGHT[0]}h20m-10 0V${UPRIGHT[1]}m-10 0h20` });
  return {
    node: svg("g", { class: "sum-of-it" }, head, lines, times, span, text(RIGHT - 86, 380, "V", { class: "letter", "text-anchor": "end" }), text(RIGHT + 64, 322, "R", { class: "letter", "text-anchor": "start" })),
    show(sought, volts, ohms, amps) {
      const { amps: current, milli } = digits(amps);
      const steps = {
        I: ["= V ÷ R", `= ${volts} V ÷ ${ohms} Ω`, `= ${current} A`, `= ${milli} mA`],
        V: ["= I × R", `= ${current} A × ${ohms} Ω`, `= ${volts} V`],
        R: ["= V ÷ I", `= ${volts} V ÷ ${current} A`, `= ${ohms} Ω`],
      }[sought];
      say(head, sought);
      lines.forEach((one, n) => say(one, steps[n] ?? ""));
      say(times, sought === "I" ? "(× 1000)" : "");
    },
  };
}
