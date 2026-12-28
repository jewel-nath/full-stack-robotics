// The first picture: a brain and a motor driver on the table, each with a battery of its own, and one wire between them. In Practice 2 the same with a servo.

import { say, svg, text, tint } from "../drawing/draw.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";

const [LEFT, RIGHT] = [{ x: 40, y: 210, wide: 200, high: 170 }, { x: 372, y: 210, wide: 200, high: 170 }]; // the two boards
const SIGNAL = 262; // y of the signal's wire
const [PLUS, MINUS] = [58, 142]; // how far to the right of a board's edge its battery is joined
const CELL = { y: 470, high: 74 }; // the batteries below
const LOW = 420; // y of the ground wire
const TURN = 3.4; // s: how long 1 and 0 take together
const [HUB, REST] = [[694, 296], 0.5];

export class Face {
  time = 0;
  picked = null;

  constructor({ names }) {
    this.names = names;
    this.signal = svg("path", { class: "wire", d: `M${LEFT.x + LEFT.wide} ${SIGNAL}H${RIGHT.x}` });
    const between = LEFT.x + LEFT.wide + (RIGHT.x - LEFT.x - LEFT.wide) / 2;
    this.bit = svg("g", { transform: `translate(${between} ${SIGNAL})` }, svg("circle", { class: "bit-ring", r: 25 }), text(0, 12, "", { class: "bit-word" }));
    this.volts = text(between, SIGNAL - 42, "", { class: "signal-volts" });
    this.ground = svg("path", { class: "wire", d: `M${LEFT.x + MINUS} ${LOW}H${RIGHT.x + MINUS}`, style: `stroke:${tint(0)}` });
    this.plus = svg("path", { class: "wire", d: `M${LEFT.x + PLUS} ${LOW}H${RIGHT.x + PLUS}`, style: `stroke:${tint(1)}` });
    this.dots = [LEFT, RIGHT].map(({ x }) => svg("circle", { class: "contact", cx: x + MINUS, cy: LOW, r: 9 }));
    this.wheel = wheel(84);
    this.motor = svg("g", {}, svg("path", { class: "motor-leads", d: `M${RIGHT.x + RIGHT.wide} 278H620M${RIGHT.x + RIGHT.wide} 314H620` }), place(this.wheel.node, ...HUB));
    this.servo = servo();
    this.below = [text(LEFT.x + LEFT.wide / 2, 600, "", { class: "power-name" }), text(RIGHT.x + RIGHT.wide / 2, 600, "", { class: "power-name" })];
    this.right = text(RIGHT.x + RIGHT.wide / 2, 182, "", { class: "side-name" });
    this.node = svg("svg", { class: "face", viewBox: "0 0 800 700", role: "group" }, [LEFT, RIGHT].map(supply), this.plus, this.ground, this.dots, this.signal, this.motor, this.servo.node, [LEFT, RIGHT].map((one, n) => board(one, n)), text(LEFT.x + LEFT.wide / 2, 182, names.brain, { class: "side-name" }), this.right, this.below, this.volts, this.bit);
  }

  open(key, picked) {
    Object.assign(this, { key, picked, time: 0 });
    const { names } = this;
    const servo = key === "practice-1";
    this.motor.classList.toggle("away", servo);
    this.servo.node.classList.toggle("away", !servo);
    say(this.right, servo ? names.servo : names.driver);
    say(this.below[0], servo ? names.usb : names.own);
    say(this.below[1], servo ? names.four : names.own);
  }

  update(seconds) {
    this.time += seconds;
    const one = this.time % TURN > TURN * 0.4;
    const { picked, key } = this;
    const servo = key === "practice-1";
    const joined = picked === 1;
    const high = one ? (!servo && picked === 2 ? 5 : 3.3) : 0;
    this.signal.style.stroke = tint(high / 6);
    this.signal.style.strokeWidth = !servo && picked === 0 ? "26px" : "";
    say(this.bit.lastChild, one ? "1" : "0");
    this.bit.classList.toggle("on", one);
    say(this.volts, `${high} V`);
    this.ground.classList.toggle("away", !joined);
    this.dots.forEach((dot) => dot.classList.toggle("away", !joined));
    this.plus.classList.toggle("away", !servo || picked !== 0);
    if (joined && one) this.turned = (this.turned ?? 0) + seconds * 4;
    this.wheel.turn(this.turned ?? 0);
    this.angle = (this.angle ?? 0) + ((joined && one ? 90 : 0) - (this.angle ?? 0)) * Math.min(1, seconds * 7) * (joined ? 1 : REST);
    this.servo.turn(this.angle);
  }
}

/** A board with a chip on it, and the pin where the signal goes in or out. */
function board({ x, y, wide, high }, right) {
  const pins = Array.from({ length: 5 }, (_, n) => svg("rect", { class: "leg", x: x + 62 + n * 17, y: y + 40, width: 8, height: 90, rx: 2 }));
  return svg("g", {}, svg("rect", { class: "face-board", x, y, width: wide, height: high, rx: 14 }), pins, svg("rect", { class: "face-chip", x: x + 52, y: y + 50, width: 96, height: 70, rx: 8 }), svg("circle", { class: "face-pin", cx: right ? x + 14 : x + wide - 14, cy: SIGNAL, r: 9 }));
}

/** What a board lives on, and its two wires. */
function supply({ x, y, wide, high }) {
  const wire = (from, volts) => svg("path", { class: "wire", d: `M${x + from} ${y + high - 10}V${CELL.y + 20}`, style: `stroke:${tint(volts)}` });
  return svg("g", {}, wire(PLUS, 1), wire(MINUS, 0), svg("rect", { class: "supply-body", x: x + 14, y: CELL.y, width: wide - 28, height: CELL.high, rx: 12 }), text(x + PLUS, CELL.y + 49, "+", { class: "supply-sign" }), text(x + MINUS, CELL.y + 49, "−", { class: "supply-sign" }));
}

/** A servo from above, at the right of its board: its arm turns by so many degrees. */
function servo() {
  const horn = svg("g", {}, svg("rect", { class: "servo-horn", x: -15, y: -96, width: 30, height: 112, rx: 15 }), svg("circle", { class: "servo-screw", r: 8 }));
  return { node: svg("g", {}, svg("path", { class: "motor-leads", d: `M${RIGHT.x + RIGHT.wide} 278H630M${RIGHT.x + RIGHT.wide} 314H630` }), svg("rect", { class: "servo-body", x: 622, y: 236, width: 140, height: 120, rx: 10 }), svg("g", { transform: "translate(692 296)" }, horn)), turn: (angle) => horn.setAttribute("transform", `rotate(${angle - 45})`) };
}
