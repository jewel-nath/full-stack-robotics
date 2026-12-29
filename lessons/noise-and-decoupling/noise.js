// Noise that does not come from the chip itself: through the air into a sensor's two wires, out of a motor's brushes, and out of the scope's own lead.

import { Flow, svg, text, tint } from "../drawing/draw.js";
import { fieldSign } from "../drawing/magnet.js";
import { probe } from "../drawing/parts.js";
import { PROBE, SUPPLY, show, shown, throughAir } from "./decouple.js";
import { drawn } from "./lines.js";

const word = (x, y, words, more = {}) => text(x, y, words, { class: "board-word", ...more });
const wire = (d, part) => {
  const one = svg("path", { class: "wire thin-wire", d });
  one.style.stroke = tint(part);
  return one;
};

// ---- through the air ----

const CM = 42; // units for a cm of the gap
const LINE = 52; // y of the motor's wire
const SMALL = { apart: 42, bulge: 10, crossings: 14, sign: 0.5 }; // units between the sensor's two wires, 1 cm, and from the middle to each wire where they are twisted, and how often they cross
const LARGE = { apart: 116, bulge: 46, crossings: 6, sign: 1 }; // the same seen from near
const [FROM, TO] = [190, 610]; // x where both run beside each other
const PULSE = { on: 25, every: 50, first: 12, lasts: 100, plays: 5 }; // µs of the motor's PWM, 20,000 times a second, and s of the picture
const SENSOR = 1.3; // V, assumed
const ASIDE = 0.8; // cm between them in Practice
const NEAR = 0.4; // cm between them where one sees the pair from near
const LEFT_OVER = 0.02; // of the noise that a twisted pair keeps here: assumed, so that one still sees a trace

/** The sensor's pair beside the motor's wire. `asked` is the picture of Practice. Seen from `near`, arrows say which way the field pushes the charge in the upper wire. */
function air(names, { asked = false, near = false } = {}) {
  const { apart, bulge, crossings, sign } = near ? LARGE : SMALL;
  const paper = drawn({ place: { left: 130, right: 740, top: 430, foot: 592 }, across: { from: 0, to: PULSE.lasts, marks: [0, 25, 50, 75, 100], name: names.micro }, up: { from: 0.8, to: 1.8, marks: [1, SENSOR, 1.6], name: names.fromSensor }, full: SUPPLY });
  const motorWire = wire(`M20 ${LINE}H780`, 0.9);
  const flow = new Flow();
  flow.along(`M20 ${LINE}H780`);
  const [area, above, below] = [svg("path", { class: "loop-area" }), wire("", SENSOR / SUPPLY), wire("", 0)];
  const signs = Array.from({ length: 9 }, () => fieldSign(12));
  const [sensor, brain] = [[40, names.sensor], [610, names.brain]].map(([x, name]) => svg("g", {}, svg("rect", { class: "chip-body", x, y: -10, width: 150, height: apart + 34, rx: 14 }), text(x + 75, apart / 2 + 16, name, { class: "box-word" })));
  const boxes = svg("g", {}, sensor, brain);
  const pushes = Array.from({ length: crossings + 1 }, () => svg("path", { class: "push-arrow" }));
  const pushWord = word(400, 0, near ? names.pushes : "");
  const [arrow, gapWord] = [svg("path", { class: "span-line" }), word(0, 0, "", { "text-anchor": "start" })];
  const step = (TO - FROM) / crossings;
  const twisted = (middle, way) => `M${FROM} ${middle - (way * apart) / 2}${Array.from({ length: crossings }, (_, n) => { // from one small loop to the next, and in between the two wires cross
    const [x1, x2, side] = [FROM + n * step, FROM + (n + 1) * step, way * (n % 2 ? -1 : 1)];
    const [from, to] = [middle - side * (n ? bulge : apart / 2), middle + side * (n === crossings - 1 ? apart / 2 : bulge)];
    return `C${x1 + step * 0.42} ${from} ${x2 - step * 0.42} ${to} ${x2} ${to}`;
  }).join("")}`;
  const noisy = (part) => { // at each change of the motor's current a thin spike, up when it is switched on and down when it is off
    const points = [[0, SENSOR]];
    for (let t = PULSE.first; t < PULSE.lasts; t += PULSE.every) for (const [at, way] of [[t, 1], [t + PULSE.on, -1]]) points.push([at, SENSOR], [at + 0.15, SENSOR + way * part], [at + 0.45, SENSOR + way * part], [at + 0.6, SENSOR]);
    return [...points, [PULSE.lasts, SENSOR]];
  };
  return {
    node: svg("g", {}, motorWire, flow.node, word(400, LINE - 24, names.motorWire), area, signs.map((one) => one.node), above, below, boxes, near ? [pushes, pushWord] : [], arrow, gapWord, paper.node),
    long: PULSE.plays,
    update(time, state, seconds) {
      const { gap, twist } = { ...state, ...(near && { gap: NEAR }), ...(asked && { gap: ASIDE, twist: state.told }) };
      const y = near ? LINE + 66 : LINE + gap * CM; // from near everything is larger, and the arrows need room
      const at = (time / PULSE.plays) * PULSE.lasts;
      const since = at < PULSE.first ? -1 : (at - PULSE.first) % PULSE.every;
      const on = since >= 0 && since < PULSE.on;
      const part = throughAir(gap) * (twist ? LEFT_OVER : 1);
      flow.move(on ? 150 * seconds : 0);
      motorWire.classList.toggle("quiet-wire", !on);
      above.setAttribute("d", twist ? twisted(y + apart / 2, 1) : `M${FROM} ${y}H${TO}`);
      below.setAttribute("d", twist ? twisted(y + apart / 2, -1) : `M${FROM} ${y + apart}H${TO}`);
      area.setAttribute("d", twist ? "" : `M${FROM} ${y}H${TO}V${y + apart}H${FROM}Z`);
      const middle = y + apart / 2;
      signs.forEach((one, n) => {
        const x = twist ? FROM + (n + 1) * step : FROM + ((n + 0.5) * (TO - FROM)) / signs.length;
        one.set("S");
        one.node.setAttribute("transform", `translate(${x} ${middle}) scale(${twist ? sign : 0.75})`);
        one.node.style.opacity = !on || (twist && n >= crossings - 1) ? 0 : 0.25 + 0.75 * Math.min(1, throughAir(gap) / throughAir(NEAR));
      });
      pushes.forEach((one, n) => {
        const [back, end] = [twist && n % 2, n === 0 || n === crossings]; // below, the push goes back. At both ends lies only half a loop
        const x = FROM + n * step + (n === 0 ? step * 0.2 : n === crossings ? -step * 0.2 : 0);
        const high = !twist || end ? middle - apart / 2 - 20 : back ? middle + bulge + 22 : middle - bulge - 22;
        const [way, half] = [back ? -1 : 1, end ? 11 : 24];
        one.setAttribute("d", `M${x - way * half} ${high}H${x + way * half}l${-way * 10} -9m${way * 10} 9l${-way * 10} 9`);
      });
      pushWord.setAttribute("y", middle + apart / 2 + 62);
      boxes.setAttribute("transform", `translate(0 ${y})`);
      arrow.style.display = gap > 1.4 ? "" : "none";
      arrow.setAttribute("d", `M400 ${LINE + 12}V${y - 12}`);
      gapWord.setAttribute("x", 414);
      gapWord.setAttribute("y", (LINE + y) / 2 + 9);
      gapWord.textContent = gap > 1.4 ? `${show(gap, 1)} cm` : "";
      paper.draw(noisy(part));
      paper.at(at, SENSOR);
      paper.tell([]);
    },
  };
}

