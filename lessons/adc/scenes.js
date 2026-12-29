// The ruler of an ADC as a strip that is as high as its reference, with a line for each step. Every voltage is a wire at its own height. Which steps can
// no longer be the right ones turns grey, and beside it stand the bits.

import { chip } from "../drawing/chip.js";
import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { TURN, potentiometer } from "../drawing/knob.js";
import { place } from "../drawing/parts.js";
import { GUESSED, JOINT, ROUNDS, SHUNT, TRY, USB, degrees, questions, read, show, worth } from "./adc.js";

const FOOT = 600; // y of 0 V
const SURE = 0.25; // up to this part of 3.3 V a pin of an ESP32 is surely a 0, and as far from the top surely a 1
const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (x, y, words = "", anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });

/** The strip from x on. `volt` are the units of one volt. `show({ ref, lines, left, marks })`: V at its end, how many steps it shows, what is still possible, and the numbers beside it, each with its part of the ruler. */
function ruler({ x, wide = 90, volt, most = 8, notes = 5 }) {
  const y = (volts) => FOOT - volts * volt;
  const [paper, steps, edge] = [svg("rect", { class: "ruler-paper", x, width: wide }), line("ruler-lines"), svg("rect", { class: "ruler-edge", x, width: wide })];
  const gone = [0, 1].map(() => svg("rect", { class: "ruler-gone", x, width: wide }));
  const words = Array.from({ length: notes }, () => said(0, 0, "", "start", "ruler-word"));
  const lay = (one, from, to) => {
    one.setAttribute("y", y(to));
    one.setAttribute("height", Math.max(0, (to - from) * volt));
  };
  return {
    y, x, right: x + wide,
    node: svg("g", {}, paper, gone, steps, edge, words),
    show({ ref, lines = most, left = [0, ref], marks = [] }) {
      for (const one of [paper, edge]) lay(one, 0, ref);
      lay(gone[0], 0, left[0]);
      lay(gone[1], left[1], ref);
      steps.setAttribute("d", Array.from({ length: lines - 1 }, (_, n) => `M${x} ${y((ref * (n + 1)) / lines)}h${wide}`).join(""));
      words.forEach((one, n) => put(one, x + wide + 14, y((marks[n]?.at ?? 0) * ref) + 9, marks[n]?.says ?? "", "start"));
    },
  };
}

/** A wire that ends at the ruler, from the left or from the right, with words above it. */
function level(from, to, full, anchor) {
  const [wire, words] = [line("wire"), said(0, 0)];
  return {
    node: [wire, words],
    show(y, volts, says) {
      wire.setAttribute("d", volts === null ? "" : `M${from} ${y}H${to}`);
      if (volts !== null) wire.style.stroke = tint(volts / full);
      put(words, anchor === "end" ? Math.max(from, to) : Math.min(from, to), y - 22, volts === null ? "" : says, anchor);
    },
  };
}

/** A dark plate with a number of the ADC on it, and what it is. */
function number(x, y, name, wide = 190) {
  const value = text(x + wide / 2, y + 98, "", { class: "reading-value" });
  return {
    node: svg("g", { class: "reading-plate" }, svg("rect", { x, y, width: wide, height: 118, rx: 12 }), text(x + wide / 2, y + 34, name, { class: "reading-name" }), value),
    show: (what) => say(value, String(what)),
  };
}

const WORTH = [4, 2, 1];
/** Three boxes for the bits, and with `counts` the steps that each stands for and the number that they make. */
function boxes(names, x, y, counts) {
  const each = WORTH.map((steps, n) => ({ box: svg("rect", { class: "bit-box", x: x + n * 66, y, width: 58, height: 66, rx: 8 }), bit: text(x + 29 + n * 66, y + 48, "", { class: "bit-word" }), steps: said(x + 29 + n * 66, y - 14, counts ? `× ${steps}` : "", "middle", "ruler-word") }));
  const sum = said(x + 95, y + 116, "", "middle", "sum-word on-stage");
  return {
    node: [each.map((one) => [one.box, one.bit, one.steps]), sum],
    show(bits) {
      each.forEach(({ box, bit }, n) => {
        say(bit, String(bits[n] ?? "?"));
        box.dataset.bit = bits[n] ?? "none";
      });
      say(sum, counts && bits.length === 3 ? names.number.replace("{n}", worth(bits)) : "");
    },
  };
}

