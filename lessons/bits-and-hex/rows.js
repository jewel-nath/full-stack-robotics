// The screens on which a row of bits is all: a byte as switches, as hex, two bytes, the circle of numbers with a sign, and masks on a register.

import { bitRow } from "../drawing/bits.js";
import { draggable } from "../drawing/drag.js";
import { say, svg, text } from "../drawing/draw.js";
import { HIGHEST } from "../bus/bus.js";
import { NIBBLE, POWER, RANGE, WRITES, bitsIn, field, halves, hex, placesOf, say as told, sign, signed } from "./bits.js";

const NUMBERS = [7, 6, 5, 4, 3, 2, 1, 0]; // how the bits of a register are called
export const word = (x, y, words = "", kind = "", anchor = "middle") => text(x, y, words, { class: `bits-say ${kind}`, "text-anchor": anchor });

/** Learn 1: eight switches, and what they are worth together. */
export function switches(_, { flip }) {
  const row = bitRow({ x: 48, y: 250, each: 80, high: 92, kind: "switch", press: flip });
  const [parts, whole] = [word(400, 452, "", "large"), word(400, 570, "", "huge")];
  return {
    node: [row.node, parts, whole],
    update(_, { byte }) {
      const bits = bitsIn(byte);
      row.show(bits, { above: HIGHEST });
      say(parts, `${placesOf(byte)} =`);
      say(whole, String(byte));
    },
  };
}

/** Learn 2 and Practice 1: the same byte in two halves, each with its sign, and all sixteen signs below. */
function hexed({ flip = null, hidden = false } = {}) {
  const row = bitRow({ x: 62, y: 122, each: 72, split: 56, kind: flip ? "switch" : "", press: flip });
  const middle = [(row.at(0) + row.at(3)) / 2, (row.at(4) + row.at(7)) / 2];
  const [counts, signs] = [middle.map((x) => word(x, 252, "", "large")), middle.map((x) => word(x, 352, "", "huge"))];
  const front = word(66, 352, "0x", "huge pale");
  const whole = word(400, 428, "", "large");
  const all = Array.from({ length: 16 }, (_, n) => {
    const [x, y] = [48 + (n % 8) * 89, 462 + Math.floor(n / 8) * 106];
    return svg("g", { class: "sign-cell" }, svg("rect", { x, y, width: 81, height: 96, rx: 8 }), text(x + 40, y + 49, sign(n), { class: "sign-letter" }), text(x + 40, y + 84, String(n), { class: "sign-number" }));
  });
  return {
    node: [row.node, counts, front, signs, whole, all],
    show(byte, open = true) {
      const parts = [byte >> 4, byte & 15];
      row.show(open ? bitsIn(byte) : [], { above: open ? [...NIBBLE, ...NIBBLE] : [] });
      parts.forEach((part, n) => {
        say(counts[n], open ? String(part) : "");
        say(signs[n], sign(part));
      });
      say(whole, open ? `${parts[0]} × 16 + ${parts[1]} = ${byte}` : hidden ? "?" : "");
      all.forEach((one, n) => one.classList.toggle("lit", open && parts.includes(n)));
    },
  };
}
export function hexes(_, { flip }) {
  const own = hexed({ flip });
  return { node: own.node, update: (_, { byte }) => own.show(byte) };
}
export function readHex(_, __, byte) {
  const own = hexed({ hidden: true });
  return { node: own.node, update: (_, { told: open }) => own.show(byte, open) };
}

/** Learn 3 and Practice 2: a high byte that counts 256s, and a low one. */
function pair(names) {
  const rows = [90, 290].map((y) => bitRow({ x: 178, y, each: 66 }));
  const [titles, codes] = [[names.high, names.low].map((one, n) => word(28, rows[n].y + 32, one, "strong", "start")), rows.map((row) => word(28, row.y + 66, "", "code", "start"))];
  const [counts, sum, code] = [rows.map((row) => word(row.right, row.foot + 52, "", "", "end")), word(400, 532, "", "large"), word(400, 640, "", "huge")];
  return {
    node: [rows.map((row) => row.node), titles, codes, counts, sum, code],
    show(value, open = true) {
      const parts = halves(value);
      rows.forEach((row, n) => {
        row.show(open ? bitsIn(parts[n]) : [], { above: HIGHEST });
        say(codes[n], hex(parts[n]));
      });
      say(counts[0], open ? `${parts[0]} × 256 = ${told(parts[0] * 256)}` : "");
      say(counts[1], open ? String(parts[1]) : "");
      say(sum, open ? `${hex(value, 4)} = ${told(parts[0] * 256)} + ${parts[1]} =` : "");
      say(code, open ? told(value) : "?");
    },
  };
}
export function twoBytes(names) {
  const own = pair(names);
  return { node: own.node, update: (_, { whole }) => own.show(whole) };
}
export function readPair(names, _, value) {
  const own = pair(names);
  return { node: own.node, update: (_, { told: open }) => own.show(value, open) };
}

