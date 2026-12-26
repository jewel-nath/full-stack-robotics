// A potentiometer: a resistor bent into a ring, with a finger that slides along it. Opened, so that one sees both, and closed, as it sits on a board.

import { svg, tint } from "./draw.js";

export const TURN = 300; // degrees from one end to the other
const around = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)];
const at = (angle) => angle - TURN / 2; // 0 is the end at the lower left, and TURN the one at the lower right
const line = (points) => `M${points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}`;

/**
 * Opened, round (0, 0), its ring `r` units large. The left leg belongs to the low end, the right one to the high end, the middle one to the finger. `bends` are
 * those of the way inside. `show(angle, part)` puts the finger at an angle; `part` is what the high end has of the full voltage, which is its colour.
 */
export function potentiometer(r, bends = 10) {
  const [low, high] = [around(r, at(0)), around(r, at(TURN))];
  const arc = (radius, [x1, y1], [x2, y2]) => `M${x1} ${y1}A${radius} ${radius} 0 1 1 ${x2} ${y2}`;
  const zigzag = Array.from({ length: 2 * bends }, (_, n) => {
    const point = (k) => around(r + (k % 2 ? (k % 4 === 1 ? 13 : -13) : 0), at((k * TURN) / (2 * bends)));
    return svg("path", { class: "ring-way", d: line([point(n), point(n + 1)]) });
  });
  const leg = (x, from) => svg("path", { class: "wire", d: `M${from.join(" ")}L${x} ${r + 34}V${r + 78}` });
  const legs = [leg(-46, low), leg(0, [0, 0]), leg(46, high)];
  const finger = svg("g", {}, svg("path", { class: "finger-arm", d: `M0 0V${12 - r}` }), svg("circle", { class: "finger-tip", cy: -r, r: 11 }));
  const cap = svg("g", {}, svg("circle", { class: "knob-cap", r: r * 0.36 }), svg("path", { class: "knob-mark", d: `M0 ${-r * 0.1}V${-r * 0.3}` }));
  return {
    node: svg("g", { class: "potentiometer" }, svg("path", { class: "ring-edge", d: arc(r, low, high) }), svg("path", { class: "ring-body", d: arc(r, low, high) }), zigzag, legs, finger, cap),
    show(angle, part) {
      zigzag.forEach((one, n) => (one.style.stroke = tint((part * (n + 0.5)) / zigzag.length)));
      legs.forEach((one, n) => (one.style.stroke = tint([0, (part * angle) / TURN, part][n])));
      for (const one of [finger, cap]) one.setAttribute("transform", `rotate(${at(angle)})`);
    },
  };
}

/** Closed, from the front, as it stands on a board: its three legs come from above, at x = −`gap`, 0 and `gap`, and its middle is `down` units below them. `turn(angle)`. */
export function knob({ gap, down, r }) {
  const cap = svg("g", {}, svg("circle", { class: "knob-cap", r: r * 0.62 }), svg("path", { class: "knob-mark", d: `M0 ${-r * 0.2}V${-r * 0.52}` }));
  return {
    node: svg("g", { class: "knob" }, svg("path", { class: "knob-legs", d: [-gap, 0, gap].map((x) => `M${x} 0V${down}`).join("") }), svg("g", { transform: `translate(0 ${down})` }, svg("rect", { class: "knob-neck", x: -gap - 8, y: -r - 8, width: 2 * gap + 16, height: 24, rx: 4 }), svg("circle", { class: "knob-can", r }), cap)),
    turn: (angle) => cap.setAttribute("transform", `rotate(${at(angle)})`),
  };
}
