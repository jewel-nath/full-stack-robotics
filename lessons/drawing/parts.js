// Real parts, drawn flat: what a learner has on the table. Each is drawn from its own corner (0, 0) and put in place with a translate.

import { say, svg, text } from "./draw.js";
import { wheel } from "./robot.js";

export const place = (node, x, y, turn = 0) => svg("g", { transform: `translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}` }, node);

/** A half-size breadboard, 480 × 318. `at("J8")` and `at("+8")` give the middle of a hole. P and N are the + and − rail of the lower pair. */
export function breadboard() {
  const rows = { "+": 24, "-": 39, J: 76, I: 91, H: 106, G: 121, F: 136, E: 181, D: 196, C: 211, B: 226, A: 241, P: 278, N: 293 };
  const column = (n) => 22 + (n - 1) * 15;
  const rail = (n) => (n - 1) % 6 !== 0; // five holes, a gap, five holes
  const hole = (n, y) => `M${column(n) - 2.6} ${y - 2.6}h5.2v5.2h-5.2z`;
  const all = Array.from({ length: 30 }, (_, n) => n + 1);
  const holes = Object.entries(rows).flatMap(([row, y]) => all.filter((n) => /[A-J]/.test(row) || rail(n)).map((n) => hole(n, y))).join("");
  const line = (y) => `M22 ${y}H457`;
  const sign = (x, y, one, name) => text(x, y, one, { class: `rail-sign ${name}` });
  return {
    node: svg("g", { class: "board" },
      svg("rect", { class: "board-body", width: 480, height: 318, rx: 10 }),
      svg("rect", { class: "board-gap", y: 151, width: 480, height: 15 }),
      svg("path", { class: "board-edge", d: "M0 57H480M0 260H480" }),
      svg("path", { class: "rail-warm", d: line(13) + line(268) }), svg("path", { class: "rail-cool", d: line(50) + line(305) }),
      svg("path", { class: "holes", d: holes }),
      sign(11, 29, "+", "warm"), sign(11, 46, "−", "cool"), sign(469, 29, "+", "warm far"), sign(469, 46, "−", "cool far")),
    at: (name) => [column(Number(name.slice(1))), rows[name[0]]],
  };
}

/** Four AA cells in a holder, 190 × 220. The red wire leaves at `plus`, the black one at `minus`. */
export function cells() {
  const cell = (n) => svg("g", { transform: `translate(95 ${33 + n * 51})${n % 2 ? " rotate(180)" : ""}` },
    svg("rect", { class: "cell-tip", x: 70, y: -9, width: 11, height: 18, rx: 3 }),
    svg("rect", { class: "cell-body", x: -76, y: -21, width: 148, height: 42, rx: 7 }),
    svg("path", { class: "cell-band", d: "M36 -21H65Q72 -21 72 -14V14Q72 21 65 21H36Z" }));
  const volts = (n) => text(95 + (n % 2 ? 20 : -20), 40 + n * 51, "1.5 V", { class: "cell-volts" });
  return { node: svg("g", { class: "cells" }, svg("rect", { class: "holder", width: 190, height: 220, rx: 14 }), [0, 1, 2, 3].map(cell), [0, 1, 2, 3].map(volts)), plus: [190, 38], minus: [190, 182] };
}

/** The yellow gear motor with its wheel, 402 × 212. Its two ends are at `ends`. */
export function gearMotor() {
  const one = wheel(106);
  return {
    node: svg("g", { class: "gear-motor" },
      svg("rect", { class: "copper", y: 80, width: 22, height: 14, rx: 3 }), svg("rect", { class: "copper", y: 117, width: 22, height: 14, rx: 3 }),
      svg("rect", { class: "plastic", x: 18, y: 74, width: 20, height: 64, rx: 5 }),
      svg("rect", { class: "steel", x: 32, y: 70, width: 122, height: 72, rx: 8 }),
      svg("rect", { class: "gearbox", x: 136, y: 62, width: 212, height: 88, rx: 14 }),
      svg("rect", { class: "strap", x: 74, y: 64, width: 16, height: 84, rx: 4 }),
      place(one.node, 298, 106)),
    turn: one.turn,
    ends: [[2, 88], [2, 124]],
  };
}

