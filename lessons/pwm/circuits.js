// The screens on which one sees the motor, its diode and the MOSFET in one row, from the battery's + on the left to its − on the right: half on and hot, tapped by hand, and slowed down
// so far that one sees where the current goes in the pause. And a robot that is switched too slowly. White beads are the current, and the colour of a wire is its voltage.

import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, pace, say, svg, text, tint } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { mosfet } from "../drawing/mosfet.js";
import { graph } from "../drawing/papers.js";
import { ROBOT_WHEEL, SLOW, robot, wheel } from "../drawing/robot.js";
import { sheet } from "../drawing/sheet.js";
import { BATTERY, FAST, HALF, HOTTEST, LOAD, MOTORS, ON, ROOM, Spin, WARMS, across, inWatts, jerks, settled, show, speed } from "./pwm.js";

const [Y, OVER, FROM, TO] = [190, 62, 36, 764]; // the row, the way through the diode above it, and the two ends of the row
const [MOTOR, LEFT, RIGHT, PART, HIGH] = [300, 152, 448, 606, 90]; // x of the motor, of the two places where the diode is joined, and of the MOSFET, and half of its length
const said = (x, y, words = "", kind = "row-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const wire = (d) => svg("path", { class: "wire", d });

/** `show({ on, amps, rpm, gate, open, drain }, passed)`: whether the MOSFET is on, A in the motor, how fast it turns, V at the gate, how wide the way is, and V at the MOSFET's upper end. */
class Row {
  constructor() {
    Object.assign(this, { tyre: wheel(76), part: mosfet({ lies: true }), through: new Flow(), round: new Flow(), angle: 0 });
    this.wires = { high: wire(`M${FROM} ${Y}H${LEFT}V${OVER}H${MOTOR - 20}M${LEFT} ${Y}H${MOTOR}`), low: wire(`M${MOTOR} ${Y}H${PART - HIGH}M${RIGHT} ${Y}V${OVER}H${MOTOR + 20}`), zero: wire(`M${PART + HIGH} ${Y}H${TO}`), gate: wire(`M${PART} ${Y + 96}V${Y + 128}H${PART - 90}`) };
    this.through.along(`M${FROM} ${Y}H${TO}`);
    this.round.along(`M${RIGHT} ${Y}V${OVER}H${LEFT}V${Y}H${RIGHT}`);
    this.wires.high.style.stroke = tint(1);
    this.wires.zero.style.stroke = tint(0);
    this.node = svg("g", { class: "row" }, Object.values(this.wires), svg("g", { transform: `translate(${MOTOR} ${OVER}) rotate(180)` }, diodeSign(22)), this.through.node, this.round.node,
      svg("rect", { class: "steel", x: MOTOR - 104, y: Y - 40, width: 208, height: 80, rx: 14 }), svg("g", { transform: `translate(${MOTOR} ${Y})` }, this.tyre.node), svg("g", { transform: `translate(${PART} ${Y}) rotate(-90)` }, this.part.node),
      said(FROM + 8, Y - 26, "+", "row-volts"), said(TO - 8, Y - 26, "−", "row-volts"));
  }

  show({ on, amps, rpm, gate = on ? 5 : 0, open = Number(on), drain = on ? 0 : BATTERY }, passed) {
    const { wires, part, through, round } = this;
    wires.low.style.stroke = tint(drain / BATTERY);
    wires.gate.style.stroke = tint(gate / BATTERY);
    part.show({ drain: drain / BATTERY, source: 0, gate: gate / BATTERY, open }, passed);
    const flows = amps > 0.02;
    through.node.style.display = flows && open > 0 ? "" : "none";
    round.node.style.display = flows && !open ? "" : "none";
    for (const one of [through, round]) one.move(pace(amps) * passed);
    this.tyre.turn((this.angle += (rpm / 60) * 2 * Math.PI * SLOW * passed));
  }
}

/** Half on it takes half of the volts, and gets far too hot. Fully on it stays cool. */
function half(names) {
  const row = new Row();
  const [glass, steam] = [thermometer({ x: 640, foot: 640, tall: 214, low: 0, high: 240, limit: HOTTEST }), waves({ count: 5, gap: 30 })];
  const [onMotor, onPart, gate, sum] = [said(186, 304, "", "row-volts"), said(PART - 60, 80, "", "row-volts"), said(PART - 104, Y + 137, "", "row-word", "end"), said(60, 500, "", "row-volts", "start")];
  const warmed = said(60, 556, "", "row-volts", "start");
  const amps = said(60, 444, `${MOTORS} A`, "row-volts", "start");
  let [warm, share] = [0, 0];
  return {
    node: [row.node, glass.node, svg("g", { transform: `translate(${PART + 44} 78)` }, steam.node), onMotor, onPart, gate, amps, sum, warmed],
    open: () => ([warm, share] = [0, 0]),
    update(_, { way, tried }, passed) {
      const halved = way === "half";
      share = follow(share, Number(halved), passed * 3);
      const watts = halved ? HALF : ON * MOTORS ** 2;
      warm = follow(warm, (halved && !tried ? ON * MOTORS ** 2 : watts) * WARMS, passed * 1.6); // it gets hot only when the learner has guessed
      row.show({ on: true, amps: MOTORS, rpm: speed(BATTERY * (1 - share / 2), LOAD), gate: 5 - 2.8 * share, open: 1 - share * 0.7, drain: (BATTERY / 2) * share }, passed);
      say(onMotor, halved ? "3 V" : "6 V");
      say(onPart, halved ? "3 V" : `${show(ON * MOTORS, 3)} V`);
      say(gate, halved ? names.little : names.enough);
      say(sum, halved ? (tried ? `3 V × ${MOTORS} A = ${show(watts)} W` : "") : `${show(ON * MOTORS, 3)} V × ${MOTORS} A = ${inWatts(watts)} W`);
      say(warmed, halved && !tried ? "? °C" : `+${show(watts * WARMS, halved ? 0 : 1)} °C`);
      steam.move(halved && tried ? 4 : 0, passed);
      glass.show(ROOM + warm);
    },
  };
}

const LONG = 8; // s that the paper holds

/** The learner's hand on the switch, or a clock, and what the wheel makes of it. */
function taps(names) {
  const row = new Row();
  const paper = sheet({ left: 130, right: 744, top: 412, foot: 626, across: { to: LONG, marks: [0, 2, 4, 6, 8], show: () => "" }, up: { at: 40, name: names.speed, to: 250, marks: [0, 100, 200] } });
  const [line, gate] = [svg("path", { class: "drawn" }), said(PART - 104, Y + 137, "", "row-word", "end")];
  const middle = speed(BATTERY, LOAD) / 2;
  const goal = [svg("path", { class: "goal-line", d: `M130 ${paper.y(middle)}H744` }), said(138, paper.y(middle) + 28, names.aim, "goal-word", "start")];
  let [spin, time, past] = [new Spin(LOAD), 0, []];
  return {
    node: [row.node, said(PART + 34, Y + 137, names.cool, "row-word", "start"), gate, paper.node, line, goal, said(744, 668, names.now, "sheet-name", "end"), said(130, 668, names.square, "sheet-name", "start")],
    open: () => ([spin, time, past] = [Object.assign(new Spin(LOAD), { rpm: 2 * middle, amps: 0.5 }), 0, [[-LONG, 2 * middle]]]),
    update(_, { held, beats }, passed) {
      time += passed;
      const on = beats ? (time * beats) % 1 < 0.5 : held;
      spin.step(on, passed);
      past.push([time, spin.rpm]);
      while (past.length > 2 && past[1][0] < time - LONG) past.shift();
      row.show({ on, amps: spin.amps, rpm: spin.rpm }, passed);
      say(gate, on ? names.on : names.off);
      line.setAttribute("d", paper.line(past.map(([then, rpm]) => [Math.max(0, LONG - time + then), rpm])));
    },
  };
}

const ROUNDS = 4; // on the paper
const ONCE = 2.4; // s that one round takes in the picture
const [TOP, FOOT] = [424, 610]; // of the paper below the row

/** A paper with some rounds of something, and a dot that goes along it. `once` are its values through one round. */
function rounds(names, hertz, once, up, more = () => [], over = () => []) {
  const each = 1000 / hertz; // ms
  const paper = sheet({ left: 130, right: 744, top: TOP, foot: FOOT, across: { name: names.milli, to: ROUNDS * each, marks: Array.from({ length: ROUNDS + 1 }, (_, n) => n * each), show: (value) => show(value) }, up: { at: 40, ...up } });
  const last = once.length - 1;
  const points = Array.from({ length: ROUNDS }, (_, n) => once.map((one, i) => [(n + i / last) * each, one])).flat();
  const node = svg("g", {}, paper.node, more(paper, points), svg("path", { class: "drawn", d: paper.line(points) }), over(paper));
  return { node, at: (part) => [paper.x(part * each), paper.y(once[Math.round((part % 1) * last)])] };
}

/** The row slowed down so far that one sees one round, and below it papers, one for each frequency. `own[hertz]` has the paper, the A through one round and the rpm. */
function slowly(names, own) {
  const row = new Row();
  const [dot, turns] = [svg("circle", { class: "chart-dot", r: 11 }), said(MOTOR, 316, "", "row-volts")];
  const [gate, slowed] = [said(PART - 104, Y + 137, "", "row-word", "end"), said(TO, 372, names.slowed, "row-word", "end")];
  let time = 0;
  return {
    node: [row.node, Object.values(own).map((one) => one.paper.node), dot, turns, gate, slowed],
    open: () => (time = 0),
    update(_, { hertz }, passed) {
      time = (time + passed / ONCE) % ROUNDS;
      for (const [name, { paper }] of Object.entries(own)) paper.node.style.display = Number(name) === hertz ? "" : "none";
      const { amps, rpm, paper, makes = 0 } = own[hertz];
      const on = time % 1 < 0.5;
      const flows = amps[Math.round((time % 1) * (amps.length - 1))];
      row.show({ on, amps: flows, rpm, drain: on ? 0 : flows > 0 ? BATTERY : BATTERY - makes }, passed);
      const [x, y] = paper.at(time);
      dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      say(turns, `${show(rpm, 0)} rpm`);
      say(gate, on ? names.on : names.off);
    },
  };
}
const each = (all, make) => Object.fromEntries(all.map((hertz) => [hertz, make(hertz)]));

/** The coil keeps the current even: it goes through the battery, and in the pause through the diode. */
const even = (names) => slowly(names, each([5000, FAST], (hertz) => {
  const { amps, rpm } = settled(hertz);
  const band = (paper) => Array.from({ length: 2 * ROUNDS }, (_, n) => svg("rect", { x: paper.x((n * 500) / hertz), y: TOP, width: paper.x(500 / hertz) - paper.x(0), height: 13, style: `fill:${tint(n % 2 ? 0 : 1)}` }));
  return { amps, rpm, paper: rounds(names, hertz, amps, { name: names.current, to: 1, marks: [0, 0.5, 1] }, band) };
}));

/** Too slow, and the current runs out in the pause. Then the volts show that the rolling motor makes itself, and they lift the mean. */
const runsOut = (names) => slowly(names, each([100, 1000, FAST], (hertz) => {
  const { amps } = settled(hertz);
  const { rpm, volts, own, mean } = across(hertz);
  const area = (paper, points) => svg("path", { class: "volt-area", d: `${paper.line([[0, 0], ...points, [points.at(-1)[0], 0]])}Z`, style: `fill:${tint(0.5)}` });
  const level = (paper) => [svg("path", { class: "goal-line", d: `M130 ${paper.y(mean)}H744` }), said(738, paper.y(mean) - 12, `${names.mean} ${show(mean, 1)} V`, "goal-word", "end"), hertz < FAST ? said(paper.x(770 / hertz), paper.y(own) - 10, `${show(own, 1)} V`, "goal-word") : []];
  return { amps, rpm, makes: own, paper: rounds(names, hertz, volts, { name: names.onMotor, to: BATTERY, marks: [0, 3, BATTERY] }, area, level) };
}));

const METRE = 900; // units
const ROUNDED = 0.204; // m that a wheel of 6.5 cm rolls in one turn

/** A robot that is switched too slowly nods along its way. It moves as fast as a real one. */
function nods(names) {
  const [own, floor, long] = [robot(), 262, 2];
  const paper = sheet({ left: 130, right: 744, top: 366, foot: 600, across: { name: names.time, to: long, marks: [0, 0.5, 1, 1.5, 2] }, up: { at: 40, name: names.speed, to: 150, marks: [0, 50, 100, 150] } });
  const lines = Object.fromEntries([2, 10, 100].map((hertz) => {
    const points = jerks(hertz, long);
    let way = 0;
    const ways = points.map(([time, rpm], n) => [time, (way += n ? ((rpm / 60) * ROUNDED * (time - points[n - 1][0])) : 0)]);
    return [hertz, { line: graph(paper, points), way: graph(paper, ways) }];
  }));
  return {
    long,
    node: [svg("path", { class: "ground-line", d: `M30 ${floor}H770` }), own.node, paper.node, Object.values(lines).map((one) => one.line.node)],
    update(time, { slowly }) {
      for (const [name, { line }] of Object.entries(lines)) line.node.style.display = Number(name) === slowly ? "" : "none";
      const { line, way } = lines[slowly];
      line.to(time);
      const metres = way.value(Math.min(time, long - 0.001));
      own.node.setAttribute("transform", `translate(${(130 + metres * METRE).toFixed(1)} ${floor})`);
      own.turn((metres * METRE) / ROBOT_WHEEL);
    },
  };
}

export const CIRCUITS = { "learn-0": half, "learn-1": taps, "learn-4": even, "learn-5": runsOut, "learn-8": nods };
