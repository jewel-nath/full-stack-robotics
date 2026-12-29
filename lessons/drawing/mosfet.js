// A MOSFET: looked into, as the real part with three legs, and its sign. Always an n-channel one: more volts at its gate, and the way from drain to source opens.

import { Fade, follow, svg, text, tint } from "./draw.js";
import { diodeSign } from "./diode.js";

const [HIGH, GATE, RIGHT] = [90, -96, 76]; // half as high as its body, and how far that reaches to the left and to the right
const [BLOCK, EDGE] = [44, -26]; // y where the blocks of drain and source end, and x of the glass, at which the way opens
const colour = (part) => (part === null ? "var(--loose)" : tint(part));

/**
 * Looked into, round (0, 0). The current comes in at the drain, (0, -90), and leaves at the source, (0, 90). The gate's wire ends at (-96, 0): it leads to a plate behind
 * glass. `show({ drain, source, gate, open, turned }, seconds)`: the first three are parts of the full voltage, or null for what is joined to nothing. `open`, from
 * 0 to 1, is how wide the way is, and `charge` how much sits on the plate, else it is the gate's part. `turned` stands it on its head. `diode` shows the one inside, and
 * with `lies` its letters stand upright when the whole is turned by 90°.
 */
export function mosfet({ diode = false, lies = false } = {}) {
  const [fade, way] = [new Fade([0, -BLOCK], [0, BLOCK]), svg("rect", { class: "mosfet-way", x: EDGE, y: -BLOCK, height: 2 * BLOCK })];
  way.style.fill = fade.paint;
  const block = (side) => svg("path", { d: `M-7.5 ${side * HIGH}V${side * 64}H-24V${side * BLOCK}H24V${side * 64}H7.5V${side * HIGH}Z` });
  const [drain, source] = [block(-1), block(1)];
  const plate = svg("path", { d: `M${GATE} -7.5H-58V-42H-40V42H-58V7.5H${GATE}Z` });
  const charges = [-30, -10, 10, 30].map((cy) => svg("circle", { class: "mosfet-charge", cx: -49, cy, r: 6 }));
  const inner = svg("g", { class: "mosfet-diode" }, svg("path", { d: "M20 -54H48V54H20" }), svg("g", { transform: "translate(48 0) rotate(-90)" }, diodeSign(15)));
  const flips = svg("g", {}, svg("rect", { class: "mosfet-body", x: GATE, y: -HIGH, width: RIGHT - GATE, height: 2 * HIGH, rx: 14 }), way, drain, source, svg("rect", { class: "mosfet-glass", x: EDGE - 10, y: -BLOCK - 4, width: 9, height: 2 * BLOCK + 8 }), diode ? inner : [], plate, charges);
  const letter = (name) => text(0, 9, name, { class: "mosfet-letter", transform: `rotate(${lies ? -90 : 0})` });
  const letters = ["D", "S"].map((name) => svg("g", {}, letter(name)));
  let stands = 1;
  let wide = 0;
  return {
    node: svg("g", { class: "mosfet" }, fade.node, flips, svg("g", { transform: "translate(-77 -28)" }, letter("G")), letters),
    show({ drain: high, source: low, gate, open, charge = gate ?? 0, turned = false }, seconds) {
      stands = follow(stands, turned ? -1 : 1, seconds * 9);
      wide = follow(wide, open > 0.02 ? 22 + 28 * open : 0, seconds * 9);
      flips.setAttribute("transform", `scale(1 ${stands.toFixed(3)})`);
      way.setAttribute("width", wide);
      fade.set(high ?? 0, low ?? 0);
      drain.style.fill = colour(high);
      source.style.fill = colour(low);
      plate.style.fill = colour(gate);
      charges.forEach((one, n) => (one.style.opacity = Math.max(0, Math.min(1, charge * 4.8 - [1, 0, 2, 3][n]))));
      letters.forEach((one, n) => one.setAttribute("transform", `translate(56 ${(n ? 71 : -71) * (stands < 0 ? -1 : 1)})`));
    },
  };
}

const PITCH = 2.54; // mm between two legs

/** The real part from the front, `mm` units for each millimetre: G, D and S from left to right. The end of its middle leg is at (0, 0), and its body stands above. `long` is how many mm of its legs one sees. */
export function to220(mm, name = "", long = 13.5) {
  const box = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x: x * mm, y: y * mm, width: width * mm, height: height * mm, rx: rx * mm });
  const leg = (n) => [box("to220-leg", n * PITCH - 0.4, -long, 0.8, long, 0.2), box("to220-leg", n * PITCH - 0.7, -long, 1.4, Math.min(3.8, long))];
  return {
    node: svg("g", { class: "to220" }, [-1, 0, 1].map(leg), box("to220-tab", -5.1, -long - 15.2, 10.2, 8, 0.3), svg("circle", { class: "to220-hole", cy: (-long - 12.4) * mm, r: 1.9 * mm }), box("to220-body", -5.1, -long - 9, 10.2, 9, 0.3), text(0, (-long - 3.8) * mm, name, { class: "to220-name" })),
    legs: [-1, 0, 1].map((n) => [n * PITCH * mm, 0]),
    top: (-long - 15.2) * mm,
    middle: (-long - 4.5) * mm,
  };
}

/** Its sign, round (0, 0), 2 × `size` high. Its wires join at (0, -size), the drain, (0, size), the source, and (-size, size / 2), the gate. The small arrow is that of the diode inside. */
export function mosfetSign(size) {
  const [bar, plate] = [-size * 0.42, -size * 0.62];
  const level = (y) => `M${bar} ${y}H0`;
  return svg("g", { class: "mosfet-sign" },
    svg("path", { d: `M0 ${-size}V${-size / 2}${level(-size / 2)}M0 ${size}V0${level(size / 2)}${level(0)}M${-size} ${size / 2}H${plate}V${-size / 2}${[-1, 0, 1].map((n) => `M${bar} ${(n - 0.32) * (size / 2)}V${(n + 0.32) * (size / 2)}`).join("")}` }),
    svg("path", { class: "mosfet-arrow", d: `M${bar + size * 0.04} 0l${size * 0.26} ${-size * 0.13}v${size * 0.26}Z` }));
}
