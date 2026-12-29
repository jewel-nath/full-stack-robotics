// The screens of Build: a hand that counts in binary, eight paper slips, Python's answers, and the frame of a sensor byte by byte.

import { bitRow } from "../drawing/bits.js";
import { pressable, say, svg, text } from "../drawing/draw.js";
import { program } from "../drawing/program.js";
import { FRAME, ONE_OFF, PARTS, TWO_OFF, decode, hex, placesOf, say as told, sumOf } from "./bits.js";
import { ANSWERS, PROGRAM, PYTHON } from "./programs.js";
import { word } from "./rows.js";

const FINGERS = [ // of a left hand that lies on the table, from the little finger to the thumb: its place and how far it is turned
  { worth: 16, x: 236, y: 268, long: 220, wide: 62, turn: -9 }, { worth: 8, x: 316, y: 172, long: 290, wide: 68, turn: -3 }, { worth: 4, x: 398, y: 140, long: 320, wide: 70, turn: 0 }, { worth: 2, x: 480, y: 180, long: 290, wide: 68, turn: 4 },
  { worth: 1, x: 640, y: 372, long: 230, wide: 72, turn: 42 },
];
const ALL = 31;
/** Build 1: each finger that presses on the table is a 1. */
export function hand(_, { finger }) {
  const round = (x, y, width, height, rx, more = {}) => svg("rect", { x, y, width, height, rx, ...more });
  const shapes = (name) => [...FINGERS.map(({ x, y, long, wide, turn }) => round(x - wide / 2, y, wide, long, wide / 2, { class: name, transform: `rotate(${turn} ${x} ${y})` })), round(212, 388, 312, 214, 78, { class: name }), round(276, 520, 180, 260, 60, { class: name })];
  const tips = FINGERS.map(({ worth, x, y, wide, turn }) => pressable(svg("g", { class: "finger-tip", transform: `rotate(${turn} ${x} ${y})`, role: "button", "aria-label": String(worth) },
    svg("circle", { class: "tip-ring", cx: x, cy: y + wide / 2 + 5, r: wide / 2 - 6 }), text(x, y + wide / 2 + 15, String(worth), { transform: `rotate(${-turn} ${x} ${y + wide / 2 + 5})` }), svg("rect", { class: "hit", x: x - wide / 2, y, width: wide, height: 120, rx: 30 })), () => finger(worth)));
  const [sum, total] = [word(28, 82, "", "large", "start"), word(690, 82, "", "huge", "end")];
  return {
    node: [svg("g", { class: "own-hand" }, shapes("hand-edge"), shapes("hand-skin")), tips, sum, total],
    update(_, { fingers, told: open }) {
      tips.forEach((one, n) => one.classList.toggle("on", Boolean(fingers & FINGERS[n].worth)));
      say(sum, `${placesOf(fingers)} =`);
      say(total, fingers === ALL && !open ? "?" : String(fingers));
    },
  };
}

const TURN = 0.28; // s for each slip
/** Build 2: 1 is added to eight ones. */
export function slips(names) {
  const row = bitRow({ x: 92, y: 300, each: 70, high: 96 });
  const over = word(48, 362, "1", "huge");
  const [carry, says] = [word(0, 262, "+1", "strong"), word(400, 500, "", "large")];
  let since = 0;
  let was = 0;
  return {
    node: [row.node, over, carry, says],
    open: () => ([since, was] = [99, 0]),
    update(_, { ticks }, seconds) {
      const step = ticks.has(2) ? 3 : ticks.has(1) ? 2 : ticks.has(0) ? 1 : 0;
      if (step !== was) [since, was] = [0, step];
      since += seconds;
      const turned = step < 2 ? 0 : step === 2 ? 1 : Math.min(8, 1 + Math.floor(since / TURN));
      row.show(step ? Array.from({ length: 8 }, (_, n) => (n >= 8 - turned ? 0 : 1)) : []);
      carry.classList.toggle("away", step < 1 || turned > 7);
      carry.setAttribute("x", row.at(7 - Math.min(7, turned)));
      over.classList.toggle("away", turned < 8);
      say(says, step === 3 && turned === 8 ? names.offTable : "");
    },
  };
}

