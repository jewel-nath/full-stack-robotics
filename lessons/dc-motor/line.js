// The line of a motor: its speed against the load. One line says everything about a motor, and its two ends are all that a data sheet gives.

import { follow, plain, put, say, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { gearMotor } from "../drawing/parts.js";
import { SLOW } from "../drawing/robot.js";
import { FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { MOST, SHOP, SPOOL, STALL_CURRENT, WANTED, hanging, inAmps, inRpm, inWatts, measured, needs, power, runs, speed, stops } from "./motor.js";

const [LEFT, RIGHT, TOP, FOOT] = [150, 640, 112, 556]; // the two axes
const SCENES = { "learn-4": "loads", "learn-5": "area", "practice-3": "shop", "build-4": "mine" };
const CELLS = [3, 4.5, 6]; // V: two, three and four of them
const HOT = 2; // W in its wire that the motor cannot bear for long, as in the lesson on power and heat

/** Where a value stands on the two axes, when they reach so far. */
const scale = (across, up) => [(value) => LEFT + (value / across) * (RIGHT - LEFT - 10), (value) => FOOT - (value / up) * (FOOT - TOP)];
const grams = (torque) => (torque / SPOOL) * 1000;
const line = (name, ...points) => svg("path", { class: name, d: `M${points.map((one) => one.join(" ")).join("L")}` });

export class Line {
  constructor(words, state) {
    this.state = state;
    this.scenes = { loads: loads(words), area: area(words), shop: shop(), mine: mine(words) };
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

/** The two axes, and the block that hangs under the lower one: how much is on the string. */
const axes = (both) => svg("path", { class: "chart-axes", d: `M${LEFT} ${TOP - 20}V${FOOT}H${RIGHT}${both ? `V${TOP - 20}` : ""}` });
function block(x) {
  const [string, box, words] = [svg("path", { class: "string" }), svg("rect", { width: 128, height: 50, rx: 8 }), text(0, 0, "", { class: "block-word" })];
  return {
    node: svg("g", { class: "block" }, string, box, words),
    show(load) {
      string.setAttribute("d", `M${x(load)} ${FOOT}v44`);
      box.setAttribute("x", x(load) - 64);
      box.setAttribute("y", FOOT + 40);
      put(words, x(load), FOOT + 75, `${Math.round(load)} g`);
    },
  };
}

/** Speed and current against the load, on two, three or four cells. */
function loads(words) {
  const [x, y] = scale(MOST, FREE_SPEED);
  const amp = (amps) => FOOT - (amps / STALL_CURRENT) * (FOOT - TOP);
  const all = CELLS.map((volts) => ({ from: [x(0), y(runs(0, volts).rpm)], to: [x(grams(stops(volts))), FOOT] }));
  const others = all.map(({ from, to }) => line("other", from, to));
  const [turning, taking] = [svg("path", { class: "chart-line" }), svg("path", { class: "current-line" })];
  const beads = svg("path", { class: "current-beads" });
  const guides = svg("path", { class: "guide" });
  const dots = [0, 1].map(() => svg("circle", { class: "chart-dot", r: 12 }));
  const [rpm, unit, amps, cells] = [text(0, 0, "", { class: "volts" }), text(0, 0, "rpm", { class: "small-word" }), text(0, 0, "", { class: "volts" }), text(0, 0, "", { class: "small-word" })];
  const hangs = block(x);
  let now;
  return {
    node: svg("g", {}, axes(true), others, line("current-pale", [x(0), amp(needs(0))], [x(MOST), amp(STALL_CURRENT)]), taking, beads, guides, turning, hangs.node, dots,
      text(LEFT, TOP - 46, words.speed, { class: "chart-name" }), text(RIGHT, TOP - 46, words.current, { class: "chart-name" }), rpm, unit, amps, cells),
    open: ({ load, volts }) => (now = { load, volts }),
    update(state, seconds) {
      for (const name of ["load", "volts"]) now[name] = follow(now[name], state[name], seconds * 9);
      const end = grams(stops(now.volts));
      const at = runs(hanging(now.load), now.volts);
      const [across, high, low] = [x(now.load), y(at.rpm), amp(at.amps)];
      const free = y(runs(0, now.volts).rpm);
      turning.setAttribute("d", `M${x(0)} ${free}L${x(end)} ${FOOT}`);
      put(cells, x(0) + 62, free + 38, `${state.volts} V`, "start");
      for (const one of [taking, beads]) one.setAttribute("d", `M${x(0)} ${amp(needs(0))}L${x(end)} ${amp(now.volts / MOTOR_OHMS)}`);
      guides.setAttribute("d", `M${across} ${FOOT}V${Math.min(high, low)}M${LEFT} ${high}H${across}M${across} ${low}H${RIGHT}`);
      [high, low].forEach((height, n) => {
        dots[n].setAttribute("cx", across);
        dots[n].setAttribute("cy", height);
      });
      put(rpm, LEFT - 16, high, inRpm(at.rpm), "end");
      put(unit, LEFT - 16, high + 42, "rpm", "end");
      put(amps, RIGHT + 16, low + 10, `${inAmps(at.amps)} A`, "start");
      hangs.show(now.load);
    },
  };
}

/** The rectangle under the line: the power that lifts the load. Beside it the motor, and the heat in its wire. */
function area(words) {
  const [x, y] = scale(MOST, FREE_SPEED);
  const box = svg("rect", { class: "work", x: LEFT });
  const dot = svg("circle", { class: "chart-dot", r: 12 });
  const [gears, warm] = [gearMotor(), waves({ count: 4 })];
  const [out, heat] = [text(0, 0, "", { class: "watts" }), text(622, 316, "", { class: "watts" })];
  const heated = svg("g", {}, svg("g", { transform: "translate(470 108) scale(0.75)" }, gears.node), svg("g", { transform: "translate(539 156)" }, warm.node), heat);
  const hangs = block(x);
  let [now, angle] = [0, 0];
  return {
    node: svg("g", {}, box, axes(), line("chart-line", [x(0), y(FREE_SPEED)], [x(MOST), FOOT]), dot, hangs.node, text(LEFT, TOP - 46, words.speed, { class: "chart-name" }), out,
      heated),
    open: ({ load }) => (now = load),
    update({ load }, seconds) {
      now = follow(now, load, seconds * 9);
      const { rpm, amps } = runs(hanging(now));
      const [across, high] = [x(now), y(rpm)];
      box.setAttribute("y", high);
      box.setAttribute("width", Math.max(0, across - LEFT));
      box.setAttribute("height", FOOT - high);
      dot.setAttribute("cx", across);
      dot.setAttribute("cy", high);
      const watts = power(hanging(now), rpm);
      const inside = across - LEFT > 190 && FOOT - high > 60;
      put(out, inside ? (LEFT + across) / 2 : across + 20, inside ? (high + FOOT) / 2 + 14 : FOOT - (across > 480 ? 90 : 26), `${inWatts(watts)} W`, inside ? "middle" : "start"); // else beside it, under the line or above
      const lost = amps ** 2 * MOTOR_OHMS;
      say(heat, `${words.heat} ${inWatts(lost)} W`);
      warm.move(lost, seconds);
      heated.classList.toggle("hot", lost > HOT);
      angle += (rpm / 30) * Math.PI * SLOW * seconds;
      gears.turn(angle);
      hangs.show(now);
    },
  };
}

/** Three motors of a shop, and what a wheel has to do: the ring. */
function shop() {
  const [x, y] = scale(28, 350);
  const [wantX, wantY] = [x(WANTED.torque), y(WANTED.rpm)];
  const spots = { A: [0.86, 36, -10], B: [0.7, 24, -18], C: [0.62, 24, -18] }; // where on its line a letter stands, and how far beside it
  const motors = Object.entries(SHOP).map(([name, motor]) => {
    const [part, right, down] = spots[name];
    const at = [x(motor.stall * part) + right, y(motor.free * (1 - part)) + down];
    return svg("g", { class: "shop-motor" }, line("chart-line", [x(0), y(motor.free)], [x(motor.stall), FOOT]), svg("circle", { class: "letter-face", cx: at[0], cy: at[1], r: 23 }), text(at[0], at[1] + 11, name, { class: "letter" }));
  });
  const reached = svg("circle", { class: "chart-dot", r: 11, cx: wantX });
  const gap = svg("path", { class: "gap" });
  const ticks = [10, 20].map((torque) => [svg("path", { class: "chart-axes", d: `M${x(torque)} ${FOOT}v12` }), text(x(torque), FOOT + 44, String(torque), { class: "chart-word" })]);
  const steps = [100, 200, 300].map((rpm) => [svg("path", { class: "chart-axes", d: `M${LEFT} ${y(rpm)}h-12` }), text(LEFT - 22, y(rpm) + 9, String(rpm), { class: "chart-word", "text-anchor": "end" })]);
  return {
    node: svg("g", {}, axes(), ticks, steps, text(LEFT - 10, TOP - 46, "rpm", { class: "chart-name" }), text(RIGHT + 30, FOOT + 44, "kg·cm", { class: "chart-name", "text-anchor": "end" }),
      line("guide", [LEFT, wantY], [wantX, wantY]), svg("path", { class: "chart-axes", d: `M${wantX} ${FOOT}v12` }), motors, gap, reached, svg("circle", { class: "task-ring", cx: wantX, cy: wantY, r: 15 }),
      text(wantX, FOOT + 44, String(WANTED.torque), { class: "chart-word" })),
    update({ picked }) {
      const rpm = picked === null ? 0 : speed(SHOP["ABC"[picked]], WANTED.torque);
      motors.forEach((one, n) => {
        one.classList.toggle("chosen", n === picked);
        one.classList.toggle("pale", picked !== null && n !== picked);
      });
      reached.style.opacity = gap.style.opacity = picked === null ? 0 : 1;
      reached.setAttribute("cy", y(rpm));
      gap.setAttribute("d", `M${wantX} ${wantY}V${y(rpm)}`);
    },
  };
}

/** The learner's own motor: its line, and the quarter of its stall torque in which to stay. */
function mine() {
  const [free, stall, quarter] = ["", "", ""].map(() => text(0, 0, "", { class: "volts" }));
  const [own, stay, brace, ends] = [svg("path", { class: "chart-line" }), svg("rect", { class: "stay", x: LEFT, y: TOP - 20, height: FOOT - TOP + 20 }), svg("path", { class: "brace" }), [0, 1].map(() => svg("circle", { class: "chart-dot", r: 12 }))];
  return {
    node: svg("g", {}, stay, axes(), own, brace, ends, text(LEFT - 10, TOP - 46, "rpm", { class: "chart-name" }), text(RIGHT + 30, FOOT + 112, "kg·cm", { class: "chart-name", "text-anchor": "end" }), free, stall, quarter),
    update({ mine: numbers }) {
      const motor = measured(numbers);
      const [x, y] = scale(motor.stall * 1.06, motor.free * 1.06);
      const [across, high, part] = [x(motor.stall), y(motor.free), x(motor.stall / 4)];
      own.setAttribute("d", `M${LEFT} ${high}L${across} ${FOOT}`);
      stay.setAttribute("width", part - LEFT);
      brace.setAttribute("d", `M${LEFT + 3} ${FOOT + 14}v12H${part}v-12`);
      [[LEFT, high], [across, FOOT]].forEach(([cx, cy], n) => {
        ends[n].setAttribute("cx", cx);
        ends[n].setAttribute("cy", cy);
      });
      put(free, LEFT - 24, high + 10, String(Math.round(motor.free)), "end");
      put(stall, across, FOOT + 56, plain(motor.stall));
      put(quarter, (LEFT + part) / 2, FOOT + 64, plain(motor.stall / 4));
    },
  };
}
