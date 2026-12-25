// The flat picture: one loop from the battery's + to its −. On the left every cell lifts the voltage a step, on the right something takes it
// down again, and the colour shows it all the way. What else is there depends on the screen: see SCENES.

import { Fade, Flow, pace, pressable, say, svg, text, tint } from "../drawing/draw.js";
import { led, meter, place, probe } from "../drawing/parts.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { switchSign, zigzag } from "../drawing/symbols.js";
import { CELL, CELLS, FULL, LED, LONG_WIRE, PACE, SERVO, shown } from "./circuit.js";

const SCENES = {
  "learn-0": { led: true, lever: true, night: true, tag: "below" },
  "learn-1": { rungs: true, tag: "above" },
  "learn-2": { lever: true, rate: true, tag: "above" },
  "learn-4": { rungs: true, graph: true, tag: "above" },
  "learn-5": { led: true, night: true, driving: true, tag: "below" },
  "practice-0": { count: true, tag: "above" }, // beads are counted at two places
  "practice-1": { asking: true, tag: "above" }, // ohms and current are not told before the learner has said something
  "practice-2": { led: true, probing: true }, // a broken wire is looked for with a meter
  "practice-3": { far: true, tag: "beside" }, // a servo at the end of a long wire
};
const PARTS = ["led", "lever", "night", "graph", "count", "probing", "far", "tag"]; // what loop.css hides unless the screen has it

const [LEFT, RIGHT, TOP, BOTTOM] = [132, 604, 62, 648]; // the loop
const [FOOT, STEP] = [604, 122]; // y where the lowest cell stands, and from one cell to the next
const LEVER = [212, 292]; // x of the switch in the upper wire
const ACROSS = [352, 512]; // x of a resistor in the upper wire
const UPRIGHT = [245, 465]; // y of the resistor on the right
const LAMP = [330, 374]; // y of the LED's two legs, on the right
const CUT = [140, 182]; // y of the break, on the right
const TOO_MUCH = 0.2; // A: from here on the number is red, as danger is. Ten times what is asked for in this lesson
const FASTEST = 900; // units a second: faster beads would seem to stand or to run back
const GATE = 448; // x where beads are counted, in the upper and in the lower wire
const TAGS = { above: [GATE, TOP, GATE, 142], below: [368, BOTTOM, 368, 560], beside: [RIGHT, 190, 462, 190] }; // where the ring is, and its box
const POINTS = [ // where the red probe can touch: its number, the wire there, and the probe: its tip, its turn, and how its cable hangs
  { sign: [250, 24], wire: `M214 ${TOP}h72`, to: [250, 70, 0, 690, 250, 620] },
  { sign: [556, 24], wire: `M526 ${TOP}h60`, to: [556, 70, 0, 690, 556, 600] },
  { sign: [650, 250], wire: `M${RIGHT} 214v72`, to: [596, 250, 45, 590, 474, 430] },
  { sign: [650, 470], wire: `M${RIGHT} 434v72`, to: [596, 470, 45, 590, 440, 650] },
];
const HANGING = [528, 330, 20, 640, 480, 560];
const METER = [276, 196];

const RISE = `M${LEFT} ${FOOT}V${TOP}`; // up through the battery
const HOME = `V${BOTTOM}H${LEFT}V${FOOT}`; // back to its foot

/** How far the zigzag swings: more ohms, a longer way. */
const swing = (ohms) => Math.max(2, Math.min(42, 26 * Math.log10(Math.max(ohms, 1) / 30)));

