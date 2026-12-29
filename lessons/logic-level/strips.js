// The screens on which volts are a height: what one part gives stands beside what the other takes, on one scale, and the wire between them is as high as its volts.

import { FOOT, VOLT, bands, reading, up } from "../drawing/bands.js";
import { chip } from "../drawing/chip.js";
import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, put, svg, text, tint } from "../drawing/draw.js";
import { button } from "../drawing/button.js";
import { finger } from "../drawing/hand.js";
import { tower } from "../drawing/ladder.js";
import { place } from "../drawing/parts.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { ADVISED, DRIVER, FULL as BATTERY, LOWER, PARTS, UPPER, divided, guard, maybe, reads, show, wanders } from "./level.js";
import { promised } from "./table.js";

export const STRIP = { x: 380, wide: 120 }; // the pin that listens, on every screen at the same place
export const CARD = [656, 392]; // what the program reads
const GIVES = { x: 176, wide: 90 }; // the part that speaks, where it is shown as a strip
const FULL = 5; // V: orange in these pictures
const V = (volts, digits = 2) => `${show(volts, digits)} V`;

export const wire = (d = "") => svg("path", { class: "wire", d });
export const words = (x, y, said = "", kind = "", anchor = "middle") => text(x, y, said, { class: `level-word ${kind}`, "text-anchor": anchor });
export const paint = (one, volts) => (one.style.stroke = volts === null ? "var(--loose)" : tint(volts / FULL));
export const seen = (one, on) => (one.style.display = on ? "" : "none");
const dashed = (d = "") => svg("path", { class: "goal-line", d });
const level = (from, to, volts) => `M${from} ${up(volts)}H${to}`;
const END = STRIP.x + STRIP.wide;

/** The strip of a part that listens, with its limits beside it. `known: false` says nothing yet. */
export function listens(part, names, { known = true, over = false, name = part.name } = {}) {
  if (!known) return { name, volts: part.volts, notes: [[part.volts, V(part.volts, 1)]] };
  const from = names.from.replace("{v}", show(part.high));
  const to = names.upTo.replace("{v}", show(part.low));
  return { name, volts: part.volts, one: [part.high, part.volts], zero: [0, part.low], bears: over ? part.bears : null, notes: [...(over ? [[4.6, names.tooMuch], [part.bears, names.most.replace("{v}", show(part.bears))]] : [[part.volts, V(part.volts, 1)]]), [part.high, from], [part.low, to]] };
}
/** What the program reads now: a sure number, or one with a question mark that nobody promises and that turns over by itself. */
export const says = (part, volts, time) => reads(part, volts) ?? `${maybe(time)}?`;

/** The robot whose button hangs in the air when nobody presses it. */
function alone(names) {
  const [own, brain, cap, hand, wires] = [robot(), chip(names.brain), button(15, 5), finger(), [wire("M40 200H172"), wire("M248 200H440")]];
  const [dashes, hands] = [svg("path", { class: "marks" }), svg("g", {}, hand)];
  let [clock, way, push] = [0, 0, 0];
  return {
    node: [...wires, words(40, 172, "3.3 V", "", "start"), place(cap.node, 210, 200), words(210, 316, names.button), place(brain.node, 466, 140), svg("path", { class: "floor", d: "M30 620H770" }), dashes, place(own.node, 390, 620), hands],
    open: () => ([clock, push] = [0, 0]),
    update(_, { pressed }, passed) {
      clock += passed;
      const goes = pressed ? 1 : maybe(clock * 0.45);
      brain.read(goes ? names.go : names.stop, goes ? "noticed" : "low");
      cap.press(pressed);
      push = follow(push, pressed ? 1 : 0, passed * 9);
      seen(hands, push > 0.05);
      hands.setAttribute("transform", `translate(210 ${160 + 40 * push}) rotate(180)`);
      paint(wires[0], 3.3);
      paint(wires[1], pressed ? 3.3 : null);
      way += goes ? 150 * passed : 0;
      own.turn((way / ROBOT_WHEEL) * 0.5);
      dashes.setAttribute("d", Array.from({ length: 11 }, (_, n) => `M${30 + ((((n * 74 - way) % 740) + 740) % 740)} 632v14`).join(""));
    },
  };
}