/** Build 3: what Python says to each line, as soon as it is ticked off. */
export function python(names) {
  const rows = PYTHON.map(([line, answer], n) => ({ line: text(56, 150 + n * 98, `>>> ${line}`.replaceAll(" ", "\u00a0"), { class: "code-text shell-line", "text-anchor": "start" }), answer: text(56, 190 + n * 98, "", { class: "code-text shell-answer", "text-anchor": "start" }), says: answer }));
  return {
    node: [svg("rect", { class: "shell", x: 24, y: 40, width: 752, height: 610, rx: 14 }), word(56, 92, names.shell, "small quiet", "start"), rows.map((one) => [one.line, one.answer])],
    update(_, { ticks }) {
      rows.forEach(({ line, answer, says }, n) => {
        line.classList.toggle("lit", ticks.size === n);
        say(answer, ticks.has(n) ? says : "");
      });
    },
  };
}

const ROW = 59;
/** The frame, one row for each of its parts. `show(frame, { lit, values, changed })`: which part is spoken of, whether the numbers stand beside it, and which bytes are broken. */
function parts(names, y) {
  let from = 0;
  const rows = PARTS.map(([name, count], n) => {
    const first = from;
    from += count;
    const own = y + n * ROW;
    const cells = Array.from({ length: count }, (_, k) => ({ box: svg("rect", { class: "frame-box", x: 24 + k * 66, y: own, width: 60, height: 50, rx: 6 }), byte: text(54 + k * 66, own + 35, "", { class: "code-text frame-byte" }) }));
    return { name, first, cells, value: word(776, own + 35, "", "strong", "end"), node: svg("g", { class: "frame-part" }, svg("rect", { class: "frame-lit", x: 14, y: own - 4, width: 772, height: ROW - 1, rx: 8 }), cells.map((one) => [one.box, one.byte]), word(236, own + 34, names.parts[n], "", "start")) };
  });
  return {
    node: rows.map((one) => [one.node, one.value]),
    show(frame, { lit = [], values = null } = {}) {
      rows.forEach(({ name, first, cells, value, node }) => {
        node.classList.toggle("lit", lit.includes(name));
        say(value, values?.[name] ?? "");
        cells.forEach(({ box, byte }, k) => {
          say(byte, hex(frame[first + k]).slice(2));
          box.classList.toggle("broken", frame[first + k] !== FRAME[first + k]);
        });
      });
    },
  };
}

const degrees = (value) => `${told(value, 2)}°`;
/** The words beside each part, from what a program makes of the frame. */
function valuesOf(frame) {
  const { heading, pitch, roll, push } = decode(frame);
  return { heading: degrees(heading), pitch: degrees(pitch), roll: degrees(roll), ahead: `${told(push[0])} mg`, side: `${told(push[1])} mg`, up: `${told(push[2])} mg` };
}

/** Build 4: the pitch, by hand. */
export function byHand(names) {
  const own = parts(names, 60);
  return { node: own.node, update: (_, { told: open }) => own.show(FRAME, { lit: ["pitch"], values: open ? { pitch: valuesOf(FRAME).pitch } : null }) };
}

/** Build 5: the program, and beside each line what it has printed. */
export function code() {
  const card = program({ x: 14, y: 12, wide: 772, source: PROGRAM, most: 25.4 });
  const line = 38.1; // units, 1.5 times the letters
  const answers = Object.entries(ANSWERS).map(([n, says]) => text(762, 24 + line * (Number(n) + 0.7), says, { class: "code-text shell-answer", "text-anchor": "end" }));
  return {
    node: [card.node, answers],
    update(_, { ticks, block }) {
      card.show({ line: block ?? -1 });
      for (const one of answers) one.classList.toggle("away", !ticks.has(2));
    },
  };
}

/** Build 6: a broken byte, and two that cancel. */
export function broken(names) {
  const own = parts(names, 24);
  const verdict = word(400, 660, "", "large");
  return {
    node: [own.node, verdict],
    update(_, { two, ticks, told: open }) {
      const frame = two ? TWO_OFF : ONE_OFF;
      const known = two ? open : ticks.has(1);
      const [sum, sent] = [sumOf(frame), frame.at(-1)];
      own.show(frame, { lit: two ? ["pitch", "roll"] : ["pitch"], values: known ? { ...valuesOf(frame), sum: hex(sum) } : null });
      say(verdict, known ? names[sum === sent ? "fits" : "fitsNot"] : "");
    },
  };
}
