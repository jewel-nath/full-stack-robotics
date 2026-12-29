// A schematic: a circuit in signs, which says what is joined and nothing about where. It is data, so that a program can find its nets as a reader does, by following the lines:
//
//   { parts, wires, dots, labels }, all places in units of the picture
//   parts    { name, kind, at: [x, y], turn: 0 | 90 | 180 | 270, flip, pins, say: [dx, dy, anchor], value }. `kind` is one of SIGNS. `flip` stands it on its head before it is turned.
//            `pins` gives the pins other numbers than SIGNS does, for a maker who counts otherwise: { G: 1, D: 2, S: 3 }
//   wires    rows of places. Two wires are joined where their ends meet, and where a dot lies on both. Where they only cross, they are not
//   dots     places
//   labels   { name, at, kind, say }: "net" writes the name beside a wire, "flag" ends a wire with it, "up" is a supply and "ground" is ground. Two places with one name are one net
//
// Its nets are found without any drawing. schematic.test.js proves the rules, and motor-schematic.js is the first board's.

import { diodeSign } from "./diode.js";
import { pressable, svg, text } from "./draw.js";
import { mosfetSign } from "./mosfet.js";
import { groundSign, zigzag } from "./symbols.js";

const HALF = 30; // units from the middle of a sign with two pins to each of them
const TURNS = { 0: (x, y) => [x, y], 90: (x, y) => [-y, x], 180: (x, y) => [-x, -y], 270: (x, y) => [y, -x] }; // clockwise
const line = (d, kind = "sign-line") => svg("path", { class: kind, d });
const upright = (node) => svg("g", { transform: "rotate(-90)" }, node);
const lying = [[1, "1", 0, -HALF], [2, "2", 0, HALF]];

/** The signs: `pins` as [its number, its name, x, y], the `box` round it as [x, y, wide, high], and how it is drawn. The numbers are those of KiCad's symbols, version 10. */
export const SIGNS = {
  R: { pins: lying, box: [-16, -28, 32, 56], draw: () => line(`M0 ${-HALF}v7${zigzag(2 * HALF - 14, 10, { down: true, teeth: 5 })}v7`) },
  C: { pins: lying, box: [-24, -22, 48, 44], draw: () => line(`M0 ${-HALF}V-6M0 ${HALF}V6M-20 -6H20M-20 6H20`) },
  D: { pins: [[1, "K", 0, -HALF], [2, "A", 0, HALF]], box: [-22, -24, 44, 48], draw: () => [line(`M0 ${-HALF}V${HALF}`), upright(diodeSign(14))] },
  LED: { pins: [[1, "K", 0, -HALF], [2, "A", 0, HALF]], box: [-32, -24, 54, 48], draw: () => [line(`M0 ${-HALF}V${HALF}`), upright(diodeSign(14, { light: true }))] },
  Q: { pins: [[1, "G", -40, 20], [2, "S", 0, 40], [3, "D", 0, -40]], box: [-30, -36, 42, 72], draw: () => mosfetSign(40) },
  J: { pins: [[1, "1", 30, -20], [2, "2", 30, 20]], box: [-20, -40, 40, 80], draw: () => [svg("rect", { class: "sign-box", x: -20, y: -40, width: 40, height: 80, rx: 4 }), line("M4 -20H30M4 20H30"), [-20, 20].map((cy) => svg("circle", { class: "sign-end", cx: 0, cy, r: 5 }))] },
  BT: { pins: [[1, "+", 0, -HALF], [2, "−", 0, HALF]], box: [-28, -20, 56, 40], draw: () => line(`M0 ${-HALF}V-7M0 ${HALF}V7M-24 -7H24M-12 7H12`) },
  S: { pins: [[1, "1", -HALF, 0], [2, "2", HALF, 0]], box: [-26, -34, 52, 44], draw: () => [line(`M${-HALF} 0H-19M${HALF} 0H19M-22 -13H22M0 -13V-28M-9 -28H9`), [-14, 14].map((cx) => svg("circle", { class: "sign-end", cx, cy: 0, r: 5 }))] },
};
const place = ({ at: [x, y], turn = 0, flip = false }, dx, dy) => {
  const [across, down] = TURNS[turn](dx, flip ? -dy : dy);
  return [x + across, y + down];
};
/** The pins of a part: { part, n, name, at }. */
export const pinsOf = (part) => SIGNS[part.kind].pins.map(([n, name, x, y]) => ({ part: part.name, n: part.pins?.[name] ?? n, name, at: place(part, x, y) }));