export class Loop {
  touched = new Set(); // points that the red probe has been at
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
    this.lever = pressable(switchSign(LEVER[1] - LEVER[0], "Switch"), press);
    this.lamp = led();
    this.tags = [tag("first"), tag("second")];
    this.ohms = text(0, 0, "", { class: "ohms" });
    this.night = night();
    this.graph = graph();
    this.battery = battery();
    this.far = far(words);
    this.meter = meter("VΩmA");
    this.meter.dial("V");
    this.red = probe("red");
    this.lead = svg("path", { class: "lead red" });
    const black = svg("path", { class: "lead black", d: `M${METER[0] + 94} ${METER[1] + 292}C370 590 190 430 190 511` });
    this.marks = POINTS.map(({ wire }) => svg("path", { class: "wire", d: wire })); // the colour that a touched place turns out to have
    this.points = POINTS.map(({ sign: [x, y] }, n) => pressable(svg("g", { class: "point", role: "button", "aria-label": String(n + 1) },
      svg("circle", { class: "hit", cx: x, cy: y, r: 32 }), svg("circle", { class: "point-face", cx: x, cy: y, r: 19 }), text(x, y + 9, String(n + 1))), () => touch(n)));

    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "circuit", viewBox: "0 0 800 700", role: "group" },
      this.upright.node, this.across.node,
      only("night", this.night.node), only("graph", this.graph.node),
      body("upright", RIGHT - 52, 212, 104, 286), body("across", ACROSS[0], TOP - 30, ACROSS[1] - ACROSS[0], 60),
      this.wires, only("probing", this.patch, this.marks, svg("circle", { class: "found-ring", cx: RIGHT, cy: (CUT[0] + CUT[1]) / 2, r: 40 })),
      this.inner, this.battery.node, only("far", this.far.wires), this.flow.node,
      only("lever", place(this.lever, LEVER[0], TOP)), only("led", place(this.lamp.node, RIGHT, LAMP[0])), only("far", this.far.node),
      this.tags.map((one) => one.node), this.ohms,
      only("probing", place(this.meter.node, ...METER), black, place(probe("black").node, 190, BOTTOM - 8, 180), this.lead, this.red.node, this.points));
  }

  /** A screen opens: the parts that it needs come, and the wires are laid anew. */
  open(key) {
    this.scene = SCENES[key];
    this.touched.clear();
    Object.assign(this, { point: null, reach: [...HANGING], guess: null, counting: null, solved: false });
    for (const part of PARTS) this.node.classList.toggle(`has-${part}`, part in this.scene);
    if (this.scene.tag) this.tags[0].put(...TAGS[this.scene.tag], this.scene.rate);
    this.tags[1].put(GATE, BOTTOM, GATE, 560);
    this.lay();
  }

  /** The red probe goes to a point. */
  touch(n) {
    this.point = n;
  }

  /** Counts beads at A and B for as long as six of them take. Resolves when they are counted. */
  count() {
    return new Promise((done) => {
      this.counting = { from: this.tags.map((_, n) => this.passes(n)), seen: [0, 0], left: 3, done };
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
    this.battery.show(cells, scene.rungs);
  }

  /** The first two wires: from the battery to the switch and from there on, or in one if the screen has no switch. */
  start(on) {
    const from = `M${LEFT} ${FOOT - this.circuit.cells * STEP}V${TOP}`;
    return this.scene.lever ? [`${from}H${LEVER[0]}`, `M${LEVER[1]} ${TOP}${on}`] : ["", from + on];
  }

  /** One resistor, upright on the right. */
  layResistor() {
    const on = `H${RIGHT}V${UPRIGHT[0]}`;
    const inside = zigzag(UPRIGHT[1] - UPRIGHT[0], swing(this.circuit.ohms), { down: true, teeth: 7 });
    return { wires: [...this.start(on), `M${RIGHT} ${UPRIGHT[1]}${HOME}`], inner: `M${RIGHT} ${UPRIGHT[0]}${inside}`, way: `${RISE}${on}${inside}${HOME}` };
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

    flow.move(Math.min(FASTEST, scene.far ? pace(SERVO) : amps * PACE) * seconds);
    const lever = FOOT - TOP + LEVER[0] - LEFT;
    flow.hole = circuit.closed ? null : [lever, lever + LEVER[1] - LEVER[0]];
    this.lever.setAttribute("aria-checked", circuit.closed);

    this.shine(amps);
    this.read(amps, seconds);
    if (scene.graph) this.graph.show(circuit.volts, circuit.ohms, amps);
    if (scene.far) this.far.update(this.guess, seconds);
    if (scene.probing) this.measure(levels, seconds);
    this.write();
    if (scene.night) this.night.update(amps / LED.limit, scene.driving ? seconds : 0);
  }

  shine(amps) {
    this.lamp.shine(this.circuit.burnt ? 0 : amps / LED.limit);
    this.lamp.burn(this.circuit.burnt);
    this.lamp.node.classList.toggle("over", amps === Infinity);
  }

  /** Whether the screen asks for something that the learner has not said yet. */
  get waiting() {
    return this.scene.asking && this.guess === null;
  }

  /** What stands beside the resistor. */
  write() {
    const { scene, circuit: { ohms } } = this;
    say(this.ohms, scene.far || !ohms ? "" : this.waiting ? "? Ω" : `${Number(ohms.toPrecision(3))} Ω`);
    const [x, y, anchor] = scene.led ? [432, 128, "middle"] : [RIGHT + 64, 365, "start"];
    for (const [name, value] of Object.entries({ x, y, "text-anchor": anchor })) this.ohms.setAttribute(name, value);
  }

  /** The rings on the wire, and what their boxes say. */
  read(amps, seconds) {
    const { scene, tags, counting } = this;
    if (scene.count) {
      if (counting?.left > 0) {
        counting.left -= seconds;
        counting.seen = counting.from.map((from, n) => Math.min(6, this.passes(n) - from));
        if (counting.left <= 0) counting.done();
      }
      tags.forEach((one, n) => {
        one.show(`${"AB"[n]}: ${counting ? counting.seen[n] : "?"}`);
        one.blink(this.passes(n));
      });
      return;
    }
    if (!scene.tag) return;
    const each = scene.rate ? this.words.each.replace("{n}", Math.round(amps * 1000) / 10) : ""; // beads a second
    tags[0].show(scene.far ? `${SERVO} A` : this.waiting ? "?" : shown(amps), each);
    tags[0].node.classList.toggle("over", amps > TOO_MUCH);
    if (scene.tag === "above") tags[0].blink(this.passes(0));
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
    this.lead.setAttribute("d", `M${METER[0] + 148} ${METER[1] + 292}C${METER[0] + 148} ${low} ${bendX} ${bendY} ${tailX} ${tailY}`);
    this.meter.show((there ? levels[this.point + 1] ?? 0 : 0).toFixed(2), "V");
    this.points.forEach((one, n) => one.classList.toggle("on", n === this.point));
    this.node.classList.toggle("mended", this.solved && !this.circuit.cut);
    this.node.classList.toggle("found", this.solved);
  }
}

// ---- the pieces ----

/** The body of a resistor that lets one see what is inside. */
function body(name, x, y, wide, high) {
  const upright = high > wide;
  const [long, thick] = upright ? [high, wide] : [wide, high];
  const [end, slim] = [long * 0.24, thick * 0.07];
  const slab = (from, to, less) => {
    const [along, across] = [to - from, thick - 2 * less];
    const place = upright ? { x: x + less, y: y + from, width: across, height: along } : { x: x + from, y: y + less, width: along, height: across };
    return svg("rect", { ...place, rx: less ? 0 : end * 0.42 });
  };
  return svg("g", { class: `body ${name}` }, slab(end / 2, long - end / 2, slim), slab(0, end, 0), slab(long - end, long, 0));
}

/** The four cells, one on the other. Each goes from the colour of its lower step to that of its upper one. */
function battery() {
  const cells = Array.from({ length: CELLS }, (_, n) => {
    const foot = FOOT - n * STEP;
    const fade = new Fade([0, foot], [0, foot - STEP]);
    fade.set(n / CELLS, (n + 1) / CELLS);
    return svg("g", { class: "lift" }, fade.node,
      svg("rect", { x: LEFT - 13, y: foot - STEP, width: 26, height: 16, rx: 3, fill: tint((n + 1) / CELLS) }),
      svg("rect", { x: LEFT - 30, y: foot - STEP + 10, width: 60, height: STEP - 10, rx: 9, fill: fade.paint }),
      text(LEFT - 17, foot - STEP + 37, "+"), text(LEFT - 17, foot - 12, "−"));
  });
  const rungs = Array.from({ length: CELLS + 1 }, (_, n) =>
    text(LEFT - 44, FOOT - n * STEP + (n ? 14 : 4), `${n * CELL} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(n / CELLS, true)}` }));
  return {
    node: svg("g", { class: "battery" }, cells, rungs),
    show: (count, all) => {
      cells.forEach((one, n) => one.classList.toggle("away", n >= count));
      rungs.forEach((one, n) => one.classList.toggle("away", n > count || (!all && n > 0 && n < count)));
    },
  };
}

