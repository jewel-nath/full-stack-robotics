// The same with real parts on a table: what one needs, a motor turned by hand, its turns counted in a film, and its pull on a scale. What is ticked
// off in the text is done in the picture too, and a yellow spot shows where the next thing goes.
//
// WIRES says what is joined while the motor turns free, hole by hole. The picture is drawn from it, and motor.test.js checks it.

import { Flow, follow, pace, plain, say, svg, text } from "../drawing/draw.js";
import { distance, turning } from "../drawing/force.js";
import { waves } from "../drawing/heat.js";
import { books, breadboard, cable, cells, gearMotor, kitchenScale, meter, place, probe } from "../drawing/parts.js";
import { SLOW, wheel } from "../drawing/robot.js";
import { Circuit } from "../h-bridge/circuit.js";
import { COUNTED, STICK, YELLOW, inRpm, own } from "./motor.js";

export const [PARTS, HAND, FREE, HELD] = [0, 1, 2, 3]; // the steps
export const WIRES = [ // with which tick it comes, which end of the battery it is joined to, from where to where, and how it bends on the way. P and N are the + and − rail on the lower edge
  { tick: 2, volts: "plus", from: "battery +", to: "P2", bends: [[274, 118, 258, 348]] },
  { tick: 2, volts: "minus", from: "battery −", to: "N2", bends: [[262, 262, 246, 364]] },
  { tick: 1, volts: "plus", from: "P5", to: "motor 1", bends: [[384, 420, 298, 420, 294, 490], [291, 540, 300, 548]] },
  { tick: 1, volts: "minus", from: "N6", to: "motor 2", bends: [[400, 440, 282, 430, 276, 506], [271, 574, 290, 584]] },
];
const [BOARD, CELLS, MOTOR] = [[300, 70], [40, 80], [324, 460]];
const TURN = 60; // rpm by hand: once round in a second
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const scaled = (node, x, y, size) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const seen = (node, on) => node.classList.toggle("away", !on);

/** A flat wooden stick that lies on y = 0. */
const stick = (from, to) => rect("stick", from, -11, to - from, 22, 11);
/** A ruler as long as the stick, with a mark for each cm. */
const ruler = (long) => svg("g", {}, rect("ruler", 0, 0, long, 34, 3), svg("path", { class: "ruler-marks", d: Array.from({ length: 21 }, (_, n) => `M${5 + (n * (long - 10)) / 20} 0v${n % 5 ? 9 : 16}`).join("") }));
/** A piece of tape on the rim of a wheel, so that its turns can be counted. */
const flag = (radius) => svg("path", { class: "flag", d: `M-13 ${-radius * 0.72}h26v${-radius * 0.42}h-26z` });

/** Yellow spots where the next thing goes: `show([[x, y], ...])`. */
function spots() {
  const all = [0, 1].map(() => svg("circle", { class: "next-spot" }));
  return {
    node: svg("g", {}, all),
    show: (places = []) => all.forEach((one, n) => {
      seen(one, Boolean(places[n]));
      if (places[n]) ["cx", "cy"].forEach((name, axis) => one.setAttribute(name, places[n][axis]));
    }),
  };
}

export class Bench {
  constructor(words, state) {
    this.state = state;
    this.scenes = [kit(words.kit), byHand(), counted(words), blocked()];
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.scenes.map((one) => one.node));
  }

  open(step) {
    this.step = step;
    this.scenes.forEach(({ node }, n) => node.classList.toggle("away", n !== step));
    this.scenes[step].open?.();
  }

  /** `ticks` are the lines of the list that are ticked off. */
  update(ticks, seconds) {
    this.scenes[this.step].update?.(this.state.mine, ticks, seconds);
  }
}