/** One pin, and a wire that brings it any volts. What lies between is told after the guess. */
function between(names) {
  const [strip, line, card, volts] = [bands(STRIP), wire(), reading(...CARD, names.reads), words(210, 0, "", "large")];
  return {
    node: [strip.node, line, volts, card.node],
    update(time, { tried, volts: goal, clock }) {
      strip.show(listens(PARTS.brain, names, { known: tried }));
      line.setAttribute("d", level(60, END, goal));
      paint(line, goal);
      put(volts, 210, up(goal) - 22, V(goal));
      card.show(tried ? says(PARTS.brain, goal, clock) : "?");
    },
  };
}

/** What one part promises to give beside what the other promises to understand: the worst 1, or the worst 0. */
function promise(names) {
  const [gives, takes] = [bands({ ...GIVES, left: true }), bands(STRIP)];
  const [own, asked, room, says] = [dashed(), dashed(), svg("path", { class: "room-mark" }), words(0, 0, "", "large")];
  const { one, zero, high, low, volts } = PARTS.brain;
  const letter = (letters, name, plain, value) => (letters ? `${name} ${show(value)} V` : plain.replace("{v}", show(value)));
  return {
    node: [gives.node, takes.node, own, asked, room, says],
    update(_, { what, letters }) {
      const up1 = what === "one";
      const [from, to] = up1 ? [one[0], high] : [zero[1], low];
      gives.show({ name: names.gives, volts, grey: false, ...(up1 ? { one } : { zero }), notes: [[from, up1 ? letter(letters, "VOH", names.atLeast, from) : letter(letters, "VOL", names.atMost, from)]] });
      takes.show({ name: names.takes, volts, ...(up1 ? { one: [high, volts] } : { zero: [0, low] }), notes: [[to, up1 ? letter(letters, "VIH", names.from, to) : letter(letters, "VIL", names.upTo, to)]] });
      const [a, b] = [GIVES.x + GIVES.wide, STRIP.x];
      own.setAttribute("d", level(GIVES.x, b, from));
      asked.setAttribute("d", level(a, END, to));

      const middle = (a + b) / 2;
      room.setAttribute("d", `M${middle} ${up(from)}V${up(to)}`);
      put(says, middle, up1 ? up(from) - 24 : up(to) - 24, V(Math.abs(show(from) - show(to))));
    },
  };
}

/** 5 V on the pin of a part with 3.3 V: the diode inside opens, and a current runs into the part's own supply. */
function forced(names) {
  const [source, strip, inside, sign, flow] = [tower({ x: 74, foot: FOOT, volt: VOLT, full: FULL }), bands(STRIP), stretched(0.72), diodeSign(24), new Flow()];
  const [x, out] = [214, 556];
  const [top, pin, rail] = [wire(`M74 ${up(5)}H${x}`), wire(), wire(`M${out} ${up(3.3)}H790`)];
  const [ohms, volts, amps] = [words(x - 38, 0, "", "", "end"), words(300, 0, "", "large"), words(670, 450, "", "large")];
  return {
    node: [strip.node, top, rail, pin, source.node, inside.node, place(sign, out, up(3.55), 90), flow.node, ohms, volts, words(74, 640, names.speaks), words(788, up(3.3) + 42, names.supply, "", "end"), amps, words(664, 490, names.advised, "small")],
    update(_, { ohms: own }, passed) {
      const { pin: high, amps: now } = guard(own);
      source.show(5);
      strip.show({ ...listens(PARTS.guarded, names, { over: true }), notes: [[5.1, names.tooMuch], [4.15, names.most.replace("{v}", "3.8")]] });
      inside.lay([x, up(5)], [x, up(high)], 200 + own / 5);
      inside.shade(1, high / FULL);
      pin.setAttribute("d", level(x, out, high));
      for (const [one, v] of [[top, 5], [pin, high], [rail, 3.3]]) paint(one, v);
      put(ohms, 186, up(5) - 24, own ? `+ ${own} Ω` : names.inner);
      put(volts, 300, up(high) + 42, V(high));
      amps.textContent = `${show(now * 1000, now > 0.01 ? 0 : 2)} mA`;
      amps.classList.toggle("danger", now > ADVISED);
      flow.along(`M74 ${FOOT}V${up(5)}H${x}V${up(high)}H${out}V${up(3.3)}H790`);
      flow.move(passed * 34 * (now * 1000) ** 0.5);
    },
  };
}

