// A balance with two pans: the sign = as a thing that one can see. What lies on a pan stands for a number: weights that can be counted or read, and
// closed packets for what nobody knows yet. Below it the same is written in numbers or letters, each = right under the post.

import { follow, pressable, say, svg, text } from "./draw.js";

const [POST, TOP, ARM, HANG] = [400, 84, 226, 292]; // x of the post, y of the beam, half of the beam, and how far below it the pans hang
const PAN = 146; // half as wide as a pan is
const LEAN = 8; // degrees, for the eye: as far as it tips. A real one would go down all the way
const FULL = 4; // so much more on one side tips it that far
const GAP = 4; // between two things
const FLIGHT = 150; // units: from so far above a thing comes, and there it goes
const PACE = 5; // of everything that moves: see follow()
const LINE = { first: 548, high: 60, tall: 76, both: 98, aside: 40, most: 3 }; // what is written: the first line, how high one is, also with a flat line in it and with another such line below, and how far from the = the words begin

// ---- things for a pan ----

/**
 * So many equal things of a kind, side by side and on each other: "weight", "packet", "mass", a large weight with any number on it, or "slip", for what is
 * taken away and so has no weight. Each is `worth` so much. They stand round x = `at`, in rows of `across`, and `only` keeps a part of each, such as the half of a weight.
 */
export function heap(kind, count, words, worth, { across = 3, wide = 54, high = 46, at = 0, id = kind, only = 1 } = {}) {
  const columns = Math.min(across, count);
  return Array.from({ length: count }, (_, n) => ({
    id: `${id}-${n}`, kind, words, worth: worth * only, wide: wide * only, high,
    x: at + ((n % across) - (columns - 1) / 2) * (wide + GAP) - (wide * (1 - only)) / 2, y: -Math.floor(n / across) * (high + GAP),
  }));
}
/** One weight as large as its number asks for. */
export function mass(worth, { words = String(Math.round(worth * 100) / 100), at = 0, id = "mass", wide = Math.max(62, 24 * words.length, 22 * Math.cbrt(worth) + 4) } = {}) {
  return heap("mass", 1, words, worth, { wide, high: wide * 0.8, at, id });
}
const total = (side) => side.reduce((sum, { worth }) => sum + worth, 0);

const SHAPES = {
  weight: ({ wide, high }) => [svg("rect", { class: "weight-block", x: -wide / 2, y: -high, width: wide, height: high, rx: 5 })],
  packet: ({ wide, high }) => [svg("path", { class: "packet-body", d: `M${-wide / 2} ${-high + 9}l6 -9h${wide - 12}l6 9V-4q0 4 -4 4h${8 - wide}q-4 0 -4 -4z` }), svg("path", { class: "packet-fold", d: `M${-wide / 2} ${-high + 11}h${wide}` })],
  mass: ({ wide, high }) => [svg("circle", { class: "weight-ring", cy: -high - 2, r: 10 }), svg("path", { class: "weight-block", d: `M${-wide / 2} -7L${-wide * 0.37} ${-high + 8}q2 -8 10 -8h${wide * 0.74 - 20}q8 0 10 8L${wide / 2} -7q1 7 -6 7h${12 - wide}q-7 0 -6 -7z` })],
  slip: ({ wide, high }) => [svg("rect", { class: "weight-slip", x: -wide / 2, y: -high, width: wide, height: high, rx: 6 })],
};
const middle = { weight: 0.5, packet: 0.42, mass: 0.44, slip: 0.5 }; // where the words stand, as a part of the height

/** The = in a ring: yellow while it is true, ≠ when it is not. */
export function sign(x, y) {
  const words = text(0, 17, "=", { class: "equal-sign" });
  const node = svg("g", { class: "equal-badge", transform: `translate(${x} ${y})` }, svg("circle", { r: 34 }), words);
  return { node, show: (equal) => (node.classList.toggle("level", equal), say(words, equal ? "=" : "≠")) };
}

export class Balance {
  now = { lean: 0 };
  lying = [new Map(), new Map()]; // on each pan, by the names of the things

  /** `press(side, name)` hears a thing that was touched, 0 is the left side. Without it nothing can be. */
  constructor(press) {
    this.press = press;
    this.beam = svg("g", {}, svg("path", { class: "balance-beam", d: `M${-ARM} 0H${ARM}` }), [-ARM, ARM].map((x) => svg("circle", { class: "balance-end", cx: x, r: 9 })));
    this.pans = [0, 1].map(() => {
      const things = svg("g");
      return { things, node: svg("g", {}, svg("path", { class: "balance-strings", d: `M${8 - PAN} 0L0 ${-HANG}L${PAN - 8} 0` }), things, svg("path", { class: "balance-pan", d: `M${-PAN} 0H${PAN}Q${PAN - 12} 20 ${PAN - 40} 20H${40 - PAN}Q${12 - PAN} 20 ${-PAN} 0Z` })) };
    });
    this.sign = sign(POST, TOP);
    this.lines = Array.from({ length: LINE.most }, () => new Line());
    this.node = svg("g", { class: "balance" },
      svg("path", { class: "balance-post", d: `M${POST - 9} ${TOP}h18l6 364h70q8 0 8 9v9H${POST - 93}v-9q0 -9 8 -9h70z` }), this.pans.map((one) => one.node), this.beam, this.sign.node, this.lines.map((one) => one.node));
  }