/** Everything that is needed, with its name and what it is for. */
function kit(words) {
  const things = [
    scaled(breadboard().node, 26, 20, 0.5), scaled(cells().node, 332, 20, 0.72), scaled(meter("").node, 612, 14, 0.51),
    scaled(gearMotor().node, 14, 264, 0.62), scaled(kitchenScale().node, 400, 306, 0.92), scaled(phone().node, 628, 262, 0.43),
    svg("g", { transform: "translate(36 530)" }, stick(0, 220)), svg("g", { transform: "translate(36 556)" }, ruler(220)), svg("g", { transform: "translate(400 552)" }, svg("path", { class: "tape-roll", d: "M-42 0A42 42 0 1 1 42 0A42 42 0 1 1 -42 0ZM-23 0A23 23 0 1 1 23 0A23 23 0 1 1 -23 0Z" })), svg("g", { transform: "translate(660 552)" }, clock(46).node),
  ];
  const names = { board: [146, 210], battery: [400, 210], meter: [660, 210], motor: [146, 430], scale: [400, 430], phone: [660, 430], stick: [146, 632], tape: [400, 632], clock: [660, 632] };
  return { node: svg("g", { class: "kit" }, svg("g", { "aria-hidden": "true" }, things), Object.entries(names).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 29, words[name][1], { class: "what-for" })])) };
}

