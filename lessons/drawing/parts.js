// Real parts, drawn flat: what a learner has on the table. Each is drawn from its own corner (0, 0) and put in place with a translate.
// Their colours say what kind of thing they are, as everywhere. Only the rings of a resistor and the probes of a meter have their real ones.

import { Fade, lined, pressable, say, svg, text, tint } from "./draw.js";
import { wheel } from "./robot.js";

export const place = (node, x, y, turn = 0) => svg("g", { transform: `translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}` }, node);

// ---- the breadboard: 400 holes, and under them the strips of metal that join them, as in the maker's drawing of a BusBoard BB400 ----

const ROWS = { "+": 24, "-": 39, J: 76, I: 91, H: 106, G: 121, F: 136, E: 181, D: 196, C: 211, B: 226, A: 241, P: 278, N: 293 }; // y. P and N are the + and − rail of the lower pair
const RAILS = "+-PN";
const column = (n) => 22 + (n - 1) * 15;
const COLUMNS = Array.from({ length: 30 }, (_, n) => n + 1);

/** The name of every hole, such as "J8" or "+8". A rail has five holes, a gap, five holes. */
export const HOLES = Object.keys(ROWS).flatMap((row) => COLUMNS.filter((n) => !RAILS.includes(row) || (n - 1) % 6).map((n) => row + n));

/** The strip of metal under a hole: "F8" for the five from F8 to J8, "A8" for those from A8 to E8, and "+" for a whole rail. */
export const strip = (hole) => (RAILS.includes(hole[0]) ? hole[0] : (hole[0] > "E" ? "F" : "A") + hole.slice(1));

/** All holes that are joined with this one inside the board. */
export const joined = (hole) => HOLES.filter((one) => strip(one) === strip(hole));

/**
 * A half-size breadboard, 480 × 318. `at("J8")` gives the middle of a hole. With `named` it has the letters and numbers that are printed on a real one.
 * With `press` its strips can be pressed, and `press("F8")` hears which one. `light("F8")` lights a strip, `open(true)` shows them all, and
 * `use(["J8", "+2"])` those under the holes that something sticks in.
 */
export function breadboard({ named = false, press = null } = {}) {
  const at = (name) => [column(Number(name.slice(1))), ROWS[name[0]]];
  const line = (y) => `M22 ${y}H457`;
  const sign = (x, y, one, name) => text(x, y, one, { class: `rail-sign ${name}` });
  const print = (x, y, one, far = "") => text(x, y, one, { class: `hole-name ${far}` });
  const names = () => [
    [..."JIHGFEDCBA"].map((row) => [print(9, ROWS[row] + 5, row), print(471, ROWS[row] + 5, row, "far")]),
    [1, 5, 10, 15, 20, 25, 30].map((n) => [68, 258].map((y) => print(column(n), y, n, n > 20 ? "far" : ""))),
    sign(11, 283, "+", "warm"), sign(11, 300, "−", "cool"), sign(469, 283, "+", "warm far"), sign(469, 300, "−", "cool far"),
  ];
  const metal = (holes) => { // the strip under these holes
    const [[x1, y1], [x2, y2]] = [at(holes[0]), at(holes.at(-1))];
    const slab = (name, more) => svg("rect", { class: name, x: x1 - more, y: y1 - more, width: x2 - x1 + 2 * more, height: y2 - y1 + 2 * more });
    return pressable(svg("g", { role: "button", "aria-label": `${holes[0]} … ${holes.at(-1)}` }, slab("hit", 7.5), slab("strip", 5.5)), () => press(strip(holes[0])));
  };
  const strips = new Map((press ? HOLES.filter((one) => joined(one)[0] === one) : []).map((first) => [strip(first), metal(joined(first))]));
  const node = svg("g", { class: "board" },
    svg("rect", { class: "board-body", width: 480, height: 318, rx: 10 }),
    svg("rect", { class: "board-gap", y: 151, width: 480, height: 15 }),
    svg("path", { class: "board-edge", d: "M0 57H480M0 260H480" }),
    svg("path", { class: "rail-warm", d: line(13) + line(268) }), svg("path", { class: "rail-cool", d: line(50) + line(305) }),
    [...strips.values()],
    svg("path", { class: "holes", d: HOLES.map(at).map(([x, y]) => `M${x - 2.6} ${y - 2.6}h5.2v5.2h-5.2z`).join("") }),
    sign(11, 29, "+", "warm"), sign(11, 46, "−", "cool"), sign(469, 29, "+", "warm far"), sign(469, 46, "−", "cool far"), named ? names() : []);
  return {
    node,
    at,
    light: (lit) => strips.forEach((one, name) => one.classList.toggle("lit", name === lit)),
    open: (on) => node.classList.toggle("opened-board", on),
    use(holes) {
      const used = new Set(holes.map(strip));
      strips.forEach((one, name) => one.classList.toggle("used", used.has(name)));
    },
  };
}

