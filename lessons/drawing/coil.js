// A motor from the front, drawn simply: one coil between two magnets. A current makes the coil a magnet too, and which way it flows decides which of
// its ends is N. So one sees why a motor turns, and why it turns the other way when the current does.

import { svg, text, tint } from "./draw.js";
import { arrow } from "./force.js";

const [GAP, INNER, OUTER, CASE] = [172, 188, 246, 254]; // units: where the coil ends, the two sides of a magnet, and the case
const WIDE = 47; // degrees: how far a magnet reaches to both sides
const TURNS = [-112, -87, -62, -37, 37, 62, 87, 112]; // y of the turns of wire on the upright coil
const [HALF, WIRES, FOOT] = [55, 25, 326]; // half as wide as a turn is, how far each of the two wires is from the middle, and where they end below
const BEADS = 3; // on each turn

const at = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)].map((one) => one.toFixed(1)).join(" ");
/** A piece of a ring between two angles, in degrees clockwise from the top. */
const sector = (inner, outer, from, to) => `M${at(outer, from)}A${outer} ${outer} 0 0 1 ${at(outer, to)}L${at(inner, to)}A${inner} ${inner} 0 0 0 ${at(inner, from)}Z`;

/** The iron that carries the coil: a bar with a curved foot at each end. */
const iron = (name) => svg("path", { class: name, d: `M-35 0V-146H35V146H-35Z${sector(140, GAP, -33, 33)}${sector(140, GAP, 147, 213)}` });

/**
 * The coil between its magnets, round (0, 0), about 510 units wide. Its two wires leave at the bottom.
 * `show(angle, way, gone)` draws it: `angle` in degrees clockwise from upright, `way` is 1 or −1 for the two directions of the current and 0 for none,
 * and `gone` is how many units the beads have moved. With 1 the upper end is N, and the coil turns clockwise. The upper end keeps its letter while the
 * coil turns, because the commutator of a real motor turns the current round at each half turn.
 */
export function coil() {
  const magnet = (middle, pole) => [svg("path", { class: "magnet", d: sector(INNER, OUTER, middle - WIDE, middle + WIDE) }), text(middle === 90 ? 217 : -217, 16, pole, { class: "pole" })];
  const wires = [-WIRES, WIRES].map((x) => svg("path", { class: "wire", d: `M${x} ${FOOT}V0` }));
  const signs = [-WIRES - 38, WIRES + 38].map((x) => text(x, FOOT - 6, ""));
  const turns = TURNS.map((y) => svg("path", { class: "turn", d: `M${-HALF} ${y}H${HALF}` }));
  const beads = TURNS.map(() => Array.from({ length: BEADS }, () => svg("circle", { r: 4.5 })));
  const rotor = svg("g", {}, iron("iron-edge"), iron("iron"), turns, svg("g", { class: "flow" }, beads), svg("circle", { class: "axle", r: 19 }));
  const poles = [0, 1].map(() => text(0, 0, "", { class: "pole" }));
  const pushes = [arrow("hold"), arrow("hold")];
  return {
    node: svg("g", { class: "coil" }, svg("circle", { class: "coil-case", r: CASE }), magnet(270, "N"), magnet(90, "S"), wires, signs, rotor, poles, pushes.map((one) => one.node)),
    show(angle, way, gone) {
      rotor.setAttribute("transform", `rotate(${angle % 360})`);
      const upper = Math.cos((angle * Math.PI) / 180) >= 0; // whether the end that began on top is there now
      const on = upper ? way : -way; // which way the current flows in the coil itself
      turns.forEach((one, n) => (one.style.stroke = way ? tint(on > 0 ? 1 - n / (TURNS.length - 1) : n / (TURNS.length - 1)) : "var(--loose)"));
      beads.forEach((row, line) => row.forEach((one, n) => {
        const far = ((((n + line * 0.4) / BEADS + gone / (2 * HALF)) % 1) + 1) % 1;
        one.setAttribute("cx", (on < 0 ? HALF : -HALF) + (on < 0 ? -1 : 1) * far * 2 * HALF);
        one.setAttribute("cy", TURNS[line]);
        one.style.opacity = way ? 1 : 0;
      }));
      wires.forEach((one, n) => (one.style.stroke = way ? tint((n === 0) === way > 0 ? 1 : 0) : "var(--loose)"));
      signs.forEach((one, n) => (one.textContent = !way ? "" : (n === 0) === way > 0 ? "+" : "−"));
      poles.forEach((one, n) => {
        const turned = ((angle + n * 180) * Math.PI) / 180;
        one.setAttribute("x", 153 * Math.sin(turned));
        one.setAttribute("y", -153 * Math.cos(turned) + 13);
        one.textContent = !way ? "" : (Math.cos(turned) >= 0) === way > 0 ? "N" : "S";
      });
      pushes[0].set(-52 * way, -211, 104 * way, 0);
      pushes[1].set(52 * way, 211, -104 * way, 0);
    },
  };
}