const [MIDDLE, ROUND, BAND] = [[400, 348], 268, 44]; // of the circle
const COUNT = 256;
const around = (value, radius) => [MIDDLE[0] + radius * Math.sin((value / COUNT) * 2 * Math.PI), MIDDLE[1] - radius * Math.cos((value / COUNT) * 2 * Math.PI)];
const arc = (from, to) => `M${around(from, ROUND).join(" ")}A${ROUND} ${ROUND} 0 0 1 ${around(to, ROUND).join(" ")}`;
/** Learn 5: all 256 numbers on a circle. On its right half both ways of reading agree. */
export function circle(names, { turn }) {
  const row = bitRow({ x: 206, y: 300, each: 43, high: 56, gap: 4, split: 14 });
  const ticks = Array.from({ length: COUNT / 4 }, (_, n) => `M${around(n * 4 - 0.5, ROUND - BAND / 2).join(" ")}L${around(n * 4 - 0.5, ROUND + BAND / 2).join(" ")}`).join("");
  const marks = [[0, "0"], [64, "64"], [120, "127"], [135, "−128"], [192, "−64"], [251, "−1"]].map(([at, says]) => word(around(at, ROUND + 50)[0], around(at, ROUND + 46)[1] + 9, says, at > 250 || at === 0 ? "strong" : ""));
  const hand = svg("circle", { class: "circle-hand", r: 19 });
  const grip = svg("circle", { class: "pull-grip circle-grip", cx: MIDDLE[0], cy: MIDDLE[1], r: ROUND });
  const [plain, plainValue, minus, value] = [word(400, 196, names.noSign), word(400, 240, "", "large"), word(400, 402, names.withSign), word(400, 494, "", "huge")];
  const node = [svg("path", { class: "circle-band", d: arc(-0.5, 127.5) }), svg("path", { class: "circle-band minus", d: arc(127.5, 255.5) }), svg("path", { class: "circle-ticks", d: ticks }), marks, hand, row.node, plain, plainValue, minus, value, grip];
  const step = (by) => turn((now) => now + by);
  draggable({
    node: grip, grip, by: (right, down) => step(right - down),
    to: (x, y) => turn(() => Math.round((Math.atan2(x - MIDDLE[0], MIDDLE[1] - y) / (2 * Math.PI)) * COUNT)),
  });
  return {
    node,
    update(_, { at }) {
      const byte = Math.floor(at);
      const [x, y] = around(byte, ROUND);
      hand.setAttribute("cx", x);
      hand.setAttribute("cy", y);
      row.show(bitsIn(byte), { above: ["−128", ...HIGHEST.slice(1)], lit: byte > 127 ? [0] : [] });
      say(plainValue, String(byte));
      say(value, told(signed(byte)));
    },
  };
}

const LEFT = 172; // of the rows on a register
const LINES = [118, 312, 506];
const line = (row, title) => [word(20, row.y + 32, title, "strong", "start"), word(20, row.y + 66, "", "code", "start")];

/** Learn 7: a mask with one hole on the register that says whether the sensor sleeps. */
export function look(names, { hole }) {
  const rows = LINES.map((y, n) => bitRow({ x: LEFT, y, each: 62, kind: n === 1 ? "mask" : "", press: n === 1 ? (box) => hole(NUMBERS[box]) : null }));
  const titles = rows.map((row, n) => line(row, names.rows[n]));
  const [beam, verdict, sleeps] = [svg("path", { class: "beam" }), word(400, 672, "", "large"), word(rows[0].at(1), 40, names.sleeps, "strong")];
  return {
    node: [beam, rows.map((row) => row.node), titles, verdict, sleeps, svg("path", { class: "pointer", d: `M${rows[0].at(1)} 52V72` })],
    update(_, { hole: open }) {
      const mask = 1 << open;
      const bytes = [POWER.first, mask, POWER.first & mask];
      const x = rows[0].at(7 - open);
      rows.forEach((row, n) => {
        row.show(bitsIn(bytes[n]), { above: n ? [] : NUMBERS, lit: n === 2 ? [7 - open] : [] });
        say(titles[n][1], hex(bytes[n]));
      });
      beam.setAttribute("d", `M${x} ${rows[0].foot}V${rows[1].y}M${x} ${rows[1].foot}V${rows[2].y}`);
      say(verdict, names[bytes[2] ? "isOn" : "isOff"].replace("{n}", open));
    },
  };
}