// ---- sparks ----

const HUB = [250, 170]; // the middle of the commutator
const [OUTER, INNER] = [84, 40];
const PIECES = 3; // of copper, as in most small motors
const TURNS = 40; // degrees a second, very slowly
const PLAYS = 6; // s
const JUMPS = [5, -4, 7, 4, -6, 5, 8, -5, 6, -4]; // V: how high each spike is drawn: invented

function sparks(names) {
  const around = (r, degrees) => [r * Math.sin((degrees * Math.PI) / 180), -r * Math.cos((degrees * Math.PI) / 180)].map((one) => one.toFixed(1)).join(" ");
  const piece = (n) => {
    const [a, b] = [n * (360 / PIECES) + 6, (n + 1) * (360 / PIECES) - 6];
    return svg("path", { class: "copper", d: `M${around(OUTER, a)}A${OUTER} ${OUTER} 0 0 1 ${around(OUTER, b)}L${around(INNER, b)}A${INNER} ${INNER} 0 0 0 ${around(INNER, a)}Z` });
  };
  const rotor = svg("g", {}, svg("circle", { class: "hub-core", r: INNER + 6 }), Array.from({ length: PIECES }, (_, n) => piece(n)), svg("circle", { class: "axle", r: 13 }));
  const brush = (way) => svg("rect", { class: "brush", x: way < 0 ? -OUTER - 48 : OUTER + 2, y: -17, width: 46, height: 34, rx: 4 });
  const flash = [-1, 1].map((way) => svg("path", { class: "spark-line", d: `M${way * (OUTER + 2)} 10l${way * 6} 12l${-way * 10} 4l${way * 8} 14M${way * (OUTER - 4)} 16l${-way * 4} 16` }));
  const [x1, x2] = [HUB[0] - OUTER - 46, HUB[0] + OUTER + 46];
  const [up, down] = [wire(`M${x1} ${HUB[1]}H72V56H780`, 1), wire(`M${x2} ${HUB[1]}H420V284H780`, 0)];
  const can = svg("g", { class: "lift" }, svg("path", { class: "can-wire", d: "M480 56V160" }), svg("path", { class: "can-wire low", d: "M480 180V284" }), svg("path", { class: "can-plate", d: "M452 160H508M452 180H508" }), word(524, 178, "0.1 µF", { "text-anchor": "start" }));
  const paper = drawn({ place: { left: 130, right: 740, top: 414, foot: 590 }, across: { from: 0, to: 1, marks: [], name: names.whileTurning }, up: { from: 0, to: 15, marks: [0, 6, 12], name: names.atMotor }, full: 6 });
  const turned = (PLAYS * TURNS) / 360; // rounds in the picture
  const moments = Array.from({ length: Math.floor(turned * PIECES * 2) }, (_, n) => (n + 0.5) / (turned * PIECES * 2)); // a brush changes from one piece to the next, on either side in turn
  const line = (calm) => [[0, 6], ...moments.flatMap((at, n) => {
    const high = JUMPS[n % JUMPS.length] * (calm ? 0.06 : 1);
    return [[at, 6], [at + 0.004, 6 + high], [at + 0.012, 6 - high * 0.5], [at + 0.02, 6 + high * 0.25], [at + 0.03, 6]];
  }), [1, 6]];
  return {
    node: svg("g", {}, up, down, can, svg("g", { transform: `translate(${HUB.join(" ")})` }, rotor, brush(-1), brush(1), flash), word(HUB[0], 326, names.brushes), word(640, 32, names.toBattery), paper.node),
    long: PLAYS,
    update(time, { calm }) {
      const share = time / PLAYS;
      rotor.setAttribute("transform", `rotate(${(time * TURNS + 60).toFixed(1)})`);
      const near = moments.findIndex((at) => share >= at && share < at + 0.03);
      flash.forEach((one, n) => (one.style.opacity = near >= 0 && near % 2 !== n ? (calm ? 0.25 : 1) : 0));
      can.classList.toggle("away", !calm);
      paper.draw(line(calm));
      paper.at(share, 6);
    },
  };
}