/**
 * AA cells in a holder, four in 190 × 220, two in 190 × 118, or one in 190 × 67. Its + lead leaves at `plus`, its − lead at `minus`. The cells are those of the ladder, laid
 * down: the lowest one begins at 0 V, and each lifts the voltage a step further. `full` is how many cells make the full voltage of the picture.
 * `fill(false)` takes them out: then one sees the signs in the holder that say how each cell goes in. `middles` are the places of the cells.
 */
export function cells({ count = 4, full = count } = {}) {
  const middles = Array.from({ length: count }, (_, n) => [95, 33 + n * 51]);
  const way = (n) => (n % 2 ? -1 : 1); // where the + of a cell looks
  const slot = ([x, y], n) => svg("g", { class: "slot" }, svg("rect", { x: x - 74, y: y - 21, width: 148, height: 42, rx: 9 }), text(x - 58 * way(n), y + 8, "−"), text(x + 58 * way(n), y + 8, "+"));
  const cell = ([x, y], n) => {
    const [low, high] = [(count - 1 - n) / full, (count - n) / full]; // parts of the full voltage at its two ends
    const fade = new Fade([x - 74 * way(n), 0], [x + 74 * way(n), 0]);
    fade.set(low, high);
    return svg("g", { class: "cell" }, fade.node, svg("rect", { x: x + 75 * way(n) - 6, y: y - 9, width: 12, height: 18, rx: 3, fill: tint(high) }), svg("rect", { x: x - 74, y: y - 21, width: 148, height: 42, rx: 9, fill: fade.paint }),
      text(x - 58 * way(n), y + 8, "−"), text(x, y + 8, "1.5 V", { class: "cell-volts" }), text(x + 58 * way(n), y + 8, "+"));
  };
  const high = 16 + count * 51;
  const node = svg("g", { class: "cells" }, svg("rect", { class: "holder", width: 190, height: high, rx: 14 }), middles.map(slot), middles.map(cell));
  return { node, plus: [190, count > 1 ? 38 : 33], minus: count > 1 ? [190, high - 38] : [0, 33], middles, fill: (on) => node.classList.toggle("empty", !on) };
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

const RINGS = ["--ring-black", "--ring-brown", "--ring-red", "--ring-orange", "--ring-yellow", "--ring-green", "--ring-blue", "--ring-violet", "--ring-grey", "--ring-white"]; // 0 to 9
const GOLD = "--ring-gold"; // 5 % more or less

/** What the first three rings of a resistor say: two digits, and how many zeros follow. Below 10 Ω that is −1, a ring of gold. */
export function digits(ohms) {
  const zeros = Math.floor(Math.log10(ohms) + 1e-9) - 1;
  const both = Math.round(ohms / 10 ** zeros);
  return [Math.floor(both / 10), both % 10, zeros];
}
/** The names of the colours of all four. */
export const rings = (ohms) => [...digits(ohms).map((one) => RINGS[one] ?? GOLD), GOLD];

/** A resistor lying on y = 0, its body `long` units long, with a wire at each end. `spots` are the middles of its four rings. */
export function resistor(ohms, long, lead) {
  const [high, slim, bulb] = [long * 0.36, long * 0.29, long * 0.23];
  const spots = [0.115, 0.36, 0.54, 0.885].map((part) => lead + long * part);
  const ring = (name, n) => {
    const tall = n % 3 ? slim : high; // the first and the last sit on the thick ends
    return svg("rect", { fill: `var(${name})`, x: spots[n] - long * 0.034, y: -tall / 2, width: long * 0.068, height: tall });
  };
  const end = (x) => svg("rect", { class: "resistor-body", x, y: -high / 2, width: bulb, height: high, rx: high * 0.32 });
  return {
    node: svg("g", { class: "resistor" },
      svg("path", { class: "resistor-lead", d: `M0 0H${2 * lead + long}`, "stroke-width": Math.max(3, long * 0.035) }),
      lined("resistor-coat", svg("rect", { class: "resistor-body", x: lead + bulb / 2, y: -slim / 2, width: long - bulb, height: slim }), end(lead), end(lead + long - bulb)),
      rings(ohms).map(ring)),
    spots,
    ends: [[0, 0], [2 * lead + long, 0]],
  };
}

let leds = 0;

/** An LED that looks to the right, 108 units long, joined at (0, 0) and (0, 44). `shine(0 to 1)` lights it, `burn(true)` ends it. */
export function led() {
  const id = `glow-${(leds += 1)}`;
  const light = svg("radialGradient", { id }, [[0.2, 0.95], [0.55, 0.4], [1, 0]].map(([offset, opacity]) => svg("stop", { offset, "stop-color": "var(--lit)", "stop-opacity": opacity })));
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

/** The jaws of a crocodile clip that bite at (x, y), from below, or turned by so many degrees. */
export const clip = ([x, y], turn = 0) => svg("g", { class: "clip", transform: `translate(${x} ${y}) rotate(${turn})` }, svg("path", { class: "clip-jaws", d: "M-8 26L-4 -3L-1 3L-2 9L-1 15L-2 26ZM8 26L4 -3L1 3L2 9L1 15L2 26Z" }), svg("rect", { class: "clip-sleeve", x: -8, y: 24, width: 16, height: 22, rx: 4 }));

/** The same where it is held: its tip at (x, y), leaning so many degrees. */
export function held(colour, [x, y], lean = 0, size = 1) {
  const [pen, angle] = [probe(colour), (lean * Math.PI) / 180];
  const long = pen.tail[1] * size;
  return { node: svg("g", { transform: `translate(${x} ${y}) rotate(${lean}) scale(${size})` }, pen.node), tail: [x - long * Math.sin(angle), y + long * Math.cos(angle)] };
}

const DIAL = { OFF: 0, "10A": 60, mA: 120, Ω: 240, V: 300 }; // where the knob points, in degrees
const SOCKETS = { "10A": 40, COM: 94, VΩmA: 148 }; // x of the holes for its leads

/**
 * A small multimeter, 188 × 322. `show("0.16", "A")` writes on its screen, `dial("10A")` turns the knob. `wanted` names the socket to be found.
 * `holes` are its sockets with their x, for a meter that has others. `sockets` and `marks` are the places of the sockets, and of the names round its dial.
 */
export function meter(wanted = "10A", holes = SOCKETS) {
  const mark = (x, y, words, name = "") => text(x, y, words, { class: `meter-mark ${name}` });
  const marks = Object.fromEntries(Object.entries(DIAL).map(([name, turn]) => [name, [94 + 62 * Math.sin((turn * Math.PI) / 180), 158 - 55 * Math.cos((turn * Math.PI) / 180)]]));
  const [number, unit] = [text(125, 60, "", { class: "digits", "text-anchor": "end" }), text(164, 60, "", { class: "digits unit", "text-anchor": "end" })];
  const hand = svg("path", { class: "dial-hand", d: "M94 158V128" });
  const sockets = Object.entries(holes);
  return {
    node: svg("g", { class: "meter" },
      svg("rect", { class: "meter-body", width: 188, height: 322, rx: 20 }),
      svg("rect", { class: "meter-screen", x: 20, y: 16, width: 148, height: 58, rx: 7 }), number, unit,
      svg("circle", { class: "dial", cx: 94, cy: 158, r: 38 }), hand, Object.entries(marks).map(([name, [x, y]]) => mark(x, y + 7, name)),
      sockets.map(([name, x]) => [svg("circle", { class: "socket", cx: x, cy: 292, r: 13 }), mark(x, 268, name, name === wanted ? "small wanted" : "small")])),
    show: (value, of = "") => {
      say(number, value);
      say(unit, value && of);
    },
    dial: (name) => (hand.style.transform = `rotate(${DIAL[name]}deg)`),
    sockets: Object.fromEntries(sockets.map(([name, x]) => [name, [x, 292]])),
    marks,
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
  const all = [["--robot", 156, 30, 0], ["--sand", 140, 26, 8], ["--thing", 150, 28, 3]]; // the colour, how wide and high, and how far to the right
  let top = 0;
  return svg("g", {}, all.slice(0, count).map(([colour, wide, high, aside]) => {
    top -= high;
    return svg("g", {}, svg("rect", { x: aside - wide / 2, y: top, width: wide, height: high, rx: 4, fill: `var(${colour})`, stroke: `var(${colour}-dark)`, "stroke-width": 2.5 }), svg("rect", { class: "pages", x: aside + wide / 2 - 12, y: top + 4, width: 12, height: high - 8 }));
  }));
}

/** One heavy book that holds something down on y = 0 round x = 0. */
export const heavyBook = () => svg("g", {}, svg("rect", { class: "book-cover", x: -80, y: -44, width: 160, height: 44, rx: 5 }), svg("rect", { class: "pages", x: 62, y: -36, width: 18, height: 28 }));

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

/** A ruler of so many cm that lies on y = 0, its 0 at x = 0, with `cm` units for one. */
export function ruler(long, cm) {
  const marks = Array.from({ length: long + 1 }, (_, n) => `M${n * cm} -18v${n % 5 ? 7 : 12}`).join("");
  return svg("g", { class: "ruler" }, svg("rect", { class: "ruler-body", x: -12, y: -18, width: long * cm + 24, height: 18, rx: 3 }), svg("path", { class: "ruler-marks", d: marks }));
}

/** An apple that hangs from (0, 0). It is 92 units wide. */
export const apple = () => svg("g", { class: "apple" }, svg("path", { class: "apple-stem", d: "M0 0V26" }), svg("path", { class: "apple-leaf", d: "M3 20Q14 0 38 6Q28 26 3 20Z" }), svg("path", { class: "apple-body", d: "M0 30C-12 18 -46 20 -46 58C-46 92 -24 114 -8 110Q0 107 8 110C24 114 46 92 46 58C46 20 12 18 0 30Z" }));

/**
 * A spring balance that hangs from (0, 0): the harder something pulls at its hook, the longer its spring. `most` newtons are `long` units.
 * `pull(newtons)` stretches it, and gives back the y of its hook.
 */
export function springBalance(most, long) {
  const [TOP, ZERO] = [34, 96]; // of its tube, and where the pointer stands when nothing hangs there
  const spring = svg("path", { class: "spring" });
  const [mark, rod] = [svg("path", { class: "balance-mark" }), svg("path", { class: "balance-rod" })];
  const marks = Array.from({ length: most * 5 + 1 }, (_, n) => `M-31 ${ZERO + (n * long) / (most * 5)}h${n % 5 ? 11 : 20}`).join("");
  return {
    node: svg("g", { class: "spring-balance" }, rod, svg("path", { class: "balance-rod", d: "M0 0V36" }), svg("rect", { class: "balance-tube", x: -34, y: TOP, width: 68, height: ZERO - TOP + long + 26, rx: 12 }), svg("path", { class: "balance-marks", d: marks }), spring, mark),
    zero: ZERO,
    pull(newtons) {
      const y = ZERO + (Math.min(newtons, most) / most) * long;
      const [turns, from] = [9, TOP + 8];
      const step = (y - 8 - from) / turns;
      spring.setAttribute("d", `M0 ${from}${Array.from({ length: turns }, (_, n) => `L${n % 2 ? -11 : 11} ${from + (n + 0.5) * step}`).join("")}L0 ${y - 8}V${y}`);
      mark.setAttribute("d", `M-31 ${y}H31`);
      const hook = ZERO + long + 52 + (y - ZERO);
      rod.setAttribute("d", `M0 ${y}V${hook}`);
      return hook;
    },
  };
}