/** The meter on the motor's two wires, and nothing else. */
function byHand() {
  const [at, size, dmm, gears] = [[312, 404], 1.12, meter("VΩmA"), gearMotor()];
  const [hint, rpm] = [turning("ink", 139), text(at[0] + 298 * size, at[1] - 34, "", { class: "volts" })];
  const meterAt = [40, 40];
  const ends = gears.ends.map(([x, y]) => [at[0] + x * size, at[1] + y * size]);
  const pins = [[204, 440], [204, 590]]; // where the motor's two wires end
  const wires = pins.map(([x, y], n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${ends[n].join(" ")}C${ends[n][0] - 50} ${ends[n][1]} ${x + 70} ${y} ${x + 24} ${y}` })));
  const needles = pins.map(([x, y]) => svg("path", { class: "pin-end", d: `M${x + 24} ${y}h-26` }));
  const wraps = pins.map(([x, y]) => rect("tape-wrap", x - 8, y - 15, 30, 30, 5));
  const leads = ["VΩmA", "COM"].map((name, n) => { // lying beside it, and then at the pins
    const from = [meterAt[0] + dmm.sockets[name][0], meterAt[1] + dmm.sockets[name][1]];
    const side = (x, y, lean) => {
      const pen = probe(n ? "black" : "red");
      const a = (lean * Math.PI) / 180;
      const tail = [x - pen.tail[1] * Math.sin(a), y + pen.tail[1] * Math.cos(a)];
      const d = cable(from, [from[0], from[1] + 70, tail[0] - 64 * Math.sin(a), tail[1] + 64 * Math.cos(a), ...tail]).d;
      return svg("g", {}, svg("path", { class: `lead ${n ? "black" : "red"}`, d }), place(pen.node, x, y, lean));
    };
    return { lying: side(n ? 330 : 400, 150, 0), there: side(pins[n][0], pins[n][1], 90) };
  });
  const next = spots();
  let turned = 0;
  let clock = 0;
  return {
    node: svg("g", {}, place(dmm.node, ...meterAt), wires, scaled(gears.node, ...at, size), needles, leads.map((one) => [one.lying, one.there]), wraps, svg("g", { transform: `translate(${at[0] + 298 * size} ${at[1] + 106 * size})` }, hint.node), rpm, next.node),
    update(_, ticks, seconds) {
      const [plugged, set, taped, turns] = [0, 1, 2, 3].map((n) => ticks.has(n));
      for (const { lying, there } of leads) {
        seen(lying, plugged && !taped);
        seen(there, plugged && taped);
      }
      wraps.forEach((one) => seen(one, plugged && taped));
      dmm.dial(set ? "V" : "OFF");
      clock += seconds;
      const now = turns ? TURN * (1 + 0.12 * Math.sin(clock * 2.3)) : 0; // no hand is quite steady
      turned += (now / 30) * Math.PI * seconds;
      gears.turn(turned);
      hint.set(38, turns ? -38 : 38);
      say(rpm, turns ? `${Math.round(now)} rpm` : "");
      dmm.show(set ? (plugged && taped ? own(now) : 0).toFixed(2) : "", "V");
      const sockets = ["COM", "VΩmA"].map((name) => [meterAt[0] + dmm.sockets[name][0], meterAt[1] + dmm.sockets[name][1]]);
      next.show([sockets, [[meterAt[0] + 94 - 48, meterAt[1] + 137]], pins.map(([x, y]) => [x + 4, y]), [[at[0] + 298 * size, at[1] + 106 * size - 104]]].find((_, n) => !ticks.has(n)));
    },
  };
}

/** The motor runs free on the battery, and a phone films its wheel together with a clock. */
function counted(words) {
  const [board, holder, gears, film] = [breadboard(), cells(), gearMotor(), phone()];
  const add = ([x, y], [dx, dy]) => [x + dx, y + dy];
  const places = { "battery +": add(CELLS, holder.plus), "battery −": add(CELLS, holder.minus), "motor 1": add(MOTOR, gears.ends[0]), "motor 2": add(MOTOR, gears.ends[1]) };
  const at = (name) => places[name] ?? add(BOARD, board.at(name));
  const wires = WIRES.map((wire) => ({ ...wire, ...cable(at(wire.from), ...wire.bends.map((one) => (one.length === 4 ? [...one, ...at(wire.to)] : one))) }));
  const find = (from) => wires.find((one) => one.from === from);
  const to = (...names) => names.map((name) => `L${at(name).join(" ")}`).join("");
  const supply = find("battery +");
  const way = `M${supply.start.join(" ")}${supply.forth}${to("P5")}${find("P5").forth}${to("motor 2")}${find("N6").back}${to("N2")}${find("battery −").back}`;
  const flow = new Flow();
  const [mark, turned] = [svg("g", { transform: `translate(${MOTOR[0] + 298} ${MOTOR[1] + 106})` }), svg("g", {}, flag(106))];
  mark.append(turned);
  const fixed = rect("tape-strip", MOTOR[0] + 98, MOTOR[1] + 56, 32, 100, 4);
  const drawn = wires.map(({ volts, d }) => svg("g", { class: "cable", "data-volts": volts }, svg("path", { d, pathLength: 1 })));
  const says = text(545, 430, "", { class: "sum-word" });
  const filming = place(film.node, 50, 344);
  const next = spots();
  const motor = Object.assign(new Circuit(), { bridge: false });
  let clock = 0;
  return {
    node: svg("g", {}, place(board.node, ...BOARD), place(holder.node, ...CELLS), place(gears.node, ...MOTOR), fixed, mark, filming, drawn, flow.node, says, next.node),
    open() {
      motor.set({ speed: 0, current: 0 });
      clock = motor.angle = 0;
    },
    update({ turns }, ticks, seconds) {
      const [taped, wired, powered, filmed, counting] = [0, 1, 2, 3, 4].map((n) => ticks.has(n));
      const runs = wired && powered;
      holder.fill(powered);
      seen(mark, taped);
      seen(fixed, taped);
      seen(filming, filmed);
      drawn.forEach((one, n) => {
        const { tick, volts } = WIRES[n];
        one.classList.toggle("in", ticks.has(tick));
        one.dataset.volts = powered ? volts : "loose";
      });
      motor.live = runs;
      if (runs) motor.step(seconds);
      flow.along(runs ? way : null);
      flow.move(pace(motor.amps) * seconds);
      const angle = motor.angle * SLOW;
      gears.turn(angle);
      turned.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`);
      if (counting) clock += seconds * SLOW; // the film is as slow as the picture
      if (clock > COUNTED + 0.4) clock = 0;
      const past = Math.min(clock, COUNTED);
      film.show(((past * YELLOW.free) / 30) * Math.PI, past, counting ? words.turns.replace("{n}", Math.floor((past * YELLOW.free) / 60)) : "");
      say(says, turns ? `${turns} × 12 = ${inRpm(turns * 12)} rpm` : "");
      next.show([[[MOTOR[0] + 114, MOTOR[1] + 106], [MOTOR[0] + 298, MOTOR[1] + 16]], [at("P5"), at("N6")], [at("P2"), at("N2")], [[125, 500]]].find((_, n) => !ticks.has(n)));
    },
  };
}

