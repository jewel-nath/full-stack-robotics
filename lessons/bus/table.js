// What lies on the breadboard while the circuit of "Logic level and pull-up" is joined again, two buttons on one wire. The parts and the wires, hole by hole, are those of that lesson.

import { THINGS, WIRES } from "../logic-level/table.js";

export { THINGS, WIRES };
export const [PARTS, JOIN, HEAR] = [0, 1, 3]; // steps of Build: what one needs, joining it, and the letter that the picture sends

/** What each line of the list adds, or which button it presses. */
export const LINES = [
  { add: ["fet"] }, { add: ["led", "saver"] }, { add: ["out", "feed", "line"] }, { add: ["pullUp"] }, { add: ["left", "leftMinus"] }, { add: ["right", "rightMinus", "join"] }, { add: ["plus", "minus"] }, { taps: ["left", "right"] },
];

/** What lies there after these lines were ticked off, whether the LED has its current, and the buttons that are tried. */
export function table(ticked) {
  const done = LINES.filter((_, n) => ticked.has(n));
  const lies = new Set(done.flatMap((line) => line.add ?? []));
  return { lies, whole: ["fet", "led", "saver", "out", "feed", "pullUp", "plus", "minus"].every((name) => lies.has(name)), taps: done.flatMap((line) => line.taps ?? []) };
}
