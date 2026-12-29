// One loop of wire on an axle in front of a magnet, whose N looks at us, so the clock rule holds as in the pictures from above. Below it the same loop
// from its left end, as a motor is always drawn: there N is on the left and S on the right. Its current comes by two wires, or through a commutator.

import { Fade, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { facing } from "../drawing/magnet.js";

const [LONG, RADIUS] = [165, 100]; // half of the loop's length, and how far its two sides are from the axle
const MIDDLE = [420, 222];
const END = { x: 400, y: 545, radius: 70 }; // the view from the left end
const [LEADS, NEAR] = [-LONG - 62, 0.13]; // where its two ends stop, and how far from the axle they are there, as a part of RADIUS
const BEADS = 22;

/** A place in the room on the paper: x to the right, y up, z towards us. */
const seen = ([x, y, z]) => [MIDDLE[0] + x + z * 0.42, MIDDLE[1] - y + z * 0.46];
const path = (points) => `M${points.map((one) => seen(one).map((value) => value.toFixed(1)).join(" ")).join("L")}`;

/** `commutator` gives it one, else its current always flows the same way round. `alone` leaves the view from the end away, and names the two wires; `near` leaves only that view, large, with a stripe on the wire that was behind at first. */
export function turning(names, { commutator = false, alone = false, near = false } = {}) {
  const halves = [1, -1].map(() => {
    const fade = new Fade([MIDDLE[0] - LONG, 0], [MIDDLE[0] + LONG, 0]);
    const [edge, line] = [svg("path", { class: "loop-edge" }), svg("path", { class: "loop-line", stroke: fade.paint })];
    return { fade, edge, line, node: svg("g", {}, fade.node, edge, line), push: arrow("hold"), goes: arrow("own") };
  });
  const axle = svg("path", { class: "loop-axle", d: `M${MIDDLE[0] + LEADS - 60} ${MIDDLE[1]}H${MIDDLE[0] + LONG + 70}` });
  const beads = Array.from({ length: BEADS }, () => svg("circle", { r: 4.5 }));
  const [stage, letter] = [svg("g"), facing()];
  const [backX, backY] = seen([0, 0, -RADIUS - 62]);
  letter.set("N");

  // from its left end
  const ends = halves.map(() => ({ dot: svg("circle", { class: "end-wire", r: 14 }), push: arrow("hold") }));
  const across = svg("path", { class: "end-loop" });
  const joints = halves.map(() => svg("path", { class: "end-joint" })); // from each half of the ring to its wire
  const mark = svg("path", { class: "end-mark", d: near ? "M0 -9V9" : "" });
  const block = (x, pole) => [svg("rect", { class: "magnet", x: END.x + x - 34, y: END.y - 78, width: 68, height: 156, rx: 6 }), text(END.x + x, END.y + 15, pole, { class: "pole" })];
  const ring = [1, -1].map((side) => svg("path", { class: "ring-half", d: `M${3 * side} -27A27 27 0 0 ${side > 0 ? 1 : 0} ${3 * side} 27V13A13 13 0 0 ${side > 0 ? 0 : 1} ${3 * side} -13Z` }));
  const split = svg("g", {}, ring);
  const brushes = [-1, 1].map((side) => svg("path", { class: "brush", d: `M${END.x + side * 29} ${END.y}h${side * 16}V678`, stroke: tint(side < 0 ? 1 : 0) }));
  const signs = [[-1, "+"], [1, "−"]].map(([side, sign]) => text(END.x + side * 70, 684, sign, { class: "end-sign" }));

  const front = svg("g", {}, svg("rect", { class: "magnet-top", x: backX - 205, y: backY - 112, width: 410, height: 224, rx: 12 }), svg("g", { transform: `translate(${backX - 145} ${backY - 76})` }, letter.node), stage);
  const called = [names.back, names.front].map((words) => text(0, 0, words, { class: "beside-word", "text-anchor": "start" }));

  let gone = 0;
  return {
    node: alone ? svg("g", { transform: "translate(-110 80) scale(1.22)" }, front, called) : svg("g", near ? { transform: "translate(-360 -636) scale(1.9)" } : {}, near ? [] : front,
      block(-150, "N"), block(150, "S"), commutator ? [brushes, signs, text(END.x + 100, 684, names.brushes, { class: "note-word", "text-anchor": "start" })] : [], commutator ? joints : across, commutator ? split : svg("circle", { class: "axle", cx: END.x, cy: END.y, r: 9 }), ends.map(({ dot, push }) => [push.node, dot]), mark,
      (near ? [] : names.same).map((words, n) => text(610, 520 + n * 34, words, { class: "note-word", "text-anchor": "start" }))),
    /** `angle` in rad, 0 while the loop lies flat, and `way` the current in the wire that was behind at first: 1 to the right. */
    set(angle, way, seconds) {
      const [y, z] = [-Math.sin(angle), -Math.cos(angle)];
      const wires = [[y, z], [-y, -z]].map(([up, near]) => {
        const at = (x, far) => [x, up * RADIUS * far, near * RADIUS * far];
        return { up, near, points: [at(LEADS, NEAR), at(-LONG, NEAR), at(-LONG, 1), at(LONG, 1), at(LONG, 0)] };
      });
      wires.forEach(({ points, up, near }, n) => {
        const { fade, edge, line, push, goes } = halves[n];
        const own = n ? -way : way; // which way its charge goes: 1 to the right
        edge.setAttribute("d", path(points));
        line.setAttribute("d", path(points));
        fade.set(own > 0 ? 1 : 0, 0.5); // the charge comes in from the left where it goes to the right
        const [x, height] = seen([0, up * RADIUS, near * RADIUS]);
        called[n].setAttribute("x", x + LONG + 18);
        called[n].setAttribute("y", height + 9);
        push.set(x + 30, height + own * 14, 0, own * 70);
        goes.set(x - 90 - own * 32, height - own * 26, own * 64, 0);
        const spot = [END.x + near * END.radius, END.y - up * END.radius];
        const { dot, push: small } = ends[n];
        dot.setAttribute("cx", spot[0]);
        dot.setAttribute("cy", spot[1]);
        dot.style.fill = tint(own > 0 ? 0.75 : 0.25);
        joints[n].setAttribute("d", `M${END.x + near * 24} ${END.y - up * 24}L${spot.join(" ")}`);
        joints[n].style.stroke = tint(own > 0 ? 1 : 0);
        if (!n) mark.setAttribute("transform", `translate(${spot.join(" ")})`);
        small.set(spot[0], spot[1] + own * 14, 0, own * 48);
      });
      across.setAttribute("d", `M${END.x + z * END.radius} ${END.y - y * END.radius}L${END.x - z * END.radius} ${END.y + y * END.radius}`);
      split.setAttribute("transform", `translate(${END.x} ${END.y}) rotate(${((-angle * 180) / Math.PI).toFixed(1)})`);
      ring.forEach((one, n) => (one.style.fill = tint((n ? way : -way) > 0 ? 1 : 0)));
      const behind = z <= 0 ? 0 : 1; // the wire that is farther away is drawn first
      stage.replaceChildren(halves[behind].node, axle, halves[1 - behind].node, svg("g", { class: "flow" }, beads), ...halves.flatMap(({ push, goes }) => [goes.node, push.node]));
      gone += way * 130 * seconds;
      this.lay([...wires[0].points, ...wires[1].points.slice(0, -1).reverse()]);
    },
    /** The beads at even distances along the whole wire. */
    lay(points) {
      const spots = points.map(seen);
      const legs = spots.slice(1).map(([x, y], n) => ({ from: spots[n], to: [x, y], long: Math.hypot(x - spots[n][0], y - spots[n][1]) }));
      const long = legs.reduce((all, one) => all + one.long, 0);
      beads.forEach((bead, n) => {
        let left = ((((n / BEADS) * long + gone) % long) + long) % long;
        const leg = legs.find((one) => left <= one.long || ((left -= one.long), false)) ?? legs.at(-1);
        const part = Math.min(1, left / (leg.long || 1));
        bead.setAttribute("transform", `translate(${[0, 1].map((axis) => (leg.from[axis] + (leg.to[axis] - leg.from[axis]) * part).toFixed(1)).join(" ")})`);
      });
    },
  };
}
