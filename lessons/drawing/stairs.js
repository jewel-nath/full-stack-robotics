// The stairs of thousands: M, k, the unit itself, m and µ. Each step stands on three digits of the number below it, because 1000 = 10 × 10 × 10.
// The digits of a value never move. Only the yellow point does: it stands behind the step whose unit one looks with.

import { pressable, say, svg, text } from "./draw.js";
import { STEPS, written } from "./thousands.js";

const [CELL, WIDE, GAP, HIGH] = [44, 132, 16, 74]; // units: a digit, a step, the room between two steps where the point stands, and a row of digits
const FAST = 5; // places in a second that the point hops

/** How wide so many steps are, and a row of digits under them. */
export const width = (steps) => steps.length * (WIDE + GAP) - GAP;
const LOWER = [...STEPS, "n", "p"]; // two more below micro, nano and pico, for the stairs alone: a row of digits ends at micro
const left = (step, steps) => (LOWER.indexOf(step) - LOWER.indexOf(steps[0])) * (WIDE + GAP);

/**
 * The steps, from (0, 0) at the top of the first one down to `foot`. Each is `rise` lower than the one before. `press(step)` is called when one is pressed.
 * `show(unit, now, names)` writes the unit on them and lights the step `now`. `names` gives each step its name, such as { m: "milli" }.
 */
export function stairs({ steps = STEPS, rise, foot, press }) {
  const all = steps.map((step, n) => {
    const [y, label, name] = [n * rise, text(WIDE / 2, 48, "", { class: "step-unit" }), text(WIDE / 2, 89, "", { class: "step-name" })];
    const node = svg("g", { class: "step", transform: `translate(${left(step, steps)} ${y})` },
      svg("rect", { class: "hit", x: -GAP / 2, y: -10, width: WIDE + GAP, height: foot - y + 10 }), svg("rect", { class: "step-block", width: WIDE, height: foot - y, rx: 10 }), label, name);
    return { step, label, name, node: press ? pressable(node, () => press(step)) : node };
  });
  return {
    node: svg("g", { class: "stairs" }, all.map((one) => one.node)),
    show(unit, now, names = {}, used = steps) {
      for (const { step, label, name, node } of all) {
        say(label, step + unit);
        say(name, names[step] ?? "");
        node.classList.toggle("on", step === now);
        node.classList.toggle("away", !used.includes(step));
      }
    },
  };
}

/**
 * One value as a row of digits, from (0, 0). `show(value, step, seconds)` lets the point hop to a step, place by place, and says whether it is there.
 * Without a value the row is empty. `used` are the steps that this unit has: a byte has no thousandth part.
 */
export function digitRow({ steps = STEPS }) {
  const backs = steps.map((step) => ({ step, node: svg("rect", { class: "digits-back", x: left(step, steps), width: WIDE, height: HIGH, rx: 10 }) }));
  const digits = steps.flatMap((step) => [0, 1, 2].map((i) => ({ step, n: STEPS.indexOf(step) * 3 + i, node: text(left(step, steps) + (i + 0.5) * CELL, 54, "", { class: "digit" }) })));
  const point = svg("circle", { class: "point", r: 9 });
  const at = (place) => { // x of the point behind so many digits
    const n = Math.max(0, Math.ceil(place / 3) - 1);
    return left(STEPS[n], steps) + (place - n * 3) * CELL + (place % 3 ? 0 : GAP / 2);
  };
  let place = null;
  return {
    node: svg("g", {}, backs.map((one) => one.node), digits.map((one) => one.node), point),
    show(value, step, seconds, used = steps) {
      for (const { step: own, node } of [...backs, ...digits]) node.classList.toggle("away", !used.includes(own));
      const empty = value === null;
      point.classList.toggle("away", empty || !steps.includes(step));
      const goal = written(value ?? 0, step).point;
      const way = goal - (place ?? goal);
      place = !seconds || Math.abs(way) < 0.02 ? goal : place + Math.sign(way) * Math.min(Math.abs(way), seconds * FAST);
      const near = Math.round(place);
      const { all, first, last } = written(value ?? 0, STEPS[Math.ceil(near / 3) - 1]);
      for (const { n, node } of digits) {
        say(node, empty ? "" : all[n]);
        node.classList.toggle("spare", n < Math.min(first, near - 1) || n >= Math.max(last, near)); // zeros that one does not write
      }
      point.setAttribute("transform", `translate(${at(place).toFixed(1)} ${(52 - Math.abs(Math.sin(Math.PI * place)) * 34).toFixed(1)})`);
      return place === goal;
    },
    /** The next value begins with its point in place. */
    again: () => (place = null),
  };
}
