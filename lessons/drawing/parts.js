// Real parts, drawn flat: what a learner has on the table. Each is drawn from its own corner (0, 0) and put in place with a translate.

import { say, svg, text } from "./draw.js";
import { wheel } from "./robot.js";

export const place = (node, x, y) => svg("g", { transform: `translate(${x} ${y})` }, node);

/** A half-size breadboard, 480 × 318. `at("J8")` and `at("+8")` give the middle of a hole. */
export function breadboard() {
  const rows = { "+": 24, "-": 39, J: 76, I: 91, H: 106, G: 121, F: 136, E: 181, D: 196, C: 211, B: 226, A: 241 };
  const lower = [278, 293]; // the second pair of rails
  const column = (n) => 22 + (n - 1) * 15;
  const rail = (n) => (n - 1) % 6 !== 0; // five holes, a gap, five holes
  const hole = (n, y) => `M${column(n) - 2.6} ${y - 2.6}h5.2v5.2h-5.2z`;
  const all = Array.from({ length: 30 }, (_, n) => n + 1);
  const holes = [...Object.entries(rows).flatMap(([row, y]) => all.filter((n) => row.length && (/[A-J]/.test(row) || rail(n))).map((n) => hole(n, y))), ...lower.flatMap((y) => all.filter(rail).map((n) => hole(n, y)))].join("");
  const line = (y) => `M22 ${y}H457`;
  const sign = (x, y, one, name) => text(x, y, one, { class: `rail-sign ${name}` });
  return {
    node: svg("g", { class: "board" },
      svg("rect", { class: "board-body", width: 480, height: 318, rx: 10 }),
      svg("rect", { class: "board-gap", y: 151, width: 480, height: 15 }),
      svg("path", { class: "board-edge", d: "M0 57H480M0 260H480" }),
      svg("path", { class: "rail-warm", d: line(13) + line(268) }), svg("path", { class: "rail-cool", d: line(50) + line(305) }),
      svg("path", { class: "holes", d: holes }),
      sign(11, 29, "+", "warm"), sign(11, 46, "−", "cool"), sign(469, 29, "+", "warm"), sign(469, 46, "−", "cool")),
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

/** A small multimeter, 188 × 322. `show("0.16")` writes on its screen, `dial(quarters)` turns the knob. */
export function meter() {
  const mark = (x, y, words, name = "") => text(x, y, words, { class: `meter-mark ${name}` });
  const digits = text(158, 60, "", { class: "digits", "text-anchor": "end" });
  const hand = svg("path", { class: "dial-hand", d: "M94 158V128" });
  const sockets = [40, 94, 148];
  return {
    node: svg("g", { class: "meter" },
      svg("rect", { class: "meter-body", width: 188, height: 322, rx: 20 }),
      svg("rect", { class: "meter-screen", x: 20, y: 16, width: 148, height: 58, rx: 7 }), digits,
      svg("circle", { class: "dial", cx: 94, cy: 158, r: 38 }), hand,
      mark(94, 110, "OFF"), mark(32, 165, "V"), mark(160, 165, "10A"), mark(94, 220, "Ω"),
      sockets.map((x, n) => [svg("circle", { class: "socket", cx: x, cy: 292, r: 13 }), mark(x, 268, ["10A", "COM", "V"][n], n ? "small" : "small wanted")])),
    show: (words) => say(digits, words),
    dial: (quarters) => hand.setAttribute("transform", `rotate(${quarters * 90} 94 158)`),
    ten: [sockets[0], 292],
    common: [sockets[1], 292],
  };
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