/** The ruler with the unknown voltage at its left, the trial at its right, and the bits. */
function scales(names, counts = true) {
  const own = ruler({ x: 300, volt: 124 });
  const [unknown, trial, bits] = [level(50, 300, TRY.ref, "start"), level(390, 540, TRY.ref, "end"), boxes(names, 588, 190, counts)];
  const marks = [0, 1, 2, 3, 4].map((volts) => ({ at: volts / 4, says: volts % 4 ? "" : `${volts} V` }));
  let at = null;
  return {
    node: [own.node, unknown.node, trial.node, bits.node],
    show({ volts, ask, answers, left, known = false }, passed) {
      at = ask === null ? null : at === null ? ask : follow(at, ask, passed * 9);
      own.show({ ref: TRY.ref, left, marks });
      unknown.show(own.y(volts), volts, known ? `${show(volts)} V` : names.unknown);
      trial.show(at === null ? 0 : own.y(at), at, ask === null ? "" : `${show(ask)} V`);
      bits.show(answers);
    },
  };
}

/** Learn 2: the first question is answered. Which one comes next? */
function second(names) {
  const own = scales(names, false); // what the bits stand for comes on the next screen
  const all = questions(GUESSED);
  const TRIED = [3, 2.5, 1]; // V of the three options
  return {
    node: own.node, long: 4,
    update(time, { picked, told }, passed) {
      const done = told ? (time < 1.1 ? 1 : time < 2.6 ? 2 : 3) : 1;
      const { low, high } = all[done - 1];
      const ask = told ? (all[done]?.trial ?? null) : picked === null ? null : TRIED[picked];
      own.show({ volts: GUESSED, ask, answers: all.slice(0, done).map((one) => one.bit), left: [low, high] }, passed);
    },
  };
}

/** Learn 3: the learner answers. `answers` are the bits so far, `round` says which voltage. */
function game(names) {
  const own = scales(names);
  return {
    node: own.node,
    update(_, { round, answers }, passed) {
      const volts = ROUNDS[round];
      const all = questions(volts);
      const { low, high } = all[answers.length - 1] ?? { low: 0, high: TRY.ref };
      const ask = all[answers.length]?.trial ?? null;
      own.show({ volts, ask, answers, left: [low, high], known: ask === null }, passed);
    },
  };
}

/** Learn 1 and 5: a knob in a joint. `of` says which number, or which angle, the learner has set. */
function joint(names, { pin = false }) {
  const [X, Y, R] = [220, 290, 92];
  const [knob, brain] = [potentiometer(R, 8), chip("ESP32")];
  const link = svg("g", {}, svg("rect", { class: "arm-part", x: -19, y: -262, width: 38, height: 262, rx: 19 }), svg("path", { class: "arm-band", d: "M0 -60V-236" }));
  const wire = line("wire", `M${X} ${Y + R + 78}V560H534`);
  const [volts, turned] = [said(300, 540, "", "start"), said(X, 660)];
  const plates = [pin ? number(420, 90, names.pin, 170) : null, number(pin ? 610 : 500, 90, names.adc, 170)];
  brain.read("", "low");
  return {
    node: [wire, place(knob.node, X, Y), svg("g", { transform: `translate(${X} ${Y})` }, link), place(brain.node, 560, 500), volts, turned, plates.map((one) => one?.node ?? [])],
    show(angle, reading) {
      const part = angle / TURN;
      knob.show(angle, 1);
      link.setAttribute("transform", `rotate(${angle - TURN / 2})`);
      wire.style.stroke = tint(part);
      say(volts, `${show(part * JOINT.ref)} V`);
      say(turned, `${show(angle, 1)}°`);
      plates[0]?.show(part < SURE ? 0 : part > 1 - SURE ? 1 : "?");
      plates[1].show(reading);
    },
  };
}

