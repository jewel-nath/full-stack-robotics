// The boards of Practice: five parts that wait to be placed, four capacitors round a chip, a chip that is turned half round, and a board with three faults.

import { follow, pressable, svg } from "../drawing/draw.js";
import { at, disc, line, rect, said, see } from "./parts.js";

const FAULTS = ["usb", "can", "antenna"];
/** What to say after something was pressed: `found` are the faults so far, `last` is what was pressed. */
export const judgeFaults = (found, last) => (found.length === FAULTS.length ? "right" : last && !FAULTS.includes(last) ? last : ["none", "one", "two"][found.length]);
export const isFault = (name) => FAULTS.includes(name);

const zigzag = (x, y, step, count) => line("antenna-line", `M${x} ${y}${Array.from({ length: count }, (_, n) => `h${n % 2 ? -22 : 22}v${step}`).join("")}`);

/** 0: five parts below an empty board. Once the order is right they go to their places, one after the other. */
function waiting(names) {
  const legs = (x, y) => [-1, 1].map((side) => rect("copper-pad", x + side * 21 - 7, y - 11, 14, 22, 2));
  const chipOf = (x, wide, high) => rect("part-dark", x - wide / 2, -high / 2, wide, high, 6);
  const small = (x, y) => [legs(x, y), rect("part-sand", x - 16, y - 11, 32, 22, 2)];
  const things = [
    { node: [rect("part-metal", -44, -38, 88, 76, 6), rect("part-slot-white", -44, -24, 22, 48, 4), said(names.usb, 10, 9)], from: [80, 560], to: [116, 250] },
    { node: [rect("part-white", -34, -34, 68, 68, 6), disc("sensor-eye", 0, 0, 13)], word: names.light, from: [204, 560], to: [590, 86] },
    { node: [chipOf(-34, 62, 62), rect("part-metal", 12, -30, 60, 60, 12), small(-34, 52), rect("part-dark", 20, 42, 44, 22, 3)], word: names.buck, from: [390, 560], to: [270, 230] },
    { node: [chipOf(0, 108, 108), small(-86, -20), said(names.brain, 0, 9, "on-dark")], from: [604, 560], to: [520, 250] },
    { node: [rect("part-white", -18, -11, 36, 22, 3), disc("part-lamp", 0, 0, 8)], word: names.led, from: [738, 560], to: [400, 360] },
  ].map((one, n) => {
    const badge = svg("g", {}, disc("order-badge", 0, 0, 20), said(String(n + 1), 0, 9));
    const word = said(one.word ?? "", 0, 0, "on-mask");
    return { ...one, n, badge, word, group: svg("g", {}, one.node), now: one.from };
  });
  let time = 0;
  return {
    node: [rect("board-piece", 80, 40, 640, 400, 14), [[110, 70], [690, 410], [110, 410]].map(([x, y]) => disc("plan-screw", x, y, 13)), things.map(({ group, word, badge }) => [group, word, badge])],
    update(_, { told }, passed) {
      time = told ? time + passed : 0;
      for (const one of things) {
        const there = time > one.n * 0.55;
        one.now = one.now.map((where, axis) => follow(where, (there ? one.to : one.from)[axis], passed * 7));
        at(one.group, ...one.now);
        const low = one.n === 1 || one.n === 2 ? 98 : 62;
        at(one.word, one.now[0], one.now[1] + low);
        one.word.classList.toggle("off-board", !there);
        see(one.badge, there);
        at(one.badge, one.now[0] - [46, 46, 78, 60, 40][one.n], one.now[1] - [46, 40, 44, 66, 24][one.n]);
      }
    },
  };
}

