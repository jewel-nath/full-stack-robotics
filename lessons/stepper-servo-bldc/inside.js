// Inside the motors: the teeth of a stepper, the current of its coil beside the maker's graph, and what is in the box of a hobby servo.

import { put, say, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { potentiometer } from "../drawing/knob.js";
import { sheet } from "../drawing/sheet.js";
import { CURVE, DRIVER, HALVES, STEP, STEPPER, counted, current, lasts, show, torque, turnsTo } from "./motors.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const placed = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const at = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)];
const go = (points) => `M${points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}`;

// ---- the teeth of a stepper, a piece of the rim drawn straight ----

const [PITCH, TOOTH] = [160, 74]; // units from tooth to tooth, and how wide one is
const POLES = [100, 300, 500, 700]; // x of the four: each stands a quarter of a tooth further than the one before
const FEET = 238; // y of their feet

/** One pole with its wire and one tooth of its foot. */
function pole(x, name) {
  const turns = [96, 118, 140, 162].map((y) => line("pole-turn", `M${x - 46} ${y}h92`));
  const face = said(x, FEET - 12, "", "stator-face");
  return {
    node: svg("g", {}, rect("stator-iron", x - 27, 62, 54, 130), rect("stator-iron", x - TOOTH / 2, 184, TOOTH, FEET - 184), turns, face, said(x, 44, name, name.length > 1 ? "note-word" : "beside-word")),
    set(on) {
      turns.forEach((one, n) => (one.style.stroke = on ? tint(1 - n / 3) : "var(--loose)"));
      say(face, on ? "S" : "");
    },
  };
}

function teeth(names) {
  const poles = POLES.map((x, n) => pole(x, names.presses[n]));
  const [top, foot] = [FEET + 14, 372];
  const shape = `M0 ${foot}H${PITCH}V312H${PITCH / 2 + TOOTH / 2}V${top}H${PITCH / 2 - TOOTH / 2}V312H0Z`;
  const letters = Array.from({ length: 9 }, (_, n) => said((n - 1.5) * PITCH, 298, "N", "rotor-letter of-north small"));
  const rim = svg("g", {}, letters.map((_, n) => svg("path", { class: "rim-tooth", d: shape, transform: `translate(${(n - 2) * PITCH} 0)` })), svg("rect", { class: "rim-tooth", x: -2 * PITCH, y: 320, width: 9 * PITCH, height: foot - 320 }), letters);
  const mark = svg("circle", { class: "rim-mark", cy: 345, r: 10 });
  const hand = line("dial-hand-line", "M0 0V-88");
  const [steps, degrees] = [said(400, 530, "", "count-word", "start"), said(400, 600, "", "count-word", "start")];
  let seen = 0;
  return {
    node: [svg("clipPath", { id: "rim-window" }, rect("", 0, 0, 800, 700)), svg("g", { transform: "translate(0 26)" }, svg("g", { "clip-path": "url(#rim-window)" }, rim, mark), poles.map((one) => one.node)),
      placed([svg("circle", { class: "dial-face", r: 112 }), Array.from({ length: 50 }, (_, n) => line("dial-tick", go([at(104, n * 7.2), at(112, n * 7.2)]))), hand, svg("circle", { class: "axle", r: 10 })].flat(), 230, 545), steps, degrees],
    open: () => (seen = 0),
    update(_, { halves }, passed) {
      const far = halves - seen;
      seen += Math.sign(far) * Math.min(Math.abs(far), passed * Math.max(2.2, Math.abs(far) * 1.6));
      const amps = HALVES[((Math.round(seen) % 8) + 8) % 8];
      const way = [amps[0] > 0, amps[1] > 0, amps[0] < 0, amps[1] < 0];
      poles.forEach((one, n) => one.set(way[n]));
      const moved = (seen * PITCH) / 8; // units: the tooth under the first pole goes to the right
      rim.setAttribute("transform", `translate(${(moved % PITCH) + 20} 0)`);
      letters.forEach((one, n) => (one.style.opacity = Math.abs((n - 1.5) * PITCH + (moved % PITCH) - 380) > 365 ? 0 : 1)); // none is cut off at the edge
      mark.setAttribute("cx", ((moved + 100) % 800).toFixed(1));
      hand.setAttribute("transform", `rotate(${((seen * STEP) / 2) % 360})`);
      const count = Math.round(seen) / 2;
      say(steps, counted(names, count));
      say(degrees, `${show(count * STEP, 1)}°`);
    },
  };
}

// ---- the current of a coil, and the maker's graph ----

function faster(names) {
  const above = sheet({ left: 130, right: 740, top: 72, foot: 270, across: { name: "", to: 4, marks: [0, 1, 2, 3, 4], show: () => "" }, up: { at: 30, name: names.coilCurrent, from: -2, to: 2, marks: [-2, 0, 2], show: (one) => String(one).replace("-", "−") } });
  const below = sheet({ left: 130, right: 740, top: 408, foot: 596, across: { name: names.rpm, to: 800, marks: [0, 200, 400, 600, 800] }, up: { at: 30, name: names.makersGraph, to: 4, marks: [0, 2, 4] } });
  const [wish, flows] = [line("goal-line"), line("ink-line")];
  const [dot, reads, each] = [svg("circle", { class: "chart-dot", r: 11 }), said(0, 0, "", "sum-word"), said(435, 312, "", "note-word")];
  const graph = line("drawn", below.line(CURVE));
  const full = STEPPER.amps;
  wish.setAttribute("d", above.line([[0, -full], [0, full], [2, full], [2, -full], [4, -full], [4, full]]));
  return {
    node: [above.node, below.node, wish, flows, graph, dot, reads, each],
    update(_, { rpm, volts }) {
      flows.setAttribute("d", above.line(current(volts, rpm)));
      say(each, `${names.oneStep} ${show(lasts(rpm) * 1000, 1)} ms`);
      const known = volts === DRIVER;
      graph.classList.toggle("faint", !known);
      dot.style.opacity = known ? 1 : 0;
      dot.setAttribute("cx", below.x(rpm));
      dot.setAttribute("cy", below.y(torque(rpm)));
      put(reads, Math.min(590, below.x(rpm) + 20), below.y(torque(rpm)) - 26, known ? `${show(torque(rpm), 1)} kg·cm` : "", "start");
    },
  };
}

// ---- the inside of a hobby servo ----

function gear(radius, count) {
  const d = Array.from({ length: count }, (_, n) => [[-0.24, 0], [-0.13, 9], [0.13, 9], [0.24, 0]].map(([share, out]) => at(radius + out, ((n + share) * 360) / count))).flat();
  const node = svg("g", {}, svg("path", { class: "servo-gear", d: `${go(d)}Z` }), svg("circle", { class: "axle", r: 7 }), svg("circle", { class: "gear-mark", cy: -radius * 0.55, r: 4.5 }));
  return { node, turn: (angle) => node.setAttribute("transform", `rotate(${angle})`) };
}

function opened(names) {
  const lane = sheet({ left: 130, right: 740, top: 62, foot: 168, across: { name: names.milli, to: 3, marks: [0, 1, 2, 3] }, up: { at: 40, name: names.pulse, to: 5, marks: [0, 5] } });
  const pulse = line("pulse-line");
  const knob = potentiometer(60);
  const horn = svg("g", {}, line("servo-horn", "M-13 0L-9 -112A9 9 0 0 1 9 -112L13 0A13 13 0 0 1 -13 0Z"), svg("circle", { class: "servo-hub", r: 11 }));
  const gears = [gear(22, 9), gear(52, 21)];
  const [wants, has, off] = [304, 344, 384].map((y) => said(222, y + 12, "", "servo-number", "end"));
  const motor = svg("g", {}, svg("circle", { class: "steel", r: 46 }), line("motor-mark", "M0 0V-34"));
  const [hand, teal] = [arrow("own"), arrow("hold")];
  const [X, Y] = [630, 420];
  let [angle, shake, shaft] = [0, 0, 0]; // degrees of the arm, s, and degrees of the small motor
  return {
    node: [lane.node, pulse, rect("servo-shell", 24, 262, 752, 372, 22), rect("servo-board", 46, 286, 192, 128, 8), [names.wants, names.has, names.off].map((one, n) => said(58, 316 + 40 * n, one, "servo-word", "start")), wants, has, off,
      line("servo-link", "M238 350H276"), placed(motor, 322, 350), said(322, 444, names.motorWord, "servo-word light"), placed(gears[1].node, 476, 350), placed(gears[0].node, 407, 350), said(446, 444, names.gearbox, "servo-word light"),
      line("servo-link", `M${X} ${Y + 136}V600H142V414`), said(330, 586, names.back, "servo-word light"), placed(knob.node, X, Y), placed(horn, X, Y), hand.node, teal.node],
    open: () => ([angle, shake] = [0, 0]),
    update(_, { pulse: ms, push }, passed) {
      shake += passed;
      const goal = turnsTo(ms);
      const held = push ? -9 + 1.1 * Math.sin(shake * 38) : 0; // the hand wins a little, and the motor trembles against it
      const most = 130 * passed;
      const before = angle;
      angle += Math.max(-most, Math.min(most, goal + held - angle));
      pulse.setAttribute("d", `M${lane.x(0)} ${lane.y(0)}V${lane.y(5)}H${lane.x(ms)}V${lane.y(0)}H${lane.x(3)}`);
      say(wants, `${show(goal, 0)}°`);
      say(has, `${show(angle, 0)}°`);
      say(off, `${show(Math.round(goal) - Math.round(angle), 0)}°`);
      off.classList.toggle("lit-word", Math.abs(goal - angle) > 1.5);
      knob.show(150 + angle, 1);
      horn.setAttribute("transform", `rotate(${angle.toFixed(2)})`);
      shaft += (angle - before) * 12;
      motor.setAttribute("transform", `rotate(${shaft % 360})`);
      gears[0].turn(shaft);
      gears[1].turn((-shaft * 9) / 21);
      const [x, y] = at(118, angle);
      const [dx, dy] = at(1, angle + 90);
      hand.set(X + x + dx * 96, Y + y + dy * 96, push ? -dx * 78 : 0, push ? -dy * 78 : 0);
      teal.set(X + x - dx * 96, Y + y - dy * 96, push ? dx * 78 : 0, push ? dy * 78 : 0);
    },
  };
}

export const INSIDE = { "learn-2": teeth, "learn-5": faster, "learn-6": opened };