// ---- what is joined ----

const same = ([a, b], [c, d]) => a === c && b === d;
const between = ([px, py], [ax, ay], [bx, by]) => (bx - ax) * (py - ay) === (by - ay) * (px - ax) && Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);
export const liesOn = (at, wire) => wire.slice(1).some((to, n) => between(at, wire[n], to));
const endsAt = (at, wire) => same(at, wire[0]) || same(at, wire.at(-1));

/** The nets: [{ name, pins: ["R1.1"], wires: [n], labels: [n] }], the name null where no label gives one. `off` holds the numbers of wires that are pulled off. */
export function netsOf({ parts, wires = [], dots = [], labels = [] }, off = new Set()) {
  const heads = new Map();
  const head = (one) => (heads.has(one) && heads.get(one) !== one ? head(heads.get(one)) : one);
  const join = (one, other) => heads.set(head(one), head(other));
  const key = (at) => at.join();
  const pins = parts.flatMap(pinsOf);
  const lives = wires.map((wire, n) => ({ wire, n })).filter(({ n }) => !off.has(n));
  for (const { wire, n } of lives) {
    for (const at of [wire[0], wire.at(-1), ...[...dots, ...labels.map((one) => one.at)].filter((one) => liesOn(one, wire))]) join(`wire ${n}`, key(at));
  }
  for (const { name, at } of labels) join(`name ${name}`, key(at));
  const nets = new Map();
  const into = (one, what, value) => {
    const own = head(one);
    if (!nets.has(own)) nets.set(own, { name: null, pins: [], wires: [], labels: [] });
    nets.get(own)[what].push(value);
    return nets.get(own);
  };
  labels.forEach(({ name, at }, n) => (into(key(at), "labels", n).name = name));
  for (const { part, n, at } of pins) into(key(at), "pins", `${part}.${n}`);
  for (const { n } of lives) into(`wire ${n}`, "wires", n);
  return [...nets.values()].filter((one) => one.pins.length).map((one) => ({ ...one, pins: one.pins.sort() }));
}
/** What a reader could take the wrong way: an end of a wire that leads to nothing, or something that touches a wire in its middle without a dot. */
export function doubts({ parts, wires = [], dots = [], labels = [] }) {
  const pins = parts.flatMap(pinsOf);
  const loose = wires.flatMap((wire, n) => [wire[0], wire.at(-1)].filter((at) => !pins.some((one) => same(one.at, at)) && !labels.some((one) => same(one.at, at)) && !dots.some((one) => same(one, at)) && !wires.some((other, m) => m !== n && endsAt(at, other))));
  const touching = [...pins.map((one) => one.at), ...wires.flatMap((wire) => [wire[0], wire.at(-1)])].filter((at) => !dots.some((one) => same(one, at)) && wires.some((wire) => liesOn(at, wire) && !endsAt(at, wire)));
  return { loose, touching };
}

// ---- how it looks ----

const way = (places) => places.map(([x, y], n) => `${n ? "L" : "M"}${x} ${y}`).join("");
const written = (x, y, words, anchor = "start", kind = "") => text(x, y, typeof words === "string" ? words.replace("-", "−") : words, { class: `sign-word ${kind}`, "text-anchor": anchor });
const LABELS = {
  net: ({ name, say: [dx, dy, anchor = "middle"] = [0, -10] }) => [[], written(dx, dy, name, anchor, "net")],
  flag({ name, left = false }) {
    const long = 22 + 17 * name.length;
    const side = left ? -1 : 1;
    return [svg("path", { class: "sign-flag", d: `M0 0l${side * 14} -17h${side * long}v34h${side * -long}Z` }), written(side * (14 + long / 2), 9, name, "middle", "net")];
  },
  up: ({ name }) => [line("M0 0V-18M-17 -18H17"), written(0, -26, name, "middle", "net")],
  ground: () => [svg("g", { transform: "scale(0.56)" }, groundSign()), []],
};

