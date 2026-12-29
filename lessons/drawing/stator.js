// Coils that stand still round a magnet that turns, from the front: a stepper, or a motor without brushes. What the coils do together is their field, a black mark on the outside. The magnet's N, a
// teal dot there, wants to be at it, and the teal arrow between the two is its torque. Angles are in degrees, clockwise from the top. Its styles are in motors.css.

import { say, svg, text, tint } from "./draw.js";
import { turning } from "./force.js";

const at = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)];
const go = (radius, degrees) => at(radius, degrees).map((one) => one.toFixed(1)).join(" ");
const sector = (inner, outer, from, to) => `M${go(outer, from)}A${outer} ${outer} 0 ${to - from > 180 ? 1 : 0} 1 ${go(outer, to)}L${go(inner, to)}A${inner} ${inner} 0 ${to - from > 180 ? 1 : 0} 0 ${go(inner, from)}Z`;
const level = (degrees) => 90 - degrees; // as turning() counts

const DIAL = 238; // units: how far out the two marks are
export const ROOM = 262; // and how much room all of it takes to each side
const TURNS = 4; // of wire, on each coil
const INSIDE = { foot: [98, 134], half: 25, wire: [144, 178], rim: [184, 214], name: 199, face: 116, magnet: [0, 90], letter: 54 }; // the magnet turns in the middle
const OUTSIDE = { foot: [104, 134], half: 25, wire: [52, 94], rim: null, name: null, face: 119, magnet: [142, 192], letter: 167 }; // the magnets are a ring round the coils

/** The two pairs of a stepper: a pair is one coil, wound on two sides, so its two feet are opposite poles. */
export const TWO_PAIRS = [{ at: 0, coil: 0, way: 1, name: "A" }, { at: 90, coil: 1, way: 1, name: "B" }, { at: 180, coil: 0, way: -1, name: "A" }, { at: 270, coil: 1, way: -1, name: "B" }];
/** The three coils of a motor without brushes. */
export const THREE_COILS = ["A", "B", "C"].map((name, n) => ({ at: 120 * n, coil: n, way: 1, name }));

/**
 * `poles` says where each foot of iron stands and which coil is on it. With `outside` the magnets turn round the coils. `field` is what the mark is called.
 * `show({ amps, magnet, angle, load, strong })`: the current of each coil as a part of the full one, where the magnet's N is, where the field points or null, what pulls it back, and how strong the pull is, both from 0 to 1.
 */
export function stator({ poles, outside = false, field = "" }) {
  const own = outside ? OUTSIDE : INSIDE;
  const long = outside ? 30 : own.rim[0] + 4; // where the iron of a pole begins, or ends
  const irons = poles.map((pole) => {
    const turns = Array.from({ length: TURNS }, (_, n) => {
      const y = -(own.wire[0] + ((own.wire[1] - own.wire[0]) * n) / (TURNS - 1));
      return svg("path", { class: "stator-turn", d: `M-42 ${y}H42` });
    });
    const face = text(...at(own.face, pole.at), "", { class: "stator-face", dy: 10 });
    return { pole, turns, face, node: svg("g", { transform: `rotate(${pole.at})` }, svg("path", { class: "stator-iron", d: `M${-own.half} ${-long}V${-own.foot[0] - 14}H${own.half}V${-long}Z` }), svg("path", { class: "stator-iron", d: sector(...own.foot, -30, 30) }), turns) };
  });
  const magnet = svg("g", {}, outside ? svg("circle", { class: "stator-bell", r: own.magnet[1] + 7 }) : [], ["south", "north"].map((pole, n) => svg("path", { class: `rotor-${pole}`, d: sector(...own.magnet, n ? -90 : 90, n ? 90 : 270) })));
  const letters = ["N", "S"].map((one) => text(0, 0, one, { class: `rotor-letter ${one === "N" ? "of-north" : "of-south"}` }));
  const [pull, back] = [turning("hold", DIAL), turning("load", DIAL)];
  const [dot, mark, name] = [svg("circle", { class: "rotor-dot", r: 11 }), svg("path", { class: "field-mark", d: `M0 ${-DIAL + 10}l-17 -30h34Z` }), text(0, 0, field, { class: "field-name" })];
  return {
    node: svg("g", { class: "stator" }, svg("circle", { class: "stator-dial", r: DIAL }), own.rim ? svg("path", { class: "stator-rim", "fill-rule": "evenodd", d: `${sector(...own.rim, 0, 180)}${sector(...own.rim, 180, 360)}` }) : [], outside ? magnet : [], irons.map((one) => one.node),
      own.name ? poles.map((pole) => text(...at(own.name, pole.at), pole.name, { class: "stator-name", dy: 9 })) : svg("circle", { class: "stator-hub", r: 34 }), outside ? [] : magnet, letters, svg("circle", { class: "axle", r: 14 }), irons.map((one) => one.face), back.node, pull.node, dot, mark, name),
    show({ amps, magnet: turned, angle = null, load = 0, strong = 1 }) {
      for (const { pole, turns, face } of irons) {
        const flows = amps[pole.coil] * pole.way;
        const on = Math.abs(flows) > 0.04;
        turns.forEach((one, n) => (one.style.stroke = on ? tint(0.5 + (flows / 2) * (1 - (2 * n) / (TURNS - 1))) : "var(--loose)"));
        say(face, on ? (flows > 0 ? "S" : "N") : "");
        face.style.opacity = Math.min(1, Math.abs(flows) * 1.6);
      }
      magnet.setAttribute("transform", `rotate(${(turned % 360).toFixed(2)})`);
      letters.forEach((one, n) => {
        const [x, y] = at(own.letter, turned + 180 * n);
        one.setAttribute("x", x.toFixed(1));
        one.setAttribute("y", (y + 13).toFixed(1));
      });
      dot.setAttribute("transform", `translate(${go(DIAL, turned)})`);
      for (const one of [mark, name]) one.style.opacity = angle === null ? 0 : 1;
      const gap = angle === null ? 0 : ((((angle - turned + 180) % 360) + 360) % 360) - 180;
      mark.setAttribute("transform", `rotate(${angle ?? 0})`);
      const [x, y] = at(DIAL + 50, angle ?? 0);
      name.setAttribute("x", x.toFixed(1));
      name.setAttribute("y", (y + 8).toFixed(1));
      const drawn = Math.abs(gap) > 176 || strong < 0.05 ? 0 : gap; // at a dead point nothing pulls
      pull.set(level(turned), level(turned + drawn));
      back.set(level(turned), level(turned - 60 * load));
    },
  };
}