function turns(names) {
  const own = joint(names, { pin: true });
  return { node: own.node, update: (_, { angle }) => own.show(angle, read((angle / TURN) * JOINT.ref, JOINT.ref, JOINT.bits)) };
}
function returns(names) {
  const own = joint(names, {});
  return { node: own.node, update: (_, { number: reading }) => own.show(degrees(reading), reading) };
}

const QUARTERS = [0, 0.25, 0.5, 0.75, 1];
/** Learn 6: the reference is the ruler. When it sinks, more of its steps lie below the same volts. */
function sinks(names) {
  const own = ruler({ x: 330, volt: 96, most: 32 });
  const [sensor, plate, top] = [level(50, 330, USB.full, "start"), number(580, 90, names.adc), said(375, 0)];
  let ref = USB.full;
  return {
    node: [own.node, sensor.node, plate.node, top],
    open: () => (ref = USB.full),
    update(_, { tried }, passed) {
      const goal = tried ? USB.sunk : USB.full;
      ref = Math.abs(ref - goal) < 0.004 ? goal : follow(ref, goal, passed * 3);
      own.show({ ref, lines: 32, marks: QUARTERS.map((at) => ({ at, says: String(1024 * at) })) });
      put(top, 375, own.y(ref) - 20, `USB ${show(ref, 1)} V`);
      sensor.show(own.y(USB.sensor), USB.sensor, `${names.sensor} ${USB.sensor} V`);
      plate.show(read(USB.sensor, ref, USB.bits));
    },
  };
}

/** Learn 7: how much of the ruler does a signal use? */
function fills(names) {
  const own = ruler({ x: 330, volt: 142, most: 32 });
  const [signal, plate, top] = [level(50, 330, JOINT.ref, "start"), number(580, 90, names.adc), said(375, own.y(JOINT.ref) - 20, `${JOINT.ref} V`)];
  return {
    node: [own.node, signal.node, plate.node, top],
    update(_, { gain }) {
      const volts = Math.min(JOINT.ref, SHUNT.volts * gain);
      own.show({ ref: JOINT.ref, lines: 32, marks: QUARTERS.map((at) => ({ at, says: String(4096 * at) })) });
      signal.show(own.y(volts), volts, `${show(volts)} V`);
      plate.show(read(volts, JOINT.ref, JOINT.bits));
    },
  };
}

/** Practice 1: a number of a ruler of 5 V. Where it lies is seen when the answer is right. */
function wanted(names) {
  const own = ruler({ x: 330, volt: 96, most: 32 });
  const [found, plate] = [level(50, 330, USB.full, "start"), number(580, 90, names.adc)];
  plate.show(614);
  own.show({ ref: USB.full, lines: 32, marks: QUARTERS.map((at) => ({ at, says: String(1024 * at) })) });
  return { node: [own.node, found.node, plate.node, said(375, own.y(USB.full) - 20, "5 V")], update: (_, { told }) => found.show(own.y(3), told ? 3 : null, "3 V") };
}

/** Practice 2: two metres on the whole ruler. How fine are its steps with so many bits? */
function track(names) {
  const own = ruler({ x: 170, wide: 130, volt: 250, most: 32 });
  const rows = [6, 7, 8].map((bits, n) => said(412, 260 + n * 90, "", "start"));
  own.show({ ref: 2, lines: 20, marks: [0, 0.5, 1].map((at) => ({ at, says: `${2 * at} m` })) });
  return {
    node: [own.node, rows],
    update: (_, { told }) => rows.forEach((one, n) => say(one, told ? names.finer.replace("{bits}", 6 + n).replace("{steps}", 2 ** (6 + n)).replace("{cm}", show(200 / 2 ** (6 + n), 1)) : "")),
  };
}

export const SCALES = { "learn-0": turns, "learn-1": second, "learn-2": game, "learn-4": returns, "learn-5": sinks, "learn-6": fills, "practice-0": wanted, "practice-1": track };
