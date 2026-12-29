// The screens on which bits meet a robot: two bytes on their way, a gyro whose sign was forgotten, and the numbers with a point that a computer can hit.

import { place } from "../drawing/parts.js";
import { chip } from "../drawing/chip.js";
import { say, svg } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { SLOW, wheel } from "../drawing/robot.js";
import { EXACT, LEVEL, PER_DEGREE, PER_G, STILL, TURNING, both, halves, hex, say as told, signed16, swapped } from "./bits.js";
import { word } from "./rows.js";

const soft = (part) => {
  const t = Math.max(0, Math.min(1, part));
  return t * t * (3 - 2 * t);
};

/** A card with a byte on it, its middle at (0, 0). `to(x, y)` puts it somewhere. */
function card(byte) {
  const node = svg("g", { class: "byte-card" }, svg("rect", { x: -62, y: -34, width: 124, height: 68, rx: 9 }), word(0, 12, hex(byte), "code"));
  return { node, to: (x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`) };
}

const WAY = { from: 235, to: [660, 520], y: 172, starts: [0.1, 0.9], lasts: 1.1 };
/** Learn 4: two bytes come one after the other. After the answer both ways of putting them together stand below. */
export function order(names) {
  const sensor = chip("MPU");
  const cards = LEVEL.map(card);
  const marks = [names.second, names.first].map((one, n) => word(WAY.to[1 - n], WAY.y + 68, one, "small"));
  const whole = both(...LEVEL);
  const rows = [[whole, 0], [swapped(whole), 1]].map(([value, n]) => svg("g", {}, word(40, 372 + n * 172, names.orders[n], "strong", "start"), word(40, 432 + n * 172, `${hex(value, 4)} = ${told(value)}`, "large", "start"), word(760, 432 + n * 172, `${told(value / PER_G, n ? 3 : 0)} g`, "huge", "end")));
  return {
    node: [svg("path", { class: "data-way", d: `M170 ${WAY.y}H740` }), place(sensor.node, 26, 80), cards.map((one) => one.node), marks, rows],
    long: 4,
    update(time, { tried }) {
      cards.forEach((one, n) => one.to(WAY.from + (WAY.to[n] - WAY.from) * soft((time - WAY.starts[n]) / WAY.lasts), WAY.y));
      marks.forEach((one, n) => one.classList.toggle("away", time < WAY.starts[1 - n] + WAY.lasts));
      for (const one of rows) one.classList.toggle("away", !tried);
    },
  };
}

const R = 46; // of the robot's wheel
/** A robot on two wheels, seen from the side. `show(x, lean, way)`: where it stands, how many degrees it leans to the right, and how far it has rolled. */
function balancer() {
  const own = wheel(R);
  const body = svg("g", {}, svg("rect", { class: "robot-body", x: -38, y: -190, width: 76, height: 196, rx: 16 }), svg("path", { class: "robot-band", d: "M-38 -58H38" }), svg("circle", { class: "robot-eye", cx: 17, cy: -152, r: 11 }), svg("circle", { class: "robot-pupil", cx: 21, cy: -152, r: 5 }));
  const node = svg("g", { class: "robot" }, body, own.node);
  return {
    node,
    show(x, y, lean) {
      node.setAttribute("transform", `translate(${x} ${y - R})`);
      body.setAttribute("transform", `rotate(${lean})`);
      own.turn((x / R) * SLOW);
    },
  };
}

const FLOOR = 590;
/** Learn 6: the same two bytes with and without a sign. */
export function balance(names) {
  const [left, right] = [balancer(), balancer()];
  const cards = STILL.map(card);
  cards.forEach((one, n) => one.to(330 + n * 140, 60));
  const value = both(...STILL);
  const sides = [[210, names.unsigned, value], [600, names.signed, signed16(value)]].map(([x, name, one]) => svg("g", {}, word(x, 160, name, "code"), word(x, 218, told(one), "large"), word(x, 272, `÷ ${PER_DEGREE} = ${told(one / PER_DEGREE, one < 0 ? 3 : 0)}${names.each}`, "strong")));
  const after = [svg("path", { class: "parting", d: "M410 130V670" }), right.node, sides, word(210, 650, names.falls), word(600, 650, names.stands)].flat();
  return {
    node: [cards.map((one) => one.node), svg("path", { class: "floor", d: `M20 ${FLOOR}H780` }), left.node, after],
    long: 3.4,
    update(time, { tried }) {
      for (const one of after) one.classList.toggle("away", !tried);
      const away = tried ? soft((time - 0.5) / 1.1) : 0; // it drives off to the right, and so it falls to the left
      const lean = tried ? -84 * Math.max(0, Math.min(1, (time - 0.7) / 0.9)) ** 2 : 0;
      left.show(tried ? 110 + 200 * away : 400, FLOOR, lean + 0.6 * Math.sin(time * 5));
      right.show(600 + 3 * Math.sin(time * 4), FLOOR, 0.8 * Math.sin(time * 4 + 1));
    },
  };
}

const [RULER, LENS] = [{ x: 70, wide: 660, to: 0.5, y: 190 }, { first: 250, gap: 240, y: 470 }];
/** Learn 11: two steps on a ruler, and its place 0.3 under a very strong lens. */
export function near(names) {
  const x = (value) => RULER.x + (value / RULER.to) * RULER.wide;
  const ruler = svg("path", { class: "ruler-line", d: `M${RULER.x} ${RULER.y}H${RULER.x + RULER.wide}${[0, 1, 2, 3, 4, 5].map((n) => `M${x(n / 10)} ${RULER.y - 13}V${RULER.y + 13}`).join("")}` });
  const numbers = [0, 1, 2, 3, 4, 5].map((n) => word(x(n / 10), RULER.y + 48, String(n / 10)));
  const jumps = [[0, 0.1, "+ 0.1"], [0.1, 0.3, "+ 0.2"]].map(([from, to, says]) => ({ way: svg("path", { class: "jump", pathLength: 1, d: `M${x(from)} ${RULER.y - 16}Q${(x(from) + x(to)) / 2} ${RULER.y - 110} ${x(to)} ${RULER.y - 16}` }), words: word((x(from) + x(to)) / 2, RULER.y - 78, says, "strong") }));
  const hits = [-1, 0, 1, 2].map((n) => LENS.first + n * LENS.gap).filter((at) => at > 20 && at < 780);
  const truth = LENS.first + EXACT * LENS.gap;
  const lens = svg("g", {},
    svg("path", { class: "lens-edge", d: `M${x(0.3)} ${RULER.y + 62}L30 ${LENS.y - 92}M${x(0.3)} ${RULER.y + 62}L770 ${LENS.y - 92}` }), svg("rect", { class: "lens", x: 20, y: LENS.y - 92, width: 760, height: 250, rx: 16 }),
    svg("path", { class: "ruler-line", d: `M30 ${LENS.y}H770` }), hits.map((at) => svg("circle", { class: "hit-dot", cx: at, cy: LENS.y, r: 13 })),
    svg("path", { class: "true-line", d: `M${truth} ${LENS.y - 46}V${LENS.y + 14}` }), word(truth + 4, LENS.y - 58, names.trueOne, "small"), word(LENS.first - 12, LENS.y + 52, "0.3", "strong"), word(LENS.first - 12, LENS.y + 84, names.nearest, "small"),
    word(LENS.first + LENS.gap, LENS.y + 52, "0.1 + 0.2", "strong"), word(LENS.first + LENS.gap, LENS.y + 84, names.neighbour, "small"), svg("path", { class: "pointer", d: `M${LENS.first} ${LENS.y + 104}V${LENS.y + 116}H${LENS.first + LENS.gap}V${LENS.y + 104}` }), word(LENS.first + LENS.gap / 2, LENS.y + 146, "0.000 000 000 000 000 06", "small"), word(400, LENS.y + 200, names.dots, "small"));
  return {
    node: [ruler, numbers, jumps.map((one) => [one.way, one.words]), lens], long: 4,
    update(time, { tried }) {
      jumps.forEach(({ way, words }, n) => {
        const part = tried ? 1 : soft((time - 0.2 - n * 0.9) / 0.8);
        way.style.strokeDasharray = `${part} 1`;
        words.classList.toggle("away", part < 0.5);
      });
      lens.classList.toggle("away", !tried);
    },
  };
}

/** Practice 4: what the program shows, and after the right answer the bytes behind it. */
export function headings(names) {
  const columns = [[0, "start"], [150, "end"], [380, "end"], [600, "end"]];
  const own = table({ x: 100, y: 120, wide: 600, columns, line: 84, head: names.headings });
  return {
    node: own.node,
    update: (_, { told: open }) => own.show(TURNING.map((one, n) => [`${n + 1}.`, (swapped(one) / 100).toFixed(2), ...(open ? [halves(swapped(one)).map((byte) => hex(byte).slice(2)).join(" "), (one / 100).toFixed(2)] : ["?", "?"])])),
  };
}