const RINGS = ["#1f2933", "#8a4b22", "#cf2e2e", "#ef7d1a", "#f2c21b", "#2c9a6b", "#2c63c4", "#7d5bd0", "#8d9aa7", "#ffffff"]; // 0 to 9
export const GOLD = "#c9a13b"; // 5 % more or less

/** What the first three rings of a resistor say: two digits, and how many zeros follow. */
export function digits(ohms) {
  const zeros = Math.floor(Math.log10(ohms) + 1e-9) - 1;
  const both = Math.round(ohms / 10 ** zeros);
  return [Math.floor(both / 10), both % 10, zeros];
}
export const rings = (ohms) => [...digits(ohms).map((one) => RINGS[one]), GOLD];

/** A resistor lying on y = 0, its body `long` units long, with a wire at each end. `spots` are the middles of its four rings. */
export function resistor(ohms, long, lead) {
  const [high, slim, bulb] = [long * 0.36, long * 0.29, long * 0.23];
  const spots = [0.115, 0.36, 0.54, 0.885].map((part) => lead + long * part);
  const ring = (colour, n) => {
    const tall = n % 3 ? slim : high; // the first and the last sit on the thick ends
    return svg("rect", { fill: colour, x: spots[n] - long * 0.034, y: -tall / 2, width: long * 0.068, height: tall });
  };
  const end = (x) => svg("rect", { class: "resistor-body", x, y: -high / 2, width: bulb, height: high, rx: high * 0.32 });
  return {
    node: svg("g", { class: "resistor" },
      svg("path", { class: "resistor-lead", d: `M0 0H${2 * lead + long}`, "stroke-width": Math.max(3, long * 0.035) }),
      svg("rect", { class: "resistor-body", x: lead + bulb / 2, y: -slim / 2, width: long - bulb, height: slim }), end(lead), end(lead + long - bulb),
      rings(ohms).map(ring)),
    spots,
    ends: [[0, 0], [2 * lead + long, 0]],
  };
}

let leds = 0;

/** An LED that looks to the right, 108 units long, joined at (0, 0) and (0, 44). `shine(0 to 1)` lights it, `burn(true)` ends it. */
export function led() {
  const id = `glow-${(leds += 1)}`;
  const light = svg("radialGradient", { id }, [[0.2, 0.95], [0.55, 0.4], [1, 0]].map(([offset, opacity]) => svg("stop", { offset, "stop-color": "#ffc42e", "stop-opacity": opacity })));
  const glow = svg("circle", { class: "led-glow", cx: 66, cy: 22, r: 120, fill: `url(#${id})` });
  const smoke = svg("g", { class: "led-smoke" }, [[58, -30, 9], [70, -46, 13], [60, -68, 17]].map(([cx, cy, r]) => svg("circle", { cx, cy, r })));
  const node = svg("g", { class: "led" }, light, glow,
    svg("path", { class: "led-leg", d: "M0 0H46M0 44H46" }),
    svg("path", { class: "led-dome", d: "M26 -20H66A42 42 0 0 1 66 64H26Z" }),
    svg("rect", { class: "led-rim", x: 18, y: -27, width: 13, height: 98, rx: 4 }),
    svg("path", { class: "led-post", d: "M31 0H52L60 13V31L52 44H31M31 0V8H46L52 17V27L46 36H31V44" }),
    svg("circle", { class: "led-chip", cx: 60, cy: 22, r: 7 }), smoke);
  return {
    node,
    way: "h52v44h-52", // of the current, from its upper leg to its lower one
    shine: (part) => node.style.setProperty("--shine", Math.min(1, part).toFixed(3)),
    burn: (on) => node.classList.toggle("burnt", on),
  };
}