/** A ring round the wire and a box that says what passes there. */
function tag(which) {
  const [ring, stem, box] = [svg("circle", { class: "tag-ring", r: 18 }), svg("path", { class: "tag-stem" }), svg("rect", { class: "tag-box", rx: 12 })];
  const [value, note] = [text(0, 0, "", { class: "tag-value" }), text(0, 0, "", { class: "tag-note" })];
  let passed;
  return {
    node: svg("g", { class: `tag ${which}` }, stem, box, ring, value, note),
    put(x, y, toX, toY, tall) {
      const [wide, high] = tall ? [230, 104] : [184, 68];
      const middle = toY + (tall ? 18 : 0);
      ring.setAttribute("cx", x);
      ring.setAttribute("cy", y);
      for (const [key, one] of Object.entries({ x: toX - wide / 2, y: middle - high / 2, width: wide, height: high })) box.setAttribute(key, one);
      const [dx, dy] = [Math.sign(toX - x), Math.sign(toY - y)];
      stem.setAttribute("d", `M${x + dx * 18} ${y + dy * 18}L${dx ? toX - (dx * wide) / 2 : x} ${dy ? middle - (dy * high) / 2 : y}`);
      for (const [one, down] of [[value, 13], [note, 50]]) {
        one.setAttribute("x", toX);
        one.setAttribute("y", toY + down);
      }
    },
    show(words, more = "") {
      say(value, words);
      say(note, more);
    },
    /** Lights up for a moment whenever one more bead has passed. */
    blink(count) {
      if (count !== passed && passed !== undefined) {
        ring.classList.remove("blink");
        void ring.getBoundingClientRect(); // so that the animation begins again
        ring.classList.add("blink");
      }
      passed = count;
    },
  };
}