/** The divider between a sensor with 5 V and the brain, at the most and at the least that the sensor promises, and at its 0. */
function checked(names) {
  const [source, strip, above, below, flow] = [tower({ x: 74, foot: FOOT, volt: VOLT, full: FULL }), bands(STRIP), stretched(0.72), stretched(0.72), new Flow()];
  const [x, top, middle, foot] = [214, wire(), wire(), wire(`M74 ${FOOT}H214`)];
  const [r1, r2, given, volts] = [words(x - 38, 0, "1 kΩ", "", "end"), words(x - 38, 0, "2 kΩ", "", "end"), words(144, 0, "", "large"), words(312, 0, "", "large")];
  const card = reading(...CARD, names.reads);
  let now = 5;
  return {
    node: [strip.node, foot, top, middle, source.node, above.node, below.node, flow.node, r1, r2, given, volts, words(74, 640, names.sensor), card.node],
    update(_, { given: goal, clock }, passed) {
      now = follow(now, goal, passed * 7);
      const half = divided(now);
      source.show(now);
      strip.show(listens(PARTS.brain, names, { over: true }));
      top.setAttribute("d", level(74, x, now));
      middle.setAttribute("d", level(x, END, half));
      above.lay([x, up(now)], [x, up(half)], UPPER);
      below.lay([x, up(half)], [x, FOOT], LOWER);
      above.shade(now / FULL, half / FULL);
      below.shade(half / FULL, 0);
      for (const [one, v] of [[top, now], [middle, half], [foot, 0]]) paint(one, v);
      const small = goal < 1; // there is no room beside such a short one
      r1.setAttribute("y", (up(now) + up(half)) / 2 + 10);
      r2.setAttribute("y", (up(half) + FOOT) / 2 + 10);
      for (const one of [r1, r2]) seen(one, !small);
      put(given, 144, up(now) - 22, V(goal));
      put(volts, 312, up(half) - 22, V(divided(goal)));
      card.show(says(PARTS.brain, half, clock));
      flow.along(`M74 ${FOOT}V${up(goal)}H${x}V${FOOT}Z`);
      flow.move(passed * 22 * now);
    },
  };
}

/** The 1 of a brain with 3.3 V at parts with 5 V, each with its own demand. At last a chip between them lifts it. */
function lifted(names) {
  const [gives, takes, card] = [bands({ ...GIVES, left: true }), bands(STRIP), reading(...CARD, names.reads)];
  const [real, out, sure, verdict] = [wire(), wire(), dashed(), words(STRIP.x + STRIP.wide / 2, 648, "", "large")];
  const box = svg("g", {}, svg("rect", { class: "chip-body", x: 297, y: up(5) - 18, width: 52, height: up(2) - up(5) + 36, rx: 9 }), words(270, up(5) - 78, PARTS.shifter.name), words(270, up(5) - 46, names.lifts, "small"));
  const { brain } = PARTS;
  return {
    node: [gives.node, takes.node, real, out, sure, box, card.node, verdict],
    update(_, { which, shifted, tried, clock }) {
      const part = PARTS[which];
      const [low, high] = shifted ? PARTS.shifter.one : brain.one;
      gives.show({ name: names.brain, volts: brain.volts, one: brain.one, grey: false, notes: [[3.3, "3.3 V"], [2.64, names.sure.replace("{v}", "2.64")]] });
      takes.show(listens(part, names, { known: tried, name: tried ? part.name : names.fiveVolt }));
      const [a, x] = [GIVES.x + GIVES.wide, 323];
      real.setAttribute("d", level(GIVES.x + GIVES.wide, shifted ? x - 26 : END, 3.3));
      out.setAttribute("d", shifted ? level(x + 26, END, high) : "");
      sure.setAttribute("d", level(shifted ? x + 26 : a, END, low));
      paint(real, 3.3);
      paint(out, 5);
      seen(box, shifted);
      const [best, worst] = [reads(part, high), reads(part, low)];
      card.show(tried ? says(part, high, clock) : "?");
      verdict.textContent = tried ? names.verdicts[worst === 1 ? "sure" : best === 1 ? "lucky" : "grey"] : "";
    },
  };
}

