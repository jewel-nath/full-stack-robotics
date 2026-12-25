// The same with real parts on a table: what one needs, a motor turned by hand, its turns counted in slow motion, and its pull on a scale.
//
// WIRES says what is joined while the motor turns free, hole by hole. The picture is drawn from it, and motor.test.js checks it.

import { Flow, follow, pace, plain, say, short, svg, text } from "../drawing/draw.js";
import { distance, turning } from "../drawing/force.js";
import { waves } from "../drawing/heat.js";
import { books, breadboard, cable, cells, gearMotor, kitchenScale, meter, place, probe } from "../drawing/parts.js";
import { SLOW, wheel } from "../drawing/robot.js";
import { Circuit } from "../h-bridge/circuit.js";
import { COUNTED, STICK, YELLOW, own } from "./motor.js";

export const [PARTS, HAND, FREE, HELD] = [0, 1, 2, 3]; // the steps
export const WIRES = [ // the colour, from where to where, and how it bends on the way. P and N are the + and − rail on the lower edge
  { colour: "red", from: "battery +", to: "P2", bends: [[274, 118, 258, 348]] },
  { colour: "black", from: "battery −", to: "N2", bends: [[262, 262, 246, 364]] },
  { colour: "green", from: "P5", to: "motor 1", bends: [[384, 420, 298, 420, 294, 490], [291, 540, 300, 548]] },
  { colour: "violet", from: "N6", to: "motor 2", bends: [[400, 440, 282, 430, 276, 506], [271, 574, 290, 584]] },
];
const [BOARD, CELLS, MOTOR] = [[300, 70], [40, 80], [324, 460]];
const TURN = 60; // rpm by hand: once round in a second
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const scaled = (node, x, y, size) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);

/** A flat wooden stick that lies on y = 0. */
const stick = (from, to) => rect("stick", from, -11, to - from, 22, 11);
/** A piece of tape on the rim of a wheel, so that its turns can be counted. */
const flag = (radius) => svg("path", { class: "flag", d: `M-13 ${-radius * 0.72}h26v${-radius * 0.42}h-26z` });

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

  update(seconds) {
    this.scenes[this.step].update?.(this.state.mine, seconds);
  }
}

/** Everything that is needed, with its name. */
function kit(words) {
  const things = [
    scaled(breadboard().node, 40, 62, 0.62), scaled(cells().node, 392, 66, 0.8), scaled(meter().node, 622, 60, 0.66), scaled(gearMotor().node, 40, 312, 0.8), scaled(phone().node, 640, 330, 0.62),
    place(kitchenScale().node, 480, 420), svg("g", { transform: "translate(60 606)" }, stick(0, 240)), svg("g", { transform: "translate(420 606)" }, svg("circle", { class: "tape-roll", r: 33 })),
  ];
  const names = [[189, 44, words.board], [468, 44, words.battery], [684, 44, words.meter], [118, 478, words.motor], [694, 560, words.phone], [480, 542, words.scale], [180, 654, words.stick]];
  return { node: svg("g", { class: "kit" }, svg("g", { "aria-hidden": "true" }, things), names.map((one) => text(...one)), text(480, 616, words.tape, { "text-anchor": "start" })) };
}

/** The meter on the motor's two wires, and nothing else. */
function byHand() {
  const [at, size, dmm, gears] = [[250, 372], 1.25, meter("VΩmA"), gearMotor()];
  const [pens, hint, rpm] = [[probe("red"), probe("black")], turning("ink", 164), text(at[0] + 298 * size, at[1] - 34, `${TURN} rpm`, { class: "volts" })];
  const leads = ["VΩmA", "COM"].map((name, n) => {
    const [x, y] = [40 + dmm.sockets[name][0], 50 + dmm.sockets[name][1]];
    const tip = [at[0] + gears.ends[n][0] * size, at[1] + gears.ends[n][1] * size];
    const tail = [tip[0] - pens[n].tail[1], tip[1]];
    const lead = cable([x, y], [x, y + 70, tail[0] - 78, tail[1] - 30 + 50 * n, ...tail]);
    return svg("g", {}, svg("path", { class: `lead ${n ? "black" : "red"}`, d: lead.d }), place(pens[n].node, ...tip, 90));
  });
  let clock = 0;
  dmm.dial("V");
  return {
    node: svg("g", {}, place(dmm.node, 40, 50), scaled(gears.node, ...at, size), leads, svg("g", { transform: `translate(${at[0] + 298 * size} ${at[1] + 106 * size})` }, hint.node), rpm),
    update(_, seconds) {
      clock += seconds;
      const now = TURN * (1 + 0.12 * Math.sin(clock * 2.3)); // no hand is quite steady
      gears.turn(((clock * TURN) / 30) * Math.PI);
      hint.set(38, -38);
      dmm.show(own(now).toFixed(2), "V");
    },
  };
}

