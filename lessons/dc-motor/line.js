// The line of a motor: its speed against the load. One line says everything about a motor, and its two ends are all that a data sheet gives.
// Each scene is one screen: the tries as dots, the two ends, a weaker battery, the power under the line, its heat, three motors of a shop, one's own.

import { chart } from "../drawing/chart.js";
import { follow, plain, put, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { waves } from "../drawing/heat.js";
import { table } from "../drawing/notes.js";
import { gearMotor } from "../drawing/parts.js";
import { SLOW } from "../drawing/robot.js";
import { FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { DRUM, spool } from "./loop.js";
import { LOADS, MOST, SHOP, SPOOL, STALL_CURRENT, WANTED, hanging, inAmps, inRpm, inWatts, measured, needs, runs, speed, squares, stops } from "./motor.js";

const SCENES = { "learn-7": "tries", "learn-8": "ends", "learn-9": "both", "learn-10": "squares", "learn-11": "heated", "practice-3": "shop", "build-4": "mine" };
const VOLTS = [6, 4.5, 3];
const HOT = 2; // W in its wire that the motor cannot bear for long, assumed, as in the lesson on power and heat
const PLACE = { left: 150, right: 630, top: 130, foot: 520 };

const grams = (torque) => (torque / SPOOL) * 1000;
const line = (name, ...points) => svg("path", { class: name, d: `M${points.map((one) => one.join(" ")).join("L")}` });
const dot = (r = 12) => svg("circle", { class: "chart-dot", r });
const at = (one, x, y) => (one.setAttribute("cx", x), one.setAttribute("cy", y));
const reads = (load) => runs(hanging(load)).rpm;

/** The scales of our motor: the load below, and the speed at the side, with a number for each 100 g. */
const scales = (words, more = {}) => chart({ ...PLACE, across: { name: `${words.load}, g`, to: MOST, marks: LOADS, ...more.across }, up: { name: `${words.speed}, rpm`, to: FREE_SPEED, marks: LOADS.map(reads), show: inRpm }, beside: more.beside, ...more.place });
const whole = (own) => line("chart-line motor-line", [own.x(0), own.y(FREE_SPEED)], [own.x(MOST), own.y(0)]);

export class Line {
  constructor(words, state) {
    this.state = state;
    this.scenes = { tries: tries(words), ends: ends(words), both: both(words), squares: counted(words), heated: heated(words), shop: shop(words), mine: mine(words) };
    this.node = svg("svg", { class: "line-picture", viewBox: "0 0 800 700", role: "group" },
      Object.entries(this.scenes).map(([name, one]) => svg("g", { class: `chart in-${name}` }, one.node)));
  }

  open(key) {
    this.scene = SCENES[key];
    for (const name of Object.keys(this.scenes)) this.node.classList.toggle(`has-${name}`, name === this.scene);
    this.scenes[this.scene].open?.(this.state);
  }

  update(seconds) {
    this.scenes[this.scene].update(this.state, seconds);
  }
}

/** Each load that was hung on is a line in the table and a dot in the graph. When all five are there, the line through them is drawn. */
function tries(words) {
  const own = scales(words);
  const through = whole(own);
  const guide = svg("path", { class: "guide" });
  const dots = LOADS.map(() => dot());
  LOADS.forEach((load, n) => at(dots[n], own.x(load), own.y(reads(load))));
  const list = table({ x: 452, y: 34, wide: 236, columns: [[104, "end"], [236, "end"]], line: 46, head: words.tried });
  const tested = lifting();
  return {
    node: svg("g", {}, own.node, guide, through, dots, list.node, tested.node),
    update({ grams: now, tried }, seconds) {
      tested.update(now, seconds);
      const all = LOADS.filter((load) => tried.has(load));
      through.style.opacity = all.length === LOADS.length ? 1 : 0;
      dots.forEach((one, n) => {
        one.style.opacity = tried.has(LOADS[n]) ? 1 : 0;
        one.classList.toggle("now", LOADS[n] === now);
      });
      guide.setAttribute("d", now === null ? "" : own.guide(now, own.y(reads(now))));
      own.plate(now ?? 0, now === null ? "" : `${now} g`);
      list.show(all.map((load) => [`${load} g`, `${inRpm(reads(load))} rpm`]), all.indexOf(now));
    },
  };
}

/** The motor with its spool, small, and a block on the string for each 100 g. Nothing turns before the first try. */
function lifting() {
  const reel = spool();
  const [string, hook] = [svg("path", { class: "string", d: `M${DRUM} 0V112` }), svg("circle", { class: "eye", cx: DRUM, cy: 118, r: 7 })];
  const blocks = [0, 1, 2, 3].map((n) => svg("g", { class: "block" }, svg("rect", { x: DRUM - 58, y: 128 + n * 34, width: 116, height: 29, rx: 6 })));
  let angle = 0;
  return {
    node: svg("g", { class: "lifting", transform: "translate(706 368) scale(0.6)" }, svg("rect", { class: "gearbox", x: -132, y: -32, width: 132, height: 64, rx: 11 }), svg("rect", { class: "motor-case", x: -214, y: -44, width: 88, height: 88, rx: 12 }), string, hook, blocks, reel.node),
    update(load, seconds) {
      blocks.forEach((one, n) => one.classList.toggle("away", n * 100 >= (load ?? 0)));
      angle -= load === null ? 0 : (reads(load) / 30) * Math.PI * SLOW * seconds;
      reel.turn(angle);
    },
  };
}

/** The spool with the load that stops it, and how far the string is from its centre: from grams to a torque. */
function hung() {
  const far = distance();
  far.set(0, DRUM, 128, `${SPOOL} cm`);
  return svg("g", { class: "hung", transform: "translate(690 138) scale(0.74)" }, svg("path", { class: "string", d: `M${DRUM} 0V158` }), spool().node, svg("path", { class: "plumb", d: "M0 0V138" }), far.node,
    svg("g", { class: "block" }, svg("rect", { x: DRUM - 66, y: 156, width: 132, height: 48, rx: 8 }), text(DRUM, 190, `${MOST} g`, { class: "block-word" })));
}

/** The two ends with their names, the load in grams and as a torque, and what the motor can do and what not. */
function ends(words) {
  const own = scales(words, { across: { name: words.load, unit: "g", second: { unit: "kg·cm", show: (load) => plain(hanging(load) || 0) } }, place: { foot: 480 } });
  const guide = svg("path", { class: "guide" });
  const here = dot();
  const value = text(0, 0, "", { class: "volts" });
  const [low, high] = [own.y(0), own.y(FREE_SPEED)];
  let now;
  return {
    node: svg("g", {}, svg("path", { class: "can-do", d: `M${own.x(0)} ${high}L${own.x(MOST)} ${low}H${own.x(0)}Z` }), own.node, guide, whole(own), [[0, high], [MOST, low]].map(([load, y]) => svg("circle", { class: "chart-dot end", r: 12, cx: own.x(load), cy: y })), here,
      text(own.x(0) + 28, high - 1, "no-load speed", { class: "end-name", "text-anchor": "start" }), text(own.x(MOST) - 34, low - 48, "stall torque", { class: "end-name", "text-anchor": "start" }),
      text(own.x(66), low - 34, words.can, { class: "volts" }), text(own.x(322), own.y(196), words.cannot, { class: "volts" }), value, hung()),
    open: ({ load }) => (now = load),
    update({ load }, seconds) {
      now = follow(now, load, seconds * 9);
      const [x, y] = [own.x(now), own.y(reads(now))];
      guide.setAttribute("d", own.guide(now, y));
      at(here, x, y);
      put(value, x + 22, y - 14, `${inRpm(reads(now))} rpm`, "start");
      own.plate(now, `${Math.round(now)} g`);
    },
  };
}

/** Speed and current against the load, on two, three or four cells. What was tried stands above, so that one sees what stays. */
function both(words) {
  const own = scales(words, { beside: { name: `${words.current}, A`, to: STALL_CURRENT, marks: [0.5, 1, 1.5] }, place: { left: 150, right: 620, top: 266, foot: 564 } });
  const [turning, taking] = [svg("path", { class: "chart-line motor-line" }), svg("path", { class: "current-line" })];
  const beads = svg("path", { class: "current-beads" });
  const [down, side] = [svg("path", { class: "guide" }), svg("path", { class: "guide" })];
  const dots = [dot(), dot()];
  const names = VOLTS.map((volts) => text(own.x(0) + 20, own.y(runs(0, volts).rpm) - 3, `${volts} V`, { class: "chart-word", "text-anchor": "start" }));
  const others = VOLTS.map((volts) => line("other-line", [own.x(0), own.y(runs(0, volts).rpm)], [own.x(grams(stops(volts))), own.y(0)]));
  const list = table({ x: 196, y: 6, wide: 380, columns: [[0, "start"], [220, "end"], [380, "end"]], line: 42, most: 3, head: [words.battery, words.speed, words.current] });
  let now;
  return {
    node: svg("g", {}, own.node, others, down, side, taking, beads, turning, names, dots, list.node),
    open: ({ volts }) => (now = volts),
    update({ load, volts, weaker }, seconds) {
      now = follow(now, volts, seconds * 6);
      const end = grams(stops(now));
      const { rpm, amps } = runs(hanging(load), now);
      const [x, high, low] = [own.x(load), own.y(rpm), own.z(amps)];
      turning.setAttribute("d", `M${own.x(0)} ${own.y(runs(0, now).rpm)}L${own.x(end)} ${own.y(0)}`);
      for (const one of [taking, beads]) one.setAttribute("d", `M${own.x(0)} ${own.z(needs(0))}L${own.x(end)} ${own.z(now / MOTOR_OHMS)}`);
      down.setAttribute("d", own.guide(load, high));
      side.setAttribute("d", own.guide(load, low, { right: true }));
      at(dots[0], x, high);
      at(dots[1], x, low);
      own.plate(load, `${load} g`);
      names.forEach((one, n) => (one.style.opacity = weaker.has(VOLTS[n]) ? 1 : 0));
      others.forEach((one, n) => (one.style.opacity = weaker.has(VOLTS[n]) ? "" : 0));
      const all = VOLTS.filter((one) => weaker.has(one));
      list.show(all.map((one) => [`${one} V`, `${inRpm(runs(hanging(load), one).rpm)} rpm`, `${inAmps(runs(hanging(load), one).amps)} A`]), all.indexOf(volts));
    },
  };
}

/** The box under the line, in squares that one can count. */
function boxed(own) {
  const face = svg("rect", { class: "power", x: own.x(0) });
  const grid = svg("path", { class: "grid" });
  const here = dot();
  const [wide, tall] = [own.x(100) - own.x(0), own.y(0) - own.y(reads(300))];
  return {
    node: [face, grid],
    here,
    show(load) {
      const [across, up] = squares(load);
      const [right, top] = [own.x(load), own.y(reads(load))];
      for (const [name, value] of Object.entries({ y: top, width: Math.max(0, right - own.x(0)), height: Math.max(0, own.y(0) - top) })) face.setAttribute(name, value);
      const uprights = Array.from({ length: Math.max(0, Math.ceil(across) - 1) }, (_, n) => `M${own.x(0) + (n + 1) * wide} ${own.y(0)}V${top}`);
      const levels = Array.from({ length: Math.max(0, Math.ceil(up) - 1) }, (_, n) => `M${own.x(0)} ${own.y(0) - (n + 1) * tall}H${right}`);
      grid.setAttribute("d", [...uprights, ...levels].join(""));
      at(here, right, top);
      own.plate(load, `${Math.round(load)} g`);
      return Math.round(across * up * 10) / 10;
    },
  };
}

function counted(words) {
  const own = scales(words);
  const box = boxed(own);
  const says = text(0, 0, "", { class: "watts", "text-anchor": "start" });
  return {
    node: svg("g", {}, box.node, own.node, whole(own), box.here, says),
    update({ grams: load }) {
      const count = box.show(load);
      put(says, own.x(load) + 34, own.y(reads(load)) - 26, words.squares.replace("{n}", count), "start");
    },
  };
}

/** The same box, and beside it the motor with the heat in its wire. */
function heated(words) {
  const own = scales(words);
  const box = boxed(own);
  const [gears, warm] = [gearMotor(), waves({ count: 4 })];
  const heat = text(624, 292, "", { class: "watts" });
  const hot = svg("g", {}, svg("g", { transform: "translate(472 96) scale(0.72)" }, gears.node), svg("g", { transform: "translate(538 142)" }, warm.node), heat);
  let [now, angle] = [0, 0];
  return {
    node: svg("g", {}, box.node, own.node, whole(own), box.here, hot),
    open: ({ load }) => (now = load),
    update({ load }, seconds) {
      now = follow(now, load, seconds * 9);
      if (Math.abs(now - load) < 0.5) now = load;
      const { rpm, amps } = runs(hanging(now));
      box.show(now);
      const lost = amps ** 2 * MOTOR_OHMS;
      say(heat, `${words.heat} ${inWatts(lost)} W`);
      warm.move(lost, seconds);
      hot.classList.toggle("hot", lost > HOT);
      angle += (rpm / 30) * Math.PI * SLOW * seconds;
      gears.turn(angle);
    },
  };
}

/** What a wheel has to do, the ring, and the line of the motor that was chosen from three. */
function shop(words) {
  const own = chart({ ...PLACE, across: { name: "torque, kg·cm", to: 28, marks: [0, WANTED.torque, 10, 20] }, up: { name: `${words.speed}, rpm`, to: 350, marks: [0, 100, 200, 300] } });
  const [x, y] = [own.x(WANTED.torque), own.y(WANTED.rpm)];
  const spots = { X: [0.5, 40, 0], Y: [0.62, 34, -14], Z: [0.55, 20, -30] }; // where on its line a letter stands, and how far beside it
  const motors = Object.entries(SHOP).map(([name, motor]) => {
    const [part, right, down] = spots[name];
    const [px, py] = [own.x(motor.stall * part) + right, own.y(motor.free * (1 - part)) + down];
    return svg("g", { class: "shop-motor" }, line("chart-line motor-line", [own.x(0), own.y(motor.free)], [own.x(motor.stall), own.y(0)]), svg("circle", { class: "letter-face", cx: px, cy: py, r: 23 }), text(px, py + 11, name, { class: "letter" }));
  });
  const reached = svg("circle", { class: "chart-dot", r: 11, cx: x });
  const gap = svg("path", { class: "gap" });
  return {
    node: svg("g", {}, own.node, svg("path", { class: "guide", d: own.guide(WANTED.torque, y) }), motors, gap, reached, svg("circle", { class: "task-ring", cx: x, cy: y, r: 15 })),
    update({ picked }) {
      const rpm = picked === null ? 0 : speed(SHOP["XYZ"[picked]], WANTED.torque);
      motors.forEach((one, n) => one.classList.toggle("away", n !== picked));
      reached.style.opacity = gap.style.opacity = picked === null || !rpm ? 0 : 1;
      reached.setAttribute("cy", own.y(rpm));
      gap.setAttribute("d", `M${x} ${y}V${own.y(rpm)}`);
    },
  };
}

/** The learner's own motor: its line, and the box for steady work at a quarter of its stall torque. */
function mine(words) {
  const [LEFT, RIGHT, TOP, FOOT] = [150, 640, 130, 530];
  const [free, stall, quarter, easy] = Array.from({ length: 4 }, () => text(0, 0, "", { class: "volts" }));
  const [own, work] = [svg("path", { class: "chart-line motor-line" }), svg("rect", { class: "power", x: LEFT })];
  const dots = [dot(), dot(), dot(9)];
  return {
    node: svg("g", {}, work, svg("path", { class: "chart-axes", d: `M${LEFT} ${TOP - 22}V${FOOT}H${RIGHT + 22}` }), own, dots, text(LEFT - 6, TOP - 54, `${words.speed}, rpm`, { class: "chart-name" }), text((LEFT + RIGHT) / 2, FOOT + 100, "torque, kg·cm", { class: "chart-name" }),
      text(LEFT + 26, TOP + 8, "no-load speed", { class: "end-name", "text-anchor": "start" }), text(RIGHT - 38, FOOT - 52, "stall torque", { class: "end-name", "text-anchor": "start" }), free, stall, quarter, easy),
    update({ mine: numbers }) {
      const motor = measured(numbers);
      const part = LEFT + (RIGHT - LEFT) / 4;
      const top = FOOT - ((FOOT - TOP - 24) * 3) / 4;
      own.setAttribute("d", `M${LEFT} ${TOP + 24}L${RIGHT} ${FOOT}`);
      for (const [name, value] of Object.entries({ y: top, width: part - LEFT, height: FOOT - top })) work.setAttribute(name, value);
      at(dots[0], LEFT, TOP + 24);
      at(dots[1], RIGHT, FOOT);
      at(dots[2], part, top);
      put(free, LEFT - 24, TOP + 34, String(Math.round(motor.free)), "end");
      put(easy, LEFT - 24, top + 10, String(Math.round((motor.free * 3) / 4)), "end");
      put(stall, RIGHT, FOOT + 46, plain(motor.stall));
      put(quarter, part, FOOT + 46, plain(motor.stall / 4));
    },
  };
}
