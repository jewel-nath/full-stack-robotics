// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and timer.test.js follows its wires. The microcontroller's board lies beside it.
// LED and filter have the holes that they had in the lesson on the inside of a microcontroller.

export const [KIT, LIGHT, VOLTS, SHARED, ARM, POWER, ANGLE] = [0, 1, 2, 3, 4, 5, 6]; // the steps: what one needs, a soft LED, a number for 1 V, two pins on one timer, the servo and its wires, its first order, and a number for an angle

/** Everything with legs, each in its hole. The LED's long leg comes first, and the resistors' end at the pin. */
export const THINGS = {
  ohms: { kind: "ohms", ohms: 330, legs: ["B17", "B12"] }, led: { kind: "led", legs: ["D12", "D7"] }, filter: { kind: "ohms", ohms: 10000, legs: ["C17", "C22"] }, tank: { kind: "ceramic", legs: ["B22", "N22"] }, helper: { kind: "can", legs: ["P9", "N8"] },
};
/** "pin lamp" and "pin servo" are 4 and 18 on an ESP32, 3 and 9 on an Uno. P and N are the rails below. */
export const WIRES = {
  signal: ["pin lamp", "A17"], ground: ["pin GND", "N5"], down: ["A7", "N9"], order: ["pin servo", "A17"], plus: ["battery +", "P2"], minus: ["battery −", "N2"],
  servoPlus: ["P22", "servo +"], servoMinus: ["N22", "servo −"], told: ["A12", "servo signal"],
};
const READS = ["C22", "N14"]; // where the probes are, the red one first
const JOINED = ["ground", "ohms", "order", "helper", "servoPlus", "servoMinus", "told", "plus", "minus"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, whether the `usb` and the `cells` are in, the meter's `dial` and `probes`, whether the program `runs`, and which of its numbers: `full`, or `own`, that of the learner. */
export const STEPS = {
  [LIGHT]: { begins: [], usb: true, lines: [{ usb: false, add: ["signal", "ohms"] }, { add: ["led"] }, { add: ["down", "ground"] }, { usb: true, runs: true }, { full: true }] },
  [VOLTS]: { begins: ["signal", "ground", "ohms", "led", "down"], usb: true, lines: [{ usb: false, take: ["ohms", "led", "down"] }, { add: ["filter", "tank"] }, { usb: true, runs: true, full: true, dial: "V" }, { probes: READS }] },
  [SHARED]: { begins: ["signal", "ground", "filter", "tank"], usb: true, dial: "V", probes: READS, lines: [{}, { runs: true }] },
  [ARM]: { begins: ["signal", "ground", "filter", "tank"], usb: true, lines: [{ usb: false, take: ["signal", "filter", "tank"] }, { add: ["ohms", "order"] }, { add: ["helper"] }, { add: ["servoPlus", "servoMinus", "told"] }, { add: ["plus", "minus"] }] },
  [POWER]: { begins: JOINED, usb: false, lines: [{ usb: true, runs: true }, { cells: true }] },
  [ANGLE]: { begins: JOINED, usb: true, cells: true, runs: true, lines: [{}, { own: true }] },
};

/** What lies there after these lines were ticked off. */
export function table(step, ticked) {
  const { begins, lines, usb, cells = false, runs = false, dial = "OFF", probes = null } = STEPS[step];
  const now = { lies: new Set(begins), usb, cells, runs, dial, probes, full: false, own: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["usb", "cells", "dial", "probes", "runs", "full", "own"]) if (name in line) now[name] = line[name];
  });
  return now;
}