/** The motor runs free on the battery, and a phone films its wheel. */
function counted(words) {
  const [board, holder, gears, film] = [breadboard(), cells(), gearMotor(), phone()];
  const add = ([x, y], [dx, dy]) => [x + dx, y + dy];
  const spots = { "battery +": add(CELLS, holder.plus), "battery −": add(CELLS, holder.minus), "motor 1": add(MOTOR, gears.ends[0]), "motor 2": add(MOTOR, gears.ends[1]) };
  const at = (name) => spots[name] ?? add(BOARD, board.at(name));
  const wires = WIRES.map((wire) => ({ ...wire, ...cable(at(wire.from), ...wire.bends.map((one) => (one.length === 4 ? [...one, ...at(wire.to)] : one))) }));
  const find = (from) => wires.find((one) => one.from === from);
  const to = (...names) => names.map((name) => `L${at(name).join(" ")}`).join("");
  const supply = find("battery +");
  const flow = new Flow();
  const [mark, turned] = [svg("g", { transform: `translate(${MOTOR[0] + 298} ${MOTOR[1] + 106})` }), svg("g", {}, flag(106))];
  mark.append(turned);
  const motor = Object.assign(new Circuit(), { bridge: false });
  let clock = 0;
  return {
    node: svg("g", {}, place(board.node, ...BOARD), place(holder.node, ...CELLS), place(gears.node, ...MOTOR), mark, place(film.node, 50, 344),
      wires.map(({ colour, d }) => svg("g", { class: `cable in ${colour}` }, svg("path", { d, pathLength: 1 }))), flow.node),
    open() {
      motor.set({ speed: 0, current: 0 });
      clock = motor.angle = 0;
      flow.along(`M${supply.start.join(" ")}${supply.forth}${to("P5")}${find("P5").forth}${to("motor 2")}${find("N6").back}${to("N2")}${find("battery −").back}`);
    },
    update(_, seconds) {
      motor.step(seconds);
      flow.move(pace(motor.amps) * seconds);
      const angle = motor.angle * SLOW;
      gears.turn(angle);
      turned.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`);
      clock += seconds * SLOW; // the film is as slow as the picture
      if (clock > COUNTED + 0.4) clock = 0;
      const turns = Math.floor((Math.min(clock, COUNTED) * YELLOW.free) / 60);
      film.show(angle, `${Math.min(COUNTED, clock).toFixed(1)} s`, words.turns.replace("{n}", turns));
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
  far.set(hubX, tip, hubY - 128, `${STICK} cm`);
  let [clock, shown] = [0, 0];
  return {
    node: svg("g", {}, rect("table-top", -900, table, 2600, 18), place(books(3), motorX + 170, table), place(books(1), tip, table), place(scale.node, tip, plate),
      svg("g", { class: "cable in red" }, svg("path", { d: `M-400 ${hubY - 60}H-20C10 ${hubY - 60} 0 ${hubY - 18} ${motorX + 2} ${hubY - 18}`, pathLength: 1 })), svg("g", { class: "cable in black" }, svg("path", { d: `M-400 ${hubY + 52}H-20C10 ${hubY + 52} 0 ${hubY + 18} ${motorX + 2} ${hubY + 18}`, pathLength: 1 })),
      place(gears.node, motorX, hubY - 106), svg("g", { transform: `translate(${motorX + 92} ${hubY - 56}) scale(0.8)` }, warm.node),
      svg("g", { transform: `translate(${hubX} ${hubY}) rotate(${lean.toFixed(2)})` }, stick(-44, STICK * unit + 22), rect("tape-strip", -64, -26, 24, 52, 3), rect("tape-strip", 44, -26, 24, 52, 3)), svg("circle", { class: "hub", cx: hubX, cy: hubY, r: 9 }), far.node, sum),
    open: () => ([clock, shown] = [0, 0]),
    update({ grams }, seconds) {
      clock = (clock + seconds) % 5;
      const on = clock > 1 && clock < 3.2;
      const most = grams ?? (YELLOW.stall / STICK) * 1000;
      shown = follow(shown, on ? most : 0, seconds * 9);
      warm.move(on ? 3 : 0, seconds);
      scale.show(`${Math.round(shown)} g`);
      say(sum, `${short(most)} g × ${STICK} cm = ${plain((most / 1000) * STICK)} kg·cm`);
    },
  };
}

/** A phone that shows the wheel in slow motion, 150 × 310. */
function phone() {
  const one = wheel(56);
  const turned = svg("g", {}, one.node, flag(56));
  const [time, turns] = [text(75, 52, "", { class: "film-word" }), text(75, 270, "", { class: "film-word" })];
  return {
    node: svg("g", { class: "phone" }, rect("phone-body", 0, 0, 150, 310, 20), rect("phone-screen", 9, 14, 132, 282, 10), svg("g", { transform: "translate(75 150)" }, turned), time, turns),
    show(angle, when, count) {
      turned.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`);
      say(time, when);
      say(turns, count);
    },
  };
}