/** Learn 8: three ways to write the register. */
export function wake(names) {
  const [old, holes, sets, result] = [["", 0], ["mask", 1], ["", 1], ["", 2]].map(([kind, n]) => bitRow({ x: LEFT, y: LINES[n], each: 62, kind }));
  const titles = [old, holes, result].map((row) => line(row, ""));
  const states = [word(old.at(1), 40, names.sleeps, "strong"), word(old.at(7), 40, names.clock, "strong"), svg("path", { class: "pointer", d: `M${old.at(1)} 52V72M${old.at(7)} 52V72` })];
  const verdict = word(400, 672, "", "large");
  const all = [old.node, holes.node, sets.node, result.node, titles[1], titles[2]];
  return {
    node: [all, titles[0], states, verdict],
    update(_, { write }) {
      const before = write === "sleep" ? POWER.clock : POWER.first | POWER.clock;
      const after = WRITES[write](before);
      const mask = { wake: ~POWER.sleep & 0xff, sleep: POWER.sleep }[write];
      old.show(bitsIn(before), { above: NUMBERS });
      holes.node.classList.toggle("away", write !== "wake");
      sets.node.classList.toggle("away", write !== "sleep");
      for (const one of [holes, sets]) one.show(bitsIn(mask ?? 0));
      result.node.classList.toggle("away", write === "nothing");
      result.show(bitsIn(after), { lit: bitsIn(before ^ after).flatMap((one, n) => (one ? [n] : [])) });
      const says = [[names.rows[0], hex(before)], mask === undefined ? ["", ""] : names.masks[write], write === "nothing" ? ["", ""] : [names.now, hex(after)]];
      titles.forEach((own, n) => own.forEach((one, k) => say(one, says[n][k])));
      say(verdict, `${names[after & POWER.sleep ? "asleep" : "awake"]}, ${names[after & POWER.clock ? "chosen" : "lost"]}`);
    },
  };
}

/** Learn 9: a 1 moves to the left until it stands at the bit that one wants to see. */
export function shift(names) {
  const [one, moved] = [150, 420].map((y) => bitRow({ x: LEFT, y, each: 62 }));
  const titles = [line(one, ""), line(moved, "")];
  const [way, says, total] = [svg("path", { class: "beam" }), word(0, 0, "", "strong"), word(400, 624, "", "large")];
  say(titles[0][1], "1");
  return {
    node: [way, one.node, moved.node, titles, says, total],
    update(_, { by }) {
      const places = Math.floor(by);
      const [from, to] = [one.at(7), moved.at(7 - places)];
      one.show(bitsIn(1), { above: NUMBERS });
      moved.show(bitsIn(1 << places), { below: HIGHEST });
      say(titles[1][1], `1 << ${places}`);
      way.setAttribute("d", `M${from} ${one.foot}V${one.foot + 60}H${to}V${moved.y}`);
      says.setAttribute("x", (from + to) / 2);
      says.setAttribute("y", one.foot + 44);
      say(says, places > 1 ? names.places.replace("{n}", places) : "");
      say(total, `1 << ${places} = ${1 << places} = ${hex(1 << places)}`);
    },
  };
}

const COMES = [0, 0.4, 0.8, 1.2]; // s after which each row stands there
/** Learn 10: a field of two bits is cleared, its new value moves to its place, and both come together. */
export function range(names) {
  const rows = [96, 254, 412, 570].map((y) => bitRow({ x: LEFT, y, each: 62, high: 66 }));
  const titles = rows.map((row, n) => line(row, names.steps[n]));
  const [left, right] = [rows[0].at(3) - 31, rows[0].at(4) + 31];
  const bracket = svg("path", { class: "pointer", d: `M${left} 60V50H${right}V60` });
  return {
    node: [rows.map((row) => row.node), titles, bracket, word((left + right) / 2, 38, names.range, "strong"), word(rows[0].at(2) - 34, 38, names.test, "", "end"), svg("path", { class: "pointer", d: `M${rows[0].at(2) - 26} 32Q${rows[0].at(2)} 32 ${rows[0].at(2)} 60` })],
    long: COMES.at(-1),
    update(time, { choice }) {
      const { cleared, shifted, whole } = field(choice);
      [RANGE.first, cleared, shifted, whole].forEach((byte, n) => {
        const seen = time >= COMES[n];
        rows[n].show(seen ? bitsIn(byte) : [], { above: n ? [] : NUMBERS, lit: [3, 4], pale: n === 2 ? [0, 1, 2, 5, 6, 7] : [] });
        say(titles[n][1], seen ? hex(byte) : "");
      });
      say(titles[2][0], names.steps[2].replace("{n}", choice));
    },
  };
}

/** Practice 3: a register of which only the hex is known. */
export function clearing(names, _, { byte, bit }) {
  const [old, after] = [LINES[0], LINES[1]].map((y) => bitRow({ x: LEFT, y, each: 62 }));
  const titles = [line(old, names.steps[0]), line(after, names.now)];
  const [x, goal] = [old.at(7 - bit), word(400, 560, "", "huge")];
  say(titles[0][1], hex(byte));
  return {
    node: [old.node, after.node, titles, word(x, 40, names.clearThis, "strong"), svg("path", { class: "pointer", d: `M${x} 52V72` }), goal],
    update(_, { told: open }) {
      old.show(open ? bitsIn(byte) : [], { above: NUMBERS, lit: [7 - bit] });
      after.show(open ? bitsIn(byte & ~(1 << bit)) : [], { lit: [7 - bit] });
      say(goal, open ? hex(byte & ~(1 << bit)) : "0x??");
    },
  };
}