/** A pin with a wire that ends in the air. A hand or a cable in the wall comes near. */
function open(names) {
  const [strip, line, card, hand] = [bands(STRIP), wire(), reading(...CARD, names.reads), svg("g", {}, finger())];
  const cable = svg("g", { class: "wall-cable" }, svg("path", { d: "M80 90V640" }), words(104, 650, names.cable, "", "start"));
  let [now, near] = [1.6, 0];
  return {
    node: [strip.node, cable, line, card.node, svg("g", { transform: "translate(150 0)" }, hand)],
    open: () => (now = 1.6),
    update(_, { near: what, clock }, passed) {
      now = follow(now, wanders(clock, what), passed * 12);
      near = follow(near, what === "hand" ? 1 : 0, passed * 6);
      strip.show(listens(PARTS.brain, names));
      line.setAttribute("d", level(230, END, now));
      paint(line, null);
      card.show(says(PARTS.brain, now, clock));
      seen(cable, what === "cable");
      seen(hand, near > 0.03);
      hand.setAttribute("transform", `translate(0 ${430 + 200 * (1 - near)}) scale(0.9)`);
    },
  };
}

/** Build, at the end: where the learner's MOSFET turns over, within what its maker promises of all of them. */
function owned(names) {
  const [strip, line, volts] = [bands({ ...STRIP, volt: 90 }), wire(), words(210, 0, "", "large")];
  return {
    node: [strip.node, line, volts],
    update(_, { own }) {
      const [{ name, low, high }] = promised(own);
      const inside = high < BATTERY;
      strip.show({ name, volts: BATTERY, one: inside ? [high, BATTERY] : null, zero: [0, low], notes: [[BATTERY, V(BATTERY)], ...(inside ? [[high, names.from.replace("{v}", high)]] : []), [low, names.upTo.replace("{v}", low)]] });
      line.setAttribute("d", `M60 ${strip.up(own)}H${END}`);
      line.style.stroke = tint(own / BATTERY);
      put(volts, 210, strip.up(own) - 22, V(own));
    },
  };
}

/** Practice 3: two wires between a brain with 3.3 V and a motor driver with 5 V, one in each direction. */
function pairs(names) {
  const place = [90, 250, 480, 640].map((x) => bands({ x, wide: 84, notes: 0 }));
  const { brain } = PARTS;
  const give = (name, { volts, one, zero }) => ({ name, volts, one, zero, grey: false });
  const take = (name, { volts, low, high, bears = null }, over) => ({ name, volts, one: [high, volts], zero: [0, low], bears: over ? bears : null });
  const rows = [give(names.brain, brain), take(names.driver, DRIVER), give(names.driver, DRIVER), take(names.brain, brain, true)];
  const arrows = [[174, 250], [564, 640]].map(([from, to]) => svg("path", { class: "way-mark", d: `M${from + 14} 330H${to - 18}m-14 -12l14 12l-14 12` }));
  const below = [[90, brain.one[0], brain.zero[1]], [250, DRIVER.high, DRIVER.low], [480, DRIVER.one[0], DRIVER.zero[1]], [640, brain.high, brain.low]];
  return {
    node: [...place.map((one) => one.node), ...arrows, ...below.map(([x, high, low]) => [words(x + 42, 640, `1: ${V(high)}`, "small"), words(x + 42, 672, `0: ${V(low)}`, "small")]), words(90, 40, names.ways[0], "", "start"), words(450, 40, names.ways[1], "", "start")],
    update: () => place.forEach((one, n) => one.show(rows[n])),
  };
}

export const STRIPS = { "learn-0": alone, "learn-1": between, "learn-2": promise, "learn-3": forced, "learn-4": forced, "learn-5": checked, "learn-6": lifted, "learn-7": open, "practice-2": pairs, "build-6": owned };
