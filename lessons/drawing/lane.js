// A floor from the side with a robot that drives on it, true to scale: `metre` units are 1 m, and the way begins at x = `from`. What makes it go,
// a speed, a brake or a clock, is up to the picture that uses it.

import { put, say, svg, text } from "./draw.js";
import { ROBOT_WHEEL, fromAbove, robot } from "./robot.js";

const NOSE = 92; // units from the middle of a robot to its front, at size 1
const ROOF = 120; // and from the floor up to its roof
const STRIP = 34; // how high the way under the floor is
const WALL = 124;

/**
 * The floor at `y`. With `marks` it has a number for each of so many metres, and with `walls` it is a corridor of that length.
 * `strip(way, words)` lays the way under the floor, one square for each `cell` metres, with words behind its end.
 */
export function lane({ y, from, metre, marks = 0, walls = false, cell = 1 }) {
  const x = (way) => from + way * metre;
  const count = Array.from({ length: marks ? marks + 1 : 0 }, (_, n) => n);
  const [way, cuts, words] = [svg("rect", { class: "driven", x: from, y: y + 2, height: STRIP }), svg("path", { class: "driven-cuts" }), text(0, 0, "", { class: "driven-words" })];
  return {
    node: svg("g", { class: "lane" }, way, cuts, words,
      svg("path", { class: "marks", d: count.map((n) => `M${x(n)} ${y + 3}v12`).join("") }), count.map((n) => text(x(n), y + 44, n === marks ? `${n} m` : String(n), { class: "metre-word" })),
      svg("path", { class: "corridor-wall", d: walls ? `M${x(0)} ${y}v${-WALL}M${x(marks)} ${y}v${-WALL}` : "" }), svg("path", { class: "floor", d: `M-900 ${y}H1700` })),
    x,
    strip(gone, said = "") {
      const long = Math.max(0, gone * metre);
      way.setAttribute("width", long.toFixed(1));
      way.style.opacity = long < 2 ? 0 : 1; // else its edge would stay as a line
      const whole = Array.from({ length: Math.max(0, Math.floor(gone / cell + 0.001)) }, (_, n) => (n + 1) * cell).filter((one) => one < gone - 0.02);
      cuts.setAttribute("d", whole.map((one) => `M${x(one).toFixed(1)} ${y + 2}v${STRIP}`).join(""));
      put(words, x(Math.max(0, gone)) + 14, y + 29, said, "start");
    },
  };
}

/** The robot on such a floor. `to(way, words)` puts its nose so many metres along, with words over it. A `pale` one is only there to compare with. */
export function rider({ y, from, metre, size = 0.6, pale = false }) {
  const one = robot();
  const [body, words] = [svg("g", {}, one.node), text(0, 0, "", { class: "rider-words" })];
  return {
    node: svg("g", { class: `rider ${pale ? "pale" : ""}` }, body, words),
    /** Puts something on its roof that stands on (0, 0). */
    carry: (node) => body.append(svg("g", { transform: `translate(-36 ${-ROOF})` }, node)),
    to(way, said = "", higher = 0) {
      const middle = from + way * metre - NOSE * size;
      body.setAttribute("transform", `translate(${middle.toFixed(1)} ${y}) scale(${size})`);
      one.turn((way * metre) / (ROBOT_WHEEL * size));
      put(words, middle, y - ROOF * size - 14 - higher, middle > 60 ? said : ""); // not while it comes in from the side
    },
  };
}

/**
 * The same floor from above, standing on end at the side of a sheet: its start is at y = `foot`, and `most` metres go up from there. So it is the scale
 * of that sheet. `to(way)` drives its robot, `y(way)` tells how high a place is, and `right` is the x of its edge towards the sheet.
 * `lie(share, dx, dy)` lays it down to the right, all of it with 1, and moves it by dx and dy. Its numbers stay upright.
 */
export function upright({ x, wide = 88, foot, metre, most, size = 1 }) {
  const own = fromAbove();
  const y = (way) => foot - way * metre;
  const all = Array.from({ length: most + 1 }, (_, n) => n);
  const numbers = all.map((n) => text(x - 12, y(n) + 9, n === most ? `${n} m` : String(n), { class: "chart-word", "text-anchor": "end" }));
  const node = svg("g", { class: "upright" }, svg("rect", { class: "upright-floor", x, y: y(most) - 12, width: wide, height: most * metre + 12 + 78 * size, rx: 3 }), svg("path", { class: "upright-marks", d: all.map((n) => `M${x} ${y(n)}h${wide}`).join("") }), numbers, own);
  return {
    node, y,
    right: x + wide,
    to: (way) => own.setAttribute("transform", `translate(${x + wide / 2} ${y(way).toFixed(1)}) scale(${size})`),
    lie(share, dx, dy) {
      node.setAttribute("transform", `translate(${dx} ${dy}) rotate(${90 * share} ${x + wide / 2} ${foot})`);
      numbers.forEach((one, n) => {
        one.setAttribute("transform", `rotate(${-90 * share} ${x - 12} ${y(n)})`);
        one.setAttribute("text-anchor", share > 0.5 ? "middle" : "end");
      });
    },
  };
}

/** A stop watch at (x, y) with its seconds beside it, to the left. Its hand goes round once in ten seconds. */
export function clock({ x, y, unit = "s" }) {
  const [hand, words] = [svg("path", { class: "clock-hand", d: "M0 4V-19" }), text(x - 44, y + 15, "", { class: "clock-words", "text-anchor": "end" })];
  const ticks = Array.from({ length: 10 }, (_, n) => svg("path", { d: "M0 -23V-27", transform: `rotate(${n * 36})` }));
  return {
    node: svg("g", {}, svg("g", { class: "clock", transform: `translate(${x} ${y})` }, svg("path", { class: "clock-knob", d: "M-8 -40H8M0 -40V-32" }), svg("circle", { class: "clock-face", r: 32 }), ticks, hand), words),
    show(seconds) {
      hand.setAttribute("transform", `rotate(${((seconds % 10) * 36).toFixed(1)})`);
      say(words, `${seconds.toFixed(unit === "s" ? 1 : 0)} ${unit}`);
    },
  };
}
