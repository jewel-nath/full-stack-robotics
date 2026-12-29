// Motors as one buys them, flat and from above: a small hobby servo with its arm, and a square stepper with its four wires. Styles in motors.css.

import { lined, svg } from "./draw.js";

/** A small servo of 23 × 12 mm, `mm` units for one. Its arm turns round (0, 0) and is 16 mm long. `turn(degrees)` counts clockwise from straight up. Its three wires leave at `ends`: −, + and the signal. */
export function servo(mm) {
  const box = (name, x, y, wide, high, rx = 1) => svg("rect", { class: name, x: x * mm, y: y * mm, width: wide * mm, height: high * mm, rx: rx * mm });
  const horn = svg("g", {}, svg("path", { class: "servo-horn", d: `M${-2.6 * mm} 0L${-1.5 * mm} ${-15 * mm}A${1.5 * mm} ${1.5 * mm} 0 0 1 ${1.5 * mm} ${-15 * mm}L${2.6 * mm} 0A${2.6 * mm} ${2.6 * mm} 0 0 1 ${-2.6 * mm} 0Z` }), [6, 9, 12].map((far) => svg("circle", { class: "servo-hole", cy: -far * mm, r: 0.55 * mm })));
  return {
    node: svg("g", { class: "servo" }, lined("servo-case", box("servo-ear", -10.8, -4.4, 32.4, 8.8), box("servo-box", -6.1, -6.1, 23, 12.2)), [-8.6, 19.4].map((x) => svg("circle", { class: "servo-hole", cx: x * mm, r: mm })), svg("circle", { class: "servo-tower", r: 5.6 * mm }), horn, svg("circle", { class: "servo-hub", r: 1.6 * mm })),
    turn: (angle) => horn.setAttribute("transform", `rotate(${angle.toFixed(2)})`),
    ends: [-1.6, 0, 1.6].map((y) => [16.9 * mm, y * mm]),
  };
}

/** A stepper of 42 × 42 mm from its front, round (0, 0). `turn(degrees)` turns its shaft with the flat side, and what the lesson put on it. Its four wires leave below, at `ends`. */
export function stepper(mm, on = []) {
  const [half, cut] = [21 * mm, 4.5 * mm];
  const shaft = svg("g", {}, on, svg("circle", { class: "axle", r: 2.5 * mm }), svg("path", { class: "stepper-flat", d: `M${-1.5 * mm} ${-2 * mm}H${1.5 * mm}` }));
  return {
    node: svg("g", { class: "stepper" }, svg("path", { class: "stepper-body", d: `M${cut - half} ${-half}H${half - cut}L${half} ${cut - half}V${half - cut}L${half - cut} ${half}H${cut - half}L${-half} ${half - cut}V${cut - half}Z` }),
      [-15.5, 15.5].flatMap((x) => [-15.5, 15.5].map((y) => svg("circle", { class: "stepper-screw", cx: x * mm, cy: y * mm, r: 1.7 * mm }))), svg("circle", { class: "stepper-boss", r: 11 * mm }), shaft),
    turn: (angle) => shaft.setAttribute("transform", `rotate(${angle.toFixed(2)})`),
    ends: [-4.5, -1.5, 1.5, 4.5].map((x) => [x * mm, half]),
  };
}