/** 1: a chip with three supply pins and four capacitors. D sits on the wrong side of it. */
function four(names) {
  const [L, R, T, F] = [270, 530, 230, 490]; // the body of the chip
  const leg = (x, y, upright, supply) => rect(supply ? "supply-pin" : "copper-pad", x - (upright ? 9 : 17), y - (upright ? 17 : 9), upright ? 18 : 34, upright ? 34 : 18, 3);
  const pins = [
    ...[270, 315, 360, 405, 450].map((y) => [leg(L - 12, y, false, y === 405), leg(R + 12, y, false, y === 315)]),
    ...[310, 355, 400, 445, 490].map((x) => [leg(x, T - 12, true, x === 355), leg(x, F + 12, true, false)]),
  ];
  const cap = (x, y, large = false) => {
    const [w, h] = large ? [46, 92] : [30, 58];
    return [rect("copper-pad", x - w / 2, y - h / 2 - 7, w, 22, 3), rect("copper-pad", x - w / 2, y + h / 2 - 15, w, 22, 3), rect("part-sand", x - w / 2 + 3, y - h / 2 + 8, w - 6, h - 16)];
  };
  const all = [
    { letter: "A", kind: names.small, x: 610, y: 334, tag: [686, 318], pin: [R + 24, 315] }, { letter: "B", kind: names.large, x: 694, y: 180, large: true, tag: [694, 76], pin: [R + 24, 315] },
    { letter: "C", kind: names.small, x: 330, y: 154, tag: [262, 136], pin: [355, T - 24] }, { letter: "D", kind: names.small, x: 610, y: 456, tag: [686, 440], pin: [L - 24, 405] },
  ];
  const lines = all.map(({ letter, x, y, pin }) => ({ letter, node: line("thin-line plain", `M${x} ${y - (letter === "B" ? -46 : letter === "C" ? -29 : 29)}L${pin.join(" ")}`) }));
  return {
    node: [rect("board-piece", 60, 40, 710, 600, 14), pins, rect("part-dark", L, T, R - L, F - T, 10), said(names.chip, 400, 330, "on-dark"), all.map(({ letter, kind, x, y, large, tag }) => [cap(x, y, large), said(letter, tag[0], tag[1], "on-mask letter"), said(kind, tag[0], tag[1] + 44, "on-mask")]), lines.map((one) => one.node)],
    update(_, { told }) {
      for (const { letter, node } of lines) node.classList.toggle("wrong", told && letter === "D");
    },
  };
}

/** 3: three things are wrong here, and three are right. */
function faults(names, state) {
  const [X, Y] = [40, 90];
  const hit = (name, x, y, wide, high) => {
    const node = svg("g", { role: "button", "aria-label": name }, rect("hit", x, y, wide, high, 8));
    return { name, node: pressable(node, () => state.pressed(name)), ring: svg("ellipse", { class: "fault-ring", cx: x + wide / 2, cy: y + high / 2, rx: wide / 2 + 8, ry: high / 2 + 8 }) };
  };
  const spots = [hit("usb", 120, 200, 120, 120), hit("can", 586, 322, 100, 100), hit("antenna", 300, 60, 74, 160), hit("led", 118, 402, 100, 72), hit("small", 556, 226, 76, 58), hit("hole", 652, 10, 58, 58)];
  return {
    node: svg("g", { transform: `translate(${X} ${Y})` }, rect("board-piece", 0, 0, 720, 500, 14), [[36, 39], [681, 39], [36, 461], [681, 461]].map(([x, y]) => disc("plan-screw", x, y, 16)),
      rect("part-metal", 130, 212, 100, 96, 6), rect("part-slot-white", 130, 230, 26, 60, 4), said(names.usb, 190, 269),
      rect("module-board", 304, 70, 300, 140, 4), rect("module-can", 384, 86, 206, 108, 4), zigzag(330, 84, 22, 5), said(names.brain, 487, 149),
      rect("copper-pad", 574, 206, 18, 26, 3), rect("copper-pad", 574, 238, 40, 16, 3), rect("copper-pad", 574, 262, 40, 16, 3), rect("part-sand", 578, 250, 32, 16),
      rect("part-block", 440, 310, 130, 124, 6), [342, 402].map((y) => [disc("part-metal", 500, y, 23), line("part-slot thick", `M484 ${y}h32`)]), rect("block-mouth", 556, 326, 14, 34), rect("block-mouth", 556, 386, 14, 34),
      disc("can-top", 636, 372, 44), line("can-stripe", "M612 336A44 44 0 0 0 612 408Z"),
      rect("part-white", 146, 430, 44, 26, 3), disc("part-lamp", 168, 443, 9), said(names.led, 168, 424, "on-mask"), said(names.motor, 505, 466, "on-mask"), said(names.can, 644, 382), said(names.small, 668, 262, "on-mask"),
      spots.map(({ ring, node }) => [ring, node])),
    update(_, { found }) {
      for (const { name, ring } of spots) see(ring, found.includes(name));
    },
  };
}

export const quiz = (state, turning) => ({
  "practice-0": waiting, "practice-1": four, "practice-2": (names) => turning(names, 4, ({ told }) => ({ turn: told ? 90 : -90 })), "practice-3": (names) => faults(names, state),
});