// ---- noise that is not there ----

const [RISES, SEEN] = [10, 60]; // ns: where the signal steps up, and how much of it one sees
const PADS = { tip: 560, near: 520, far: 190 }; // x of the spots of metal on the board: the signal, and ground beside it and far away
const BOARD = 604; // y of its upper edge
const LEADS = { // how the ground of the probe reaches the board, and the loop that it makes with the tip
  long: { lead: `M596 520C500 420 176 430 ${PADS.far} ${BOARD}`, loop: `M596 520C500 420 176 430 ${PADS.far} ${BOARD}H${PADS.tip}Z` },
  spring: { lead: `M578 566C540 560 556 584 534 580C520 578 532 592 ${PADS.near} ${BOARD}`, loop: `M578 566C540 560 556 584 534 580C520 578 532 592 ${PADS.near} ${BOARD}H${PADS.tip}Z` },
};

function falseNoise(names, { asked = false } = {}) {
  const paper = drawn({ place: { left: 130, right: 740, top: 84, foot: 316 }, across: { from: 0, to: SEEN, marks: [0, 20, 40, 60], name: names.nano }, up: { from: 0, to: 6, marks: [0, SUPPLY, 6], name: names.onScope }, full: SUPPLY });
  const lines = Object.fromEntries(["long", "spring"].map((name) => [name, [[0, 0], ...shown(PROBE[name], { until: (SEEN - RISES) * 1e-9 }).filter((_, n) => n % 10 === 0).map(([time, volts]) => [RISES + time * 1e9, volts])]]));
  const pen = svg("g", { transform: `translate(${PADS.tip} ${BOARD}) rotate(204) scale(1.15)` }, probe("red").node);
  const pads = svg("g", {}, svg("rect", { class: "board-strip", x: 60, y: BOARD, width: 680, height: 58, rx: 8 }), Object.values(PADS).map((x) => svg("rect", { class: "pad", x: x - 13, y: BOARD - 5, width: 26, height: 12, rx: 4 })), text(PADS.far, BOARD + 40, names.ground, { class: "strip-word" }), text(PADS.tip + 46, BOARD + 40, names.signal, { class: "strip-word" }));
  const [loop, lead, says] = [svg("path", { class: "loop-area" }), svg("path", { class: "clip-lead" }), word(130, 440, "", { "text-anchor": "start" })];
  return {
    node: svg("g", {}, loop, pads, lead, pen, says, paper.node),
    long: 4,
    update(time, { lead: chosen, told }) {
      const which = asked ? (told ? "spring" : "long") : chosen;
      const at = (time / 4) * SEEN;
      paper.draw(lines[which]);
      paper.at(at, lines[which].findLast(([t]) => t <= at)[1]);
      loop.setAttribute("d", LEADS[which].loop);
      lead.setAttribute("d", LEADS[which].lead);
      says.textContent = names[which === "long" ? "longLead" : "springLead"];
    },
  };
}

/** The scenes of these screens. Those of Practice begin with the fault, and show the cure once the answer is right. */
export const NOISE = {
  "learn-8": (names) => air(names),
  "learn-9": (names) => air(names, { near: true }),
  "learn-10": sparks,
  "learn-11": (names) => falseNoise(names),
  "practice-2": (names) => air(names, { asked: true }),
  "practice-3": (names) => falseNoise(names, { asked: true }),
};