/** The robot on a road at night, with a lamp in front. */
function night() {
  const one = robot();
  const [x, y, wide, high, floor] = [196, 190, 344, 306, 430];
  const beam = svg("linearGradient", { id: "beam" }, [0.95, 0].map((opacity, offset) => svg("stop", { offset, "stop-color": "#ffd970", "stop-opacity": opacity })));
  const marks = svg("path", { class: "night-marks", d: Array.from({ length: 12 }, (_, n) => `M${n * 60 - 120} ${floor + 34}h30`).join("") });
  const light = svg("g", { class: "beam" }, svg("path", { d: "M104 -70L330 -140V6H128L104 -58Z", fill: "url(#beam)" }));
  const lamp = svg("path", { class: "head-lamp", d: "M86 -74h12q9 0 9 10t-9 10h-12z" });
  let gone = 0;
  return {
    node: svg("g", { class: "night" }, beam, svg("clipPath", { id: "window" }, svg("rect", { x, y, width: wide, height: high, rx: 22 })),
      svg("g", { "clip-path": "url(#window)" }, svg("rect", { class: "night-sky", x, y, width: wide, height: high }), svg("circle", { class: "moon", cx: 480, cy: 246, r: 17 }),
        svg("rect", { class: "night-road", x, y: floor, width: wide, height: high }), marks, place(svg("g", {}, light, one.node, lamp), 312, floor))),
    /** `shine` from 0 to 1 lights the lamp. While `seconds` pass the robot drives, if it can see. */
    update(shine, seconds) {
      const bright = Math.min(1, shine);
      light.style.opacity = bright;
      lamp.classList.toggle("on", bright > 0.05);
      if (bright < 0.2) return;
      gone += seconds * 70;
      one.turn(gone / ROBOT_WHEEL);
      marks.setAttribute("transform", `translate(${-(gone % 60) + x - 100} 0)`);
    },
  };
}