/** The pen at the end of a meter's lead. It points up at (0, 0), and its cable leaves at `tail`. */
export function probe(colour) {
  return {
    node: svg("g", { class: `probe ${colour}` }, svg("path", { class: "probe-tip", d: "M0 0L-3.5 22H3.5Z" }), svg("path", { class: "probe-grip", d: "M-6 22H6L11 40V122Q11 130 3 130H-3Q-11 130 -11 122V40Z" })),
    tail: [0, 128],
  };
}

const DIAL = { OFF: 0, "10A": 60, mA: 120, Ω: 240, V: 300 }; // where the knob points, in degrees

/** A small multimeter, 188 × 322. `show("0.16", "A")` writes on its screen, `dial("10A")` turns the knob. `wanted` names the socket to be found. */
export function meter(wanted = "10A") {
  const mark = (x, y, words, name = "") => text(x, y, words, { class: `meter-mark ${name}` });
  const round = (name) => mark(94 + 62 * Math.sin((DIAL[name] * Math.PI) / 180), 165 - 55 * Math.cos((DIAL[name] * Math.PI) / 180), name);
  const [number, unit] = [text(125, 60, "", { class: "digits", "text-anchor": "end" }), text(164, 60, "", { class: "digits unit", "text-anchor": "end" })];
  const hand = svg("path", { class: "dial-hand", d: "M94 158V128" });
  const sockets = [["10A", 40], ["COM", 94], ["VΩmA", 148]];
  return {
    node: svg("g", { class: "meter" },
      svg("rect", { class: "meter-body", width: 188, height: 322, rx: 20 }),
      svg("rect", { class: "meter-screen", x: 20, y: 16, width: 148, height: 58, rx: 7 }), number, unit,
      svg("circle", { class: "dial", cx: 94, cy: 158, r: 38 }), hand, Object.keys(DIAL).map(round),
      sockets.map(([name, x]) => [svg("circle", { class: "socket", cx: x, cy: 292, r: 13 }), mark(x, 268, name, name === wanted ? "small wanted" : "small")])),
    show: (value, of = "") => {
      say(number, value);
      say(unit, value && of);
    },
    dial: (name) => (hand.style.transform = `rotate(${DIAL[name]}deg)`),
    sockets: Object.fromEntries(sockets.map(([name, x]) => [name, [x, 292]])),
  };
}

/** A kitchen scale, 192 wide and HIGH units high. Its plate lies on y = 0 round x = 0. `show("60 g")` writes on its screen. */
export function kitchenScale() {
  const reading = text(0, 55, "", { class: "reading" });
  return {
    node: svg("g", {}, svg("rect", { class: "scale-plate", x: -96, y: 0, width: 192, height: 13, rx: 6 }), svg("path", { class: "scale-body", d: "M-78 13h156l14 71h-184z" }),
      svg("rect", { class: "scale-screen", x: -54, y: 26, width: 108, height: 40, rx: 7 }), reading),
    show: (words) => say(reading, words),
  };
}
kitchenScale.HIGH = 84;

/** Books that lie on each other and stand on y = 0 round x = 0. Three of them are as high as the kitchen scale. */
export function books(count = 3) {
  const all = [["#2f7f86", 156, 30, 0], ["#7d5bd0", 140, 26, 8], ["#c9793b", 150, 28, 3]]; // the colour, how wide and high, and how far to the right
  let top = 0;
  return svg("g", {}, all.slice(0, count).map(([colour, wide, high, aside]) => {
    top -= high;
    return svg("g", {}, svg("rect", { x: aside - wide / 2, y: top, width: wide, height: high, rx: 4, fill: colour }), svg("rect", { class: "pages", x: aside + wide / 2 - 12, y: top + 4, width: 12, height: high - 8 }));
  }));
}

/** A wire of cubic curves that can be followed both ways: [x, y], then [x1, y1, x2, y2, x, y] for each curve. */
export function cable(start, ...curves) {
  const points = [start, ...curves.map((one) => one.slice(4))];
  const forth = curves.map((one) => `C${one.join(" ")}`).join("");
  return {
    start,
    d: `M${start.join(" ")}${forth}`,
    forth,
    back: curves.map(([a, b, c, d], n) => `C${[c, d, a, b, ...points[n]].join(" ")}`).reverse().join(""),
  };
}
