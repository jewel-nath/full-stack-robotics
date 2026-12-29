// The table from above: a strip of foil that hangs between two glasses over a magnet and gets its current from one cell, and a wire that a hand
// moves across a magnet while a meter watches.

import { Fade, Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { facing } from "../drawing/magnet.js";
import { aside } from "./magnet.js";

const [LEFT, RIGHT, FOIL, LOW, CENTRE] = [130, 670, 230, 560, 400]; // the two glasses, the foil, the lower wire, and the middle
const [FROM, TO] = [LEFT + 52, RIGHT - 52]; // the part of the foil that is free to move
const GAP = [482, 610]; // on the lower wire: where the peg holds the last contact
const JUMP = 62; // units: how far the foil jumps

/** An AA cell from the side, 160 × 48, round (0, 0). Its + is on the left with 1 and on the right with −1. */
export function cell(way) {
  const at = (x) => way * x;
  const fade = new Fade([at(-80), 0], [at(80), 0]);
  fade.set(1, 0);
  return svg("g", { class: "cell" }, fade.node, svg("rect", { x: way > 0 ? -90 : 76, y: -10, width: 14, height: 20, rx: 3, fill: tint(1) }), svg("rect", { x: -80, y: -24, width: 160, height: 48, rx: 9, fill: fade.paint }),
    text(at(-60), 9, "+"), text(0, 9, "1.5 V"), text(at(60), 9, "−"));
}

/** A wooden peg from above that holds the end of a wire at (0, 0). */
export const peg = () => svg("g", { class: "peg" }, svg("rect", { class: "wood", x: -13, y: -14, width: 26, height: 96, rx: 6 }), svg("path", { class: "peg-line", d: "M0 -12V80M-13 34H13" }));

/**
 * The foil. `set({ way, pole, joined }, seconds)`: `way` is 1 while the cell's + is on the left, `pole` the end of the magnet that looks up, `joined`
 * whether the current flows. `steps` counts what of it is already built: 1 the strip, 2 the glasses, 3 the magnet, 4 the cell. `names` are the words for what goes and what pushes, or null where nothing explains it yet.
 */
export function foilTable(names) {
  const fade = new Fade([LEFT, 0], [RIGHT, 0]);
  const [strip, line] = [svg("path", { class: "foil" }), svg("path", { class: "foil-line", stroke: fade.paint })];
  const wires = { left: `M${LEFT} ${FOIL}V${LOW}H315`, right: `M${RIGHT} ${FOIL}V${LOW}H${GAP[1]}`, short: `M${GAP[0]} ${LOW}H478` };
  const lines = Object.fromEntries(Object.entries(wires).map(([name, d]) => [name, svg("path", { class: "wire", d })]));
  const [lever, holds, flow, letter] = [svg("path", { class: "wire" }), peg(), new Flow(), facing()];
  const cells = { 1: cell(1), "-1": cell(-1) };
  const [pushes, goes] = [[-74, 74].map((x) => ({ x, one: arrow("hold") })), [-150, 150].map((x) => ({ x, one: arrow("own") }))];
  const glass = (x) => [svg("circle", { class: "glass-rim", cx: x, cy: FOIL, r: 62 }), svg("circle", { class: "glass-rim", cx: x, cy: FOIL, r: 50 })];
  const tape = (x) => svg("rect", { class: "tape-piece", x: x - 15, y: FOIL - 34, width: 30, height: 68, rx: 3 });
  const legend = names && [["own", names.goes, 640], ["hold", names.pushes, 676]].map(([kind, words, y]) => {
    const one = arrow(kind);
    one.set(180, y - 8, 46, 0);
    return [one.node, text(240, y, words, { class: "beside-word", "text-anchor": "start" })];
  });
  const glasses = svg("g", {}, glass(LEFT), glass(RIGHT));
  const magnet = svg("g", {}, svg("circle", { class: "magnet-top", cx: CENTRE, cy: FOIL, r: 122 }), svg("g", { transform: `translate(${CENTRE} ${FOIL + 92})` }, letter.node));
  const tapes = svg("g", {}, tape(LEFT), tape(RIGHT));
  const source = svg("g", {}, lines.short, lever, holds, Object.values(cells).map((one) => svg("g", { transform: `translate(${CENTRE - 3} ${LOW})` }, one)));
  let [bow, fast, open] = [0, 0, 1];
  flow.along(`M${LEFT} ${FOIL}H${RIGHT}V${LOW}H${LEFT}Z`);
  flow.hole = [540 + 330 + RIGHT - 480, 540 + 330 + RIGHT - 314]; // behind the cell
  const bent = (x) => (x > FROM && x < TO ? 4 * bow * ((x - FROM) / (TO - FROM)) * ((TO - x) / (TO - FROM)) : 0);
  flow.bend = (x, y) => [x, y === FOIL ? y + bent(x) : y];
  return {
    node: svg("g", {}, fade.node, glasses, magnet, lines.left, lines.right, strip, line, source, flow.node, tapes,
      goes.map(({ one }) => one.node), pushes.map(({ one }) => one.node), legend ?? []),
    set({ way, pole, joined, steps = 4 }, seconds) {
      const side = aside([way, 0], pole)[1];
      for (let left = Math.min(seconds, 0.25); left > 0; left -= 0.01) {
        fast += (95 * ((joined ? side * JUMP : 0) - bow) - 8 * fast) * 0.01;
        bow += fast * 0.01;
      }
      open = follow(open, joined ? 0 : 1, seconds * 14);
      const d = `M${LEFT} ${FOIL}H${FROM}Q${CENTRE} ${(FOIL + 2 * bow).toFixed(1)} ${TO} ${FOIL}H${RIGHT}`;
      strip.setAttribute("d", d);
      line.setAttribute("d", d);
      const [plus, minus] = way > 0 ? [1, 0] : [0, 1]; // of the left and of the right end of the cell
      fade.set(plus, joined ? minus : plus);
      lines.left.style.stroke = tint(plus);
      lines.right.style.stroke = lever.style.stroke = tint(joined ? minus : plus);
      lines.short.style.stroke = tint(minus);
      lever.setAttribute("d", `M${GAP[1]} ${LOW}L${GAP[0] + 18} ${(LOW + open * 46).toFixed(1)}`);
      holds.setAttribute("transform", `translate(${GAP[0] + 40} ${(LOW + open * 38).toFixed(1)})`);
      for (const [node, from] of [[glasses, 2], [tapes, 2], [magnet, 3], [source, 4]]) node.style.display = steps >= from ? "" : "none";
      line.style.opacity = steps < 4 ? 0 : 1;
      if (steps < 4) lines.left.style.stroke = lines.right.style.stroke = "var(--loose)";
      cells[1].style.display = way > 0 ? "" : "none";
      cells[-1].style.display = way > 0 ? "none" : "";
      letter.set(pole);
      flow.node.style.opacity = joined ? 1 : 0;
      if (joined) flow.move(way * 230 * seconds);
      const seen = joined && names;
      for (const { x, one } of pushes) one.set(CENTRE + x, FOIL + bent(CENTRE + x) + side * 24, 0, seen ? side * 62 : 0);
      for (const { x, one } of goes) one.set(CENTRE + x - way * 32, FOIL + bent(CENTRE + x) - side * 38, seen ? way * 64 : 0, 0);
    },
  };
}

/** Whether the contact is closed at this moment, for a picture that goes on by itself: closed for `on` s, then open for `off` s. */
export const taps = (time, on = 1.3, off = 0.9) => time % (on + off) < on;

const [RAILS, METER] = [[170, 630], 520]; // x of the two upright wires, and y of the one below

/** A wire that lies across two others over a magnet, and a meter that joins those. `set({ y, way, volts, unit, many }, seconds)`: `way` is 1 while it moves down, −1 up and 0 at rest. */
export function rails(names) {
  const fade = new Fade([RAILS[0], 0], [RAILS[1], 0]);
  const uprights = RAILS.map((x) => svg("path", { class: "wire", d: `M${x} 70V${METER}H${x < CENTRE ? CENTRE - 100 : CENTRE + 100}` }));
  const [edge, colour, letter, screen] = [svg("path", { class: "sliding-edge" }), svg("path", { class: "sliding-colour", stroke: fade.paint }), facing(), text(CENTRE, METER + 14, "", { class: "digits" })];
  const signs = RAILS.map((x, n) => ({ x: x + (n ? 38 : -38), sign: text(0, 11, "", { class: "end-sign" }) }));
  const ends = svg("g", {}, signs.map(({ x, sign }) => svg("g", { transform: `translate(${x} 0)` }, svg("circle", { class: "end-face", r: 20 }), sign)));
  const beads = Array.from({ length: 13 }, (_, n) => svg("circle", { r: 5, cx: RAILS[0] + 20 + n * 35, cy: 0 }));
  const [moving, pushes] = [[-150, 150].map((x) => ({ x, one: arrow("own") })), [-72, 72].map((x) => ({ x, one: arrow("hold") }))];
  const legend = [["own", names.goes, 612], ["hold", names.pushes, 652]].map(([kind, words, y]) => {
    const one = arrow(kind);
    one.set(500, y - 8, 46, 0);
    return [one.node, text(560, y, words, { class: "beside-word", "text-anchor": "start" })];
  });
  const row = svg("g", { class: "flow" }, beads);
  letter.set("N");
  let given = 0;
  return {
    node: [fade.node, svg("rect", { class: "magnet-top", x: 230, y: 90, width: 340, height: 330, rx: 12 }), svg("g", { transform: `translate(${CENTRE} 388)` }, letter.node), uprights, edge, colour, row, ends,
      moving.map(({ one }) => one.node), pushes.map(({ one }) => one.node), svg("rect", { class: "meter-body", x: CENTRE - 104, y: METER - 52, width: 208, height: 104, rx: 16 }), svg("rect", { class: "meter-screen", x: CENTRE - 88, y: METER - 36, width: 176, height: 72, rx: 7 }), screen, legend],
    set({ y, way, volts, unit, many = false }, seconds) {
      const along = way ? aside([0, way], "N")[0] : 0; // which way its charge is pushed along the wire: that end becomes +
      given = follow(given, along * 14, seconds * 8);
      const across = (many ? [-15, -9, -3, 3, 9, 15] : [0]).map((off) => `M${RAILS[0]} ${(y + off).toFixed(1)}H${RAILS[1]}`).join("");
      edge.setAttribute("d", across);
      colour.setAttribute("d", across);
      for (const one of [edge, colour]) one.classList.toggle("bundle", many);
      const [left, right] = along < 0 ? [0.5, 0] : along > 0 ? [0, 0.5] : [0, 0];
      fade.set(left, right);
      uprights[0].style.stroke = tint(left);
      uprights[1].style.stroke = tint(right);
      row.setAttribute("transform", `translate(${given.toFixed(1)} ${y.toFixed(1)})`);
      ends.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
      ends.style.opacity = along ? 1 : 0;
      signs.forEach(({ sign }, n) => (sign.textContent = (n === 0) === along < 0 ? "+" : "−"));
      for (const { x, one } of moving) one.set(CENTRE + x, y + way * 24, 0, way * 56);
      for (const { x, one } of pushes) one.set(CENTRE + x - along * 30, y - (way || 1) * 34, along * 60, 0);
      say(screen, `${volts} ${unit}`);
    },
  };
}