/** The current against the voltage: a straight line that the resistor tilts, and the point where the circuit is now. */
function graph() {
  const [x, y, wide, high, most] = [250, 566, 268, 316, 0.06];
  const at = (volts, amps) => [x + (volts / FULL) * wide, y - (amps / most) * high];
  const line = svg("path", { class: "graph-line" });
  const dot = svg("circle", { class: "graph-dot", r: 11 });
  const guide = svg("path", { class: "graph-guide" });
  const grid = [0.02, 0.04, 0.06].map((amps) => `M${x} ${at(0, amps)[1]}h${wide}`).join("");
  return {
    node: svg("g", { class: "graph" }, svg("path", { class: "graph-grid", d: grid }), guide, line, svg("path", { class: "graph-axes", d: `M${x} ${y - high - 14}V${y}H${x + wide + 14}` }), dot,
      [20, 40, 60].map((milli) => text(x - 12, at(0, milli / 1000)[1] + 9, String(milli), { class: "graph-word", "text-anchor": "end" })),
      Array.from({ length: CELLS }, (_, n) => text(at((n + 1) * CELL, 0)[0], y + 32, String((n + 1) * CELL), { class: `graph-word ${n % 2 ? "" : "extra"}` })),
      text(x + 6, y - high - 24, "mA", { class: "graph-word", "text-anchor": "start" }), text(x + wide + 22, y + 9, "V", { class: "graph-word", "text-anchor": "start" })),
    show(volts, ohms, amps) {
      const [endX, endY] = at(FULL, FULL / ohms);
      const [dotX, dotY] = at(volts, amps);
      line.setAttribute("d", `M${x} ${y}L${endX} ${endY}`);
      guide.setAttribute("d", `M${x} ${dotY}H${dotX}V${y}`);
      dot.setAttribute("cx", dotX);
      dot.setAttribute("cy", dotY);
    },
  };
}

/** A servo at the end of two long, thin wires, in which a part of the voltage gets lost. */
function far(words) {
  const waves = 8;
  const step = (RIGHT - LEFT) / waves;
  const wave = (way) => `q${(way * step) / 2} 46 ${way * step} 0${`t${way * step} 0`.repeat(waves - 1)}`;
  const [out, back] = [wave(1), wave(-1)];
  const [ends, lost] = [[290, 420], (SERVO * LONG_WIRE) / 2]; // V lost in each of the two wires
  const fades = [new Fade([LEFT, TOP], [RIGHT, TOP]), new Fade([RIGHT, BOTTOM], [LEFT, BOTTOM])];
  const horn = svg("path", { class: "horn", d: "M-9 0A9 9 0 0 1 9 0L6 -64A6 6 0 0 1 -6 -64Z" });
  const gets = text(536, 364, "", { class: "gets", "text-anchor": "end" });
  let clock = 0;
  return {
    out, back,
    wires: [`M${LEFT} ${TOP}${out}V${ends[0]}`, `M${RIGHT} ${ends[1]}V${BOTTOM}${back}`].map((d, n) => [fades[n].node, svg("path", { class: "thin", d, stroke: fades[n].paint })]),
    node: svg("g", { class: "servo" },
      svg("rect", { class: "servo-ear", x: 554, y: 318, width: 176, height: 20, rx: 5 }),
      svg("rect", { class: "servo-body", x: 576, y: 290, width: 132, height: 130, rx: 10 }),
      svg("circle", { class: "servo-hub", cx: 660, cy: 332, r: 20 }), place(horn, 660, 332), text(642, 396, words.servo, { class: "servo-name" }), gets),
    /** `guess` is what the learner says is lost, or null. */
    update(guess, seconds) {
      fades[0].set(1, 1 - lost / FULL);
      fades[1].set(lost / FULL, 0);
      clock += seconds * (guess === null ? 1 : Math.max(0, Math.min(1, (FULL - guess) / FULL))) * 1.6;
      horn.setAttribute("transform", `rotate(${(Math.sin(clock) * 55).toFixed(1)})`);
      say(gets, guess === null ? "? V" : `${Math.round((FULL - guess) * 100) / 100} V`);
    },
  };
}