  /**
   * What lies on the left and on the right pan, and the lines below. `how` things change: "fly" lets them come and go through the air, "stay" changes them
   * where they are, and "once" shows the end at once.
   */
  show([left, right], lines = [], how = "fly") {
    const more = total(right) - total(left);
    this.level = Math.abs(more) < 1e-6;
    this.goal = this.level ? 0 : Math.sign(more) * LEAN * Math.min(1, 0.35 + (0.65 * Math.abs(more)) / FULL);
    [left, right].forEach((side, n) => this.load(n, side, how));
    let y = LINE.first;
    this.lines.forEach((line, n) => {
      const [tall, next] = [lines[n], lines[n + 1]].map((one) => Array.isArray(one?.right));
      line.write(tall ? y - 8 : y, lines[n], n === lines.length - 1);
      y += tall ? (next ? LINE.both : LINE.tall) : LINE.high;
    });
    if (how === "once") this.now.lean = this.goal;
  }

  load(side, things, how) {
    const lying = this.lying[side];
    const wanted = new Map(things.map((one) => [`${one.id} ${one.kind} ${one.words} ${one.wide.toFixed(1)}`, one]));
    for (const [name, one] of wanted) {
      if (!lying.has(name)) lying.set(name, this.make(side, name, one, how));
      Object.assign(lying.get(name), { toX: one.x, toY: one.y, gone: false });
    }
    for (const [name, one] of lying) if (!wanted.has(name) && !one.gone) Object.assign(one, { gone: true, toY: one.toY - (how === "fly" ? FLIGHT : 0) });
  }

  make(side, name, one, how) {
    const { kind, words, wide, high, x, y, from = [x, how === "fly" ? y - FLIGHT : y] } = one;
    const node = svg("g", { class: `on-pan ${kind}` }, SHAPES[kind](one), text(0, -high * middle[kind] + 10, words, { class: "on-pan-words" }), svg("rect", { class: "hit", x: -wide / 2, y: -high, width: wide, height: high }));
    if (this.press) pressable(node, () => this.press(side, one.id));
    this.pans[side].things.append(node);
    const [startX, startY] = how === "once" ? [x, y] : from;
    return { node, x: startX, y: startY, seen: how === "once" || one.from ? 1 : 0 };
  }

  update(seconds) {
    const { now, pans, lying } = this;
    const share = seconds * PACE;
    now.lean = follow(now.lean, this.goal, share);
    this.sign.show(this.level);
    this.beam.setAttribute("transform", `translate(${POST} ${TOP}) rotate(${now.lean.toFixed(3)})`);
    const lean = (now.lean * Math.PI) / 180;
    pans.forEach(({ node }, side) => {
      const way = side ? 1 : -1;
      node.setAttribute("transform", `translate(${(POST + way * ARM * Math.cos(lean)).toFixed(2)} ${(TOP + HANG + way * ARM * Math.sin(lean)).toFixed(2)})`);
      for (const [name, one] of lying[side]) {
        Object.assign(one, { x: follow(one.x, one.toX, share), y: follow(one.y, one.toY, share), seen: follow(one.seen, one.gone ? 0 : 1, share * 1.4) });
        one.node.setAttribute("transform", `translate(${one.x.toFixed(2)} ${one.y.toFixed(2)})`);
        one.node.style.opacity = one.seen.toFixed(2);
        if (one.gone && one.seen < 0.02) {
          one.node.remove();
          lying[side].delete(name);
        }
      }
    });
    for (const one of this.lines) one.update();
  }
}

/**
 * One written line: { left, right, sign, cut }. A side is words, or [above, below] for a division with a flat line. `cut` names what cancels out, and that
 * is struck out: { right: ["× 4 ÷ 4"] }.
 */
export class Line {
  node = svg("g", { class: "written" });
  strokes = svg("path", { class: "written-cut" });
  sides = {};

  /** `last` is the line that holds now. */
  write(y, line, last) {
    const key = JSON.stringify([y, line, last]);
    if (key === this.key) return;
    Object.assign(this, { key, y, cut: line?.cut ?? {} });
    this.node.classList.toggle("last", last);
    if (!line) return void this.node.replaceChildren();
    const { left, right, sign: equal = "=" } = line;
    this.sides = { left: this.side(left, -1), right: this.side(right, 1) };
    this.node.replaceChildren(this.sides.left, text(POST, this.y, equal), this.sides.right, this.strokes);
  }

  side(words, way) {
    const x = POST + way * LINE.aside;
    if (typeof words === "string") return text(x, this.y, words, { "text-anchor": way < 0 ? "end" : "start" });
    const at = x + way * 22;
    return svg("g", { class: "written-fraction" }, text(at, this.y - 24, words[0]), svg("path", { d: `M${at - 24} ${this.y - 14}h48` }), text(at, this.y + 22, words[1]));
  }

  /** The strokes lie on the words themselves, wherever the font puts them. */
  update() {
    const across = Object.entries(this.cut ?? {}).flatMap(([side, all]) => all.map((words) => {
      const node = this.sides[side];
      const from = node.textContent.lastIndexOf(words); // the last one: in "40 + 12 × d − 40" the first 40 is named with its plus
      if (from < 0 || !node.getNumberOfChars?.()) return "";
      const [a, b] = [node.getStartPositionOfChar(from), node.getEndPositionOfChar(from + words.length - 1)];
      return `M${a.x.toFixed(1)} ${(a.y - 4).toFixed(1)}L${b.x.toFixed(1)} ${(b.y - 25).toFixed(1)}`;
    }));
    this.strokes.setAttribute("d", across.join(""));
  }
}
