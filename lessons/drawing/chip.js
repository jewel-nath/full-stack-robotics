// Boards and chips, flat and from above: slate like all things, with metal legs. What a chip feels at its pin stands on its back.

import { say, svg, text } from "./draw.js";

const [WIDE, HIGH, LEG] = [170, 184, 26]; // of its body, and how far a leg stands out
const LEGS = [28, 60, 92, 124, 156]; // y of the five on each side
const [PIN, ZERO] = [LEGS[1], LEGS[4]]; // the one that is used, and the one that is joined to 0 V

/**
 * A microcontroller with five legs on each side, its body from (0, 0) to 170 × 184. `pin` is the end of the leg that is used, `zero` the end of the one
 * that belongs to 0 V. `read("3.33 V", "noticed")` writes on it what the pin feels: "noticed" is yellow, "low" is pale, and "over" is red, too much for it.
 */
export function chip(name) {
  const legs = [-LEG, WIDE].flatMap((x) => LEGS.map((y) => svg("rect", { class: x < 0 && y === PIN ? "leg used" : "leg", x: x - (x < 0 ? 0 : 4), y: y - 7, width: LEG + 4, height: 14, rx: 3 })));
  const [plate, reads] = [svg("rect", { class: "chip-plate", x: 20, y: 86, width: WIDE - 40, height: 52, rx: 9 }), text(WIDE / 2, 123, "", { class: "chip-reads" })];
  const node = svg("g", { class: "chip" }, legs, svg("rect", { class: "chip-body", width: WIDE, height: HIGH, rx: 14 }), svg("circle", { class: "chip-mark", cx: WIDE - 22, cy: 22, r: 7 }), plate, text(WIDE / 2, 62, name, { class: "chip-name" }), reads);
  return {
    node,
    pin: [-LEG, PIN],
    zero: [-LEG, ZERO],
    read(words, how = "low") {
      say(reads, words);
      node.dataset.feels = how;
    },
  };
}

/** A sensor that measures with sound: a board with two round eyes, 2 × `half` wide and 0.9 × `half` high, round (0, 0). `eyes` are their middles, `r` their radius. */
export function sonar(half) {
  const [high, r] = [half * 0.45, half * 0.36];
  const eye = (x) => svg("g", { transform: `translate(${x} 0)` }, svg("circle", { class: "eye-rim", r }), svg("circle", { class: "eye-inside", r: r * 0.7 }), svg("circle", { class: "eye-middle", r: r * 0.24 }));
  return { node: svg("g", { class: "sonar" }, svg("rect", { class: "sonar-board", x: -half, y: -high, width: 2 * half, height: 2 * high, rx: half * 0.14 }), eye(-half * 0.52), eye(half * 0.52)), eyes: [[-half * 0.52, 0], [half * 0.52, 0]], r };
}
