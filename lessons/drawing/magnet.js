// A magnet and its field. Seen from above, a field that comes towards us is a ring with a dot, the tip of an arrow, and one that goes away from us
// is a ring with a cross, its feathers. A compass needle shows where the field goes, and a clock which way a magnet pushes charge that moves.

import { say, svg, text } from "./draw.js";
import { arrow } from "./force.js";

/** The sign of a field that comes towards us, "N", or goes away, "S": the end of the magnet that looks at us. */
export function fieldSign(radius = 15) {
  const [dot, cross] = [svg("circle", { class: "field-dot", r: radius * 0.34 }), svg("path", { class: "field-cross", d: `M${-radius * 0.68} ${-radius * 0.68}L${radius * 0.68} ${radius * 0.68}M${radius * 0.68} ${-radius * 0.68}L${-radius * 0.68} ${radius * 0.68}` })];
  return {
    node: svg("g", { class: "field-sign" }, svg("circle", { class: "field-ring", r: radius }), dot, cross),
    set(pole) {
      dot.style.opacity = pole === "N" ? 1 : 0;
      cross.style.opacity = pole === "N" ? 0 : 1;
    },
  };
}

/** Which end of a magnet looks at us: its letter, and beside it the sign of the field. About 90 units wide, round (0, 0). With null nobody knows yet. */
export function facing() {
  const [letter, sign] = [text(-24, 15, "", { class: "face-letter" }), fieldSign(19)];
  return {
    node: svg("g", {}, letter, svg("g", { transform: "translate(24 0)" }, sign.node)),
    set(pole) {
      say(letter, pole ?? "?");
      sign.node.style.opacity = pole ? 1 : 0;
      sign.set(pole);
    },
  };
}

/** A needle of a compass, 84 units long, round (0, 0). Its dark half is its N and shows where the field goes: turn it there. */
export const needle = () => svg("g", { class: "compass" }, svg("circle", { class: "compass-case", r: 48 }), svg("path", { class: "compass-north", d: "M42 0L0 -12V12Z" }), svg("path", { class: "compass-south", d: "M-42 0L0 -12V12Z" }), svg("circle", { class: "compass-pin", r: 4 }));

/** The rule on a clock, round (0, 0): the ink hand is the way of the charge, the teal one the push, a quarter turn on. `set(goes, push)` takes both as [right, down]. */
export function quarter() {
  const [FACE, HAND, ROUND] = [62, 52, 80];
  const marks = Array.from({ length: 12 }, (_, n) => svg("path", { class: "quarter-mark", d: `M0 ${3 - FACE}v9`, transform: `rotate(${n * 30})` }));
  const [push, goes] = [arrow("hold"), arrow("own")];
  const [round, tip] = [svg("path", { class: "quarter-round" }), svg("path", { class: "quarter-tip" })];
  const at = (degrees, radius) => [Math.cos, Math.sin].map((one) => (one((degrees * Math.PI) / 180) * radius).toFixed(1)).join(" ");
  return {
    node: svg("g", {}, svg("circle", { class: "quarter-face", r: FACE }), marks, round, tip, push.node, goes.node),
    set(way, side) {
      goes.set(0, 0, way[0] * HAND, way[1] * HAND);
      push.set(0, 0, side[0] * HAND, side[1] * HAND);
      const from = (Math.atan2(way[1], way[0]) * 180) / Math.PI;
      const on = way[0] * side[1] - way[1] * side[0]; // 1 clockwise, −1 back
      round.setAttribute("d", `M${at(from + 14 * on, ROUND)}A${ROUND} ${ROUND} 0 0 ${on > 0 ? 1 : 0} ${at(from + 62 * on, ROUND)}`);
      tip.setAttribute("d", `M${at(from + 82 * on, ROUND)}L${at(from + 58 * on, ROUND + 11)}L${at(from + 58 * on, ROUND - 11)}Z`);
    },
  };
}