/** The stick on the wheel presses on the scale, for two seconds at a time. */
function blocked() {
  const [table, height] = [602, 128]; // y of the table, and how high the axle is above it
  const [motorX, unit] = [40, 106 / 3.25]; // units for 1 cm: the wheel has a radius of 3.25 cm
  const [hubX, hubY] = [motorX + 298, table - height];
  const tip = hubX + STICK * unit;
  const [gears, scale, far, warm] = [gearMotor(), kitchenScale(), distance(), waves({ count: 3, gap: 34 })];
  const plate = table - 30 - kitchenScale.HIGH;
  const lean = (Math.atan2(plate - 11 - hubY, tip - hubX) * 180) / Math.PI;
  const sum = text(400, 176, "", { class: "watts" });
  const leads = [[-60, -18], [52, 18]].map(([from, to]) => svg("g", { class: "cable in" }, svg("path", { d: `M-400 ${hubY + from}H-20C10 ${hubY + from} 0 ${hubY + to} ${motorX + 2} ${hubY + to}`, pathLength: 1 })));
  const [strip, bar] = [rect("tape-strip", motorX + 96, hubY - 48, 34, 100, 4), svg("g", { transform: `translate(${hubX} ${hubY}) rotate(${lean.toFixed(2)})` }, stick(-44, STICK * unit + 22), rect("tape-strip", -64, -26, 24, 52, 3), rect("tape-strip", 44, -26, 24, 52, 3))];
  const hub = svg("circle", { class: "hub", cx: hubX, cy: hubY, r: 9 });
  const tare = [tip + 69, plate + 46]; // the button beside the scale's number
  const next = spots();
  const OWN = 6; // g that the stick itself weighs on the scale before tare is pressed, assumed
  far.set(hubX, tip, hubY - 128, `${STICK} cm`);
  let [clock, shown] = [0, 0];
  return {
    node: svg("g", {}, rect("table-top", -900, table, 2600, 18), place(books(3), motorX + 170, table), place(books(1), tip, table), place(scale.node, tip, plate), svg("circle", { class: "scale-button", cx: tare[0], cy: tare[1], r: 8 }),
      leads, place(gears.node, motorX, hubY - 106), strip, svg("g", { transform: `translate(${motorX + 92} ${hubY - 56}) scale(0.8)` }, warm.node), bar, hub, far.node, sum, next.node),
    open: () => ([clock, shown] = [0, 0]),
    update({ grams }, ticks, seconds) {
      const [fixed, laid, zeroed, powered] = [0, 1, 2, 3].map((n) => ticks.has(n));
      clock = powered ? (clock + seconds) % 5 : 0.9;
      const on = powered && clock > 1 && clock < 3.2; // the battery is in
      leads.forEach((one, n) => (one.dataset.volts = on ? ["plus", "minus"][n] : "loose"));
      const most = grams ?? (YELLOW.stall / STICK) * 1000;
      for (const one of [bar, hub, far.node]) seen(one, laid);
      seen(strip, fixed);
      shown = follow(shown, on ? most : 0, seconds * 9);
      warm.move(on ? 3 : 0, seconds);
      scale.show(`${Math.round(shown) + (laid && !zeroed ? OWN : 0)} g`);
      say(sum, powered ? `${plain(most / 1000)} kg × ${STICK} cm = ${plain((most / 1000) * STICK)} kg·cm` : "");
      next.show([[[motorX + 113, hubY]], [[hubX, hubY], [tip, plate]], [tare], [[motorX + 2, hubY - 18], [motorX + 2, hubY + 18]]].find((_, n) => !ticks.has(n)));
    },
  };
}

/** A clock with a hand for the seconds. `show(5)` lets it point at the fifth. */
function clock(radius) {
  const hand = svg("path", { class: "clock-hand", d: `M0 ${radius * 0.2}V${-radius * 0.72}` });
  const marks = Array.from({ length: 12 }, (_, n) => svg("path", { class: "clock-mark", d: `M0 ${-radius * 0.94}v${radius * 0.16}`, transform: `rotate(${n * 30})` }));
  return { node: svg("g", {}, svg("circle", { class: "clock-face", r: radius }), marks, hand), show: (second) => hand.setAttribute("transform", `rotate(${second * 6})`) };
}

/** A phone that shows the wheel and the clock in slow motion, 150 × 310. */
function phone() {
  const [one, watch] = [wheel(52), clock(34)];
  const turned = svg("g", {}, one.node, flag(52));
  const turns = text(75, 278, "", { class: "film-word" });
  return {
    node: svg("g", { class: "phone" }, rect("phone-body", 0, 0, 150, 310, 20), rect("phone-screen", 9, 14, 132, 282, 10), svg("g", { transform: "translate(75 60)" }, watch.node), svg("g", { transform: "translate(75 178)" }, turned), turns),
    show(angle, second, count) {
      turned.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`);
      watch.show(second);
      say(turns, count);
    },
  };
}