/**
 * The picture of a schematic. `press({ net })` or `press({ part })` or `press({ wire })` hears what was pressed, where `wire` says that each wire can be pulled off alone.
 * `show({ net, part, off, numbers })`: the net and the part that lie on yellow, the wires that are pulled off, and the names of the parts whose pins show their numbers.
 */
export function schematic(sheet, { press = null, wire: alone = false } = {}) {
  const { parts, wires = [], dots = [], labels = [] } = sheet;
  let nets = netsOf(sheet);
  const netWith = (what, one) => nets.find((net) => net[what].includes(one));
  const live = (node, name, does) => (press ? pressable(Object.assign(node, { ariaLabel: name }), does) : node);
  const halos = wires.map((one) => svg("path", { class: "sign-halo", d: way(one) }));
  const lines = wires.map((one, n) => live(svg("g", { role: "button" }, line(way(one)), press ? svg("path", { class: "sign-hit", d: way(one) }) : []), netWith("wires", n)?.name ?? "", () => press(alone ? { wire: n } : { net: netWith("wires", n)?.name })));
  const signs = labels.map((one) => {
    const [sign, word] = LABELS[one.kind](one);
    const [x, y, wide, high] = { up: [-34, -50, 68, 50], ground: [-26, 0, 52, 40], flag: [one.left ? -36 - 17 * one.name.length : 0, -20, 36 + 17 * one.name.length, 40], net: [0, 0, 0, 0] }[one.kind];
    const node = svg("g", { class: "sign-label", role: "button", transform: `translate(${one.at.join(" ")})` }, svg("rect", { class: "sign-lit", x, y, width: wide, height: high, rx: 8 }), sign, word, press ? svg("rect", { class: "hit", x, y, width: wide, height: high }) : []);
    return { node: one.kind === "net" ? node : live(node, one.name, () => press({ net: one.name })), name: one.name };
  });
  const bodies = parts.map((one) => {
    const { box: [x, y, width, height], draw } = SIGNS[one.kind];
    const turn = `rotate(${one.turn ?? 0})${one.flip ? " scale(1 -1)" : ""}`;
    const node = svg("g", { class: `sign-part ${one.kind}`, role: "button", transform: `translate(${one.at.join(" ")})` },
      svg("g", { transform: turn }, svg("rect", { class: "sign-lit", x: x - 5, y: y - 5, width: width + 10, height: height + 10, rx: 9 }), draw(), press ? svg("rect", { class: "hit", x: x - 5, y: y - 5, width: width + 10, height: height + 10 }) : []),
      one.say ? [written(one.say[0], one.say[1], one.name, one.say[2] ?? "start"), one.value ? written(one.say[0], one.say[1] + (one.below ?? 31), one.value, one.say[2] ?? "start", "value") : []] : []);
    return { name: one.name, node: live(node, one.name, () => press({ part: one.name })) };
  });
  const numbers = parts.map((one) => ({ name: one.name, node: svg("g", { class: "sign-numbers" }, pinsOf(one).map(({ n, at: [x, y] }) => {
    const [dx, dy] = [x - one.at[0], y - one.at[1]];
    const across = Math.abs(dx) > Math.abs(dy);
    return across ? written(x + (dx > 0 ? 4 : -4), y - 8, n, dx > 0 ? "start" : "end", "number") : written(x + 9, y + (dy > 0 ? 4 : 12), n, "start", "number");
  })) }));
  return {
    node: svg("g", { class: "schematic" }, halos, lines, dots.map(([cx, cy]) => svg("circle", { class: "sign-joint", cx, cy, r: 7 })), signs.map((one) => one.node), bodies.map((one) => one.node), numbers.map((one) => one.node)),
    show({ net = null, part = null, off = new Set(), numbers: counted = [] }) {
      nets = netsOf(sheet, off);
      const own = net === null ? null : nets.find((one) => one.name === net);
      halos.forEach((one, n) => one.classList.toggle("lit", Boolean(own?.wires.includes(n))));
      lines.forEach((one, n) => one.classList.toggle("pulled", off.has(n)));
      signs.forEach(({ node, name }) => node.classList.toggle("lit", net !== null && name === net));
      bodies.forEach(({ node, name }) => node.classList.toggle("lit", name === part));
      numbers.forEach(({ node, name }) => (node.style.display = counted.includes(name) ? "" : "none"));
    },
  };
}
