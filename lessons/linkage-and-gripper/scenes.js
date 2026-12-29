// Strips and pins that move as their lengths let them: every place in these pictures comes from linkage.js.

import { pin, strip } from "../drawing/bars.js";
import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { area, arrow, distance, turning } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { BARS, FINGER, KNEE, LONG_CRANK, OTHER, SCISSORS, TREADLE, TRY, away, beside, chain, cuts, dead, degrees, far, grips, knee, lifts, longer, meet, show, stop, swings, tilts, treadle, ways } from "./linkage.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const move = (node, x, y, turn = 0) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(2)})`);
const shown = (node, on) => (node.style.opacity = on ? 1 : 0);
const radians = (angle) => (angle * Math.PI) / 180;
const on = ([x, y], scale) => ([p, q]) => [x + p * scale, y - q * scale]; // a place in cm or mm, upwards, as a place in the picture
const between = ([x, y], [p, q], share = 0.5) => [x + (p - x) * share, y + (q - y) * share];
const nodes = (all) => all.map((one) => one.node);
const FOREVER = 1000; // s: a scene that never begins again, but knows its time

/** The name of a bar beside its middle, `off` units to the left of the way from one end to the other. */
function beneath(node, words, from, to, off) {
  const [x, y] = between(from, to);
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  put(node, x + ((to[1] - from[1]) / long) * off, y - ((to[0] - from[0]) / long) * off + 10, words);
}

/** The count as it grows: 3 for each strip, 2 less for each pin. `step` says how many of them are counted already. */
const counted = (parts, pins, step) => `${Array(Math.min(parts, step)).fill(3).join(" + ")}${" − 2".repeat(Math.max(0, Math.min(pins, step - parts)))}`;
const total = (parts, pins, step) => ways(Math.min(parts, step), Math.max(0, Math.min(pins, step - parts)));
const BEAT = 0.4; // s for each thing that is counted

/** The count below a picture: its sum and what it comes to. */
function tally() {
  const [sum, result] = [said("", "middle", "sum-word on-stage"), said("", "middle", "total-word")];
  return {
    node: svg("g", {}, sum, result),
    set(parts, pins, time) {
      const step = Math.min(parts + pins, Math.floor(time / BEAT) + 1);
      put(sum, 400, 588, counted(parts, pins, step));
      put(result, 400, 668, String(total(parts, pins, step)));
      return step;
    },
  };
}

/** The gripper: a servo at the top of its left arm, a finger that hangs from both arms, and a fixed finger beside it. `set` says how its arms lean, in degrees. */
function gripper({ second = FINGER.arm, fixed = true, single = false } = {}) {
  const [LEFT, TOP, MM] = [340, 150, 5.2];
  const place = on([LEFT, TOP], MM);
  const [arms, bar, pins] = [[strip(), strip()], strip(), Array.from({ length: 4 }, () => pin())];
  const block = svg("g", {}, line("grip-tip", "M-24 -14H16V252H-24Z")); // its pad is the left edge
  const servo = svg("g", {}, rect("arm-motor", LEFT - 58, TOP - 76, 116, 104, 10));
  const frame = [rect("robot-frame", LEFT - 96, TOP - 100, 300, 44, 10), fixed ? line("robot-frame", `M${LEFT - 96} ${TOP - 90}H${LEFT - 62}V${TOP + 200}H${LEFT - 24}V${TOP + 474}H${LEFT - 96}Z`) : [], rect("robot-frame", LEFT + 24 * MM - 20, TOP - 70, 40, 84, 8)].flat();
  const nodesOf = [frame, block, single ? [] : bar.node, single ? arms[0].node : nodes(arms), servo, nodes(single ? pins.slice(0, 1) : pins)].flat();
  return {
    face: LEFT - 24, top: TOP, left: LEFT, MM, node: svg("g", {}, nodesOf),
    set(lean) {
      const now = tilts(lean, second);
      const [o, d, a, b] = [place([0, 0]), place([FINGER.apart, 0]), place(now.a), place(now.b)];
      arms[0].set(o, a);
      arms[1].set(d, b);
      bar.set(a, b);
      pins.forEach((one, n) => one.set([o, a, d, b][n]));
      const tilt = single ? lean : now.tilt;
      move(block, ...a, -tilt);
      return { a, tilt };
    },
  };
}

/** What only turns above, what stays upright below, and a paper over what lies between. */
function covered(names) {
  const own = gripper({ fixed: false });
  const paper = svg("g", {}, rect("cover-paper", 250, 126, 420, 262, 8), text(460, 290, "?", { class: "cover-mark" }));
  const turn = turning("hold", 96);
  let [clock, open] = [0, 0];
  return {
    node: [own.node, paper, svg("g", { transform: `translate(${own.left} ${own.top - 24})` }, turn.node), text(own.left - 120, own.top - 20, names.servo, { class: "beside-word", "text-anchor": "end" }), text(own.left - 60, 560, names.finger, { class: "beside-word", "text-anchor": "end" })],
    update(_, { tried }, passed) {
      clock += passed;
      open = follow(open, tried ? 1 : 0, passed * 4);
      own.set(26 - 26 * Math.cos(clock * 2));
      const way = Math.sin(clock * 2);
      turn.set(...(Math.abs(way) < 0.15 ? [0, 0] : way > 0 ? [120, 175] : [175, 120]));
      paper.setAttribute("transform", `translate(${(open * 100).toFixed(1)} 0)`);
      paper.style.opacity = 1 - open;
    },
  };
}

/** One half of a pair of scissors, with its pin at (0, 0) and `cm` units for a centimetre. Its blade lies to the right. */
const half = (cm) => svg("g", {}, line("scissor-half", `M${-6.2 * cm} -20Q-20 -20 ${8.8 * cm} -3V4Q30 24 -14 22L${-6.4 * cm} 26Z`), svg("circle", { class: "scissor-ring", cx: -7.6 * cm, cy: 2, r: 1.33 * cm }));

/** A card, a door, scissors and a lamp on a table: counted first, then moved in each way that is left. */
function things(names) {
  const [X, Y] = [400, 270];
  const count = tally();
  const says = said();
  const card = svg("g", {}, rect("card-piece", -110, -66, 220, 132, 8));
  const across = [arrow("sum"), arrow("sum"), arrow("sum"), arrow("sum")];
  const round = turning("sum", 120);
  const door = { arm: strip(), pin: pin() };
  const scissors = { still: half(30), moving: half(30), pin: pin(), hold: svg("g", {}, pushing()) };
  const lamp = { arms: [strip(), strip()], pins: [pin(), pin()], head: line("lamp-shade", "M-14 -26H40L74 -52V52L40 26H-14Z") };
  const wood = rect("wood", 0, 0, 90, 90, 8);
  const all = {
    card: { parts: 1, pins: 0, node: svg("g", {}, card, nodes(across), svg("g", { transform: `translate(${X} ${Y})` }, round.node)) },
    door: { parts: 1, pins: 1, node: svg("g", {}, svg("g", { transform: `translate(${X - 195} ${Y - 15})` }, wood), door.arm.node, door.pin.node) },
    scissors: { parts: 1, pins: 1, node: svg("g", {}, scissors.still, scissors.moving, scissors.hold, scissors.pin.node) },
    lamp: { parts: 2, pins: 2, node: svg("g", {}, rect("wood", X - 245, Y + 75, 90, 90, 8), lamp.head, nodes(lamp.arms), nodes(lamp.pins)) },
  };
  scissors.still.setAttribute("transform", `translate(${X} ${Y}) rotate(-8)`);
  scissors.hold.setAttribute("transform", `translate(${X - 222} ${Y + 82})`);
  return {
    long: FOREVER,
    node: [Object.values(all).map((one) => one.node), says, count.node],
    update(time, { thing }) {
      const { parts, pins } = all[thing];
      for (const [name, { node }] of Object.entries(all)) node.style.display = name === thing ? "" : "none";
      const step = count.set(parts, pins, time);
      const pinned = step - parts; // so many pins are in
      const gone = Math.max(0, time - (parts + pins) * BEAT);
      const sway = Math.sin(gone * 2.4);
      put(says, 400, 510, thing === "scissors" ? names.held : "");
      if (thing === "card") {
        const part = time % 4.2; // each way for 1.4 s, one after the other
        const way = Math.floor(part / 1.4);
        const swing = Math.sin(((part % 1.4) / 1.4) * 2 * Math.PI);
        move(card, X + (way === 0 ? swing * 90 : 0), Y + (way === 1 ? swing * 70 : 0), way === 2 ? swing * 40 : 0);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y], n) => across[n].set(X + x * 170, Y + y * 118, ...(Math.floor(n / 2) === way ? [x * 74, y * 74] : [0, 0])));
        round.set(...(way === 2 ? [50, 130] : [0, 0]));
      } else if (thing === "door") {
        const loose = pinned > 0 ? 0 : 1;
        const from = [X - 150 + loose * 60, Y + 30 - loose * 90];
        const angle = loose ? 0.2 : 0.5 + sway * 0.45;
        door.arm.set(from, [from[0] + 330 * Math.cos(angle), from[1] - 330 * Math.sin(angle)]);
        door.pin.set([X - 150, Y + 30]);
        shown(door.pin.node, pinned > 0);
      } else if (thing === "scissors") {
        const loose = pinned > 0 ? 0 : 1;
        move(scissors.moving, X + loose * 20, Y - loose * 70, loose ? 20 : 24 + sway * 12);
        scissors.pin.set([X, Y]);
        shown(scissors.pin.node, pinned > 0);
      } else {
        const [first, second] = [[X - 200, Y + 120], [0.95 + Math.sin(gone * 1.7) * 0.3, -0.35 + Math.sin(gone * 2.9) * 0.4]];
        const [low, high] = [pinned > 0 ? 0 : 1, pinned > 1 ? 0 : 1];
        const start = [first[0] + low * 40, first[1] - low * 40];
        const knee2 = [start[0] + 240 * Math.cos(second[0]), start[1] - 240 * Math.sin(second[0])];
        const next = [knee2[0] + high * 40, knee2[1] - high * 30];
        const end = [next[0] + 230 * Math.cos(second[1]), next[1] - 230 * Math.sin(second[1])];
        lamp.arms[0].set(start, knee2);
        lamp.arms[1].set(next, end);
        shown(lamp.arms[1].node, step > 1);
        shown(lamp.head, step > 1);
        move(lamp.head, ...end, -degrees(second[1]));
        lamp.pins[0].set(first);
        lamp.pins[1].set(knee2);
        lamp.pins.forEach((one, n) => shown(one.node, pinned > n));
      }
    },
  };
}

/** Two, three or four strips that are joined pin by pin. Then they move as they can, or do not. */
function assembled(names) {
  const place = on([220, 440], 34);
  const count = tally();
  const [strips, pins] = [Array.from({ length: 4 }, () => strip()), Array.from({ length: 5 }, () => pin())];
  const [floor, says, hand] = [strip("wood", 58), said(), svg("g", {}, pushing())];
  const LOOSE = [[-60, -30], [0, -70], [70, -30], [90, 20]]; // how far from its place each strip lies before its pins are in
  const [from, to] = [[0, 0], [10, 0]];
  /** The corners from the left pin in the floor to the right one. */
  const corners = {
    three: () => [from, meet(from, 8.5, to, 8.5), to],
    four: (time) => {
      const { a, b } = chain({ ...BARS, crank: 4 }, 1.9 - time * 2.1);
      return [from, a, b, to];
    },
    five: (time) => {
      const [a, c] = [away(from, 2 + 0.5 * Math.sin(time * 1.9), 5), away(to, 1.1 + 0.5 * Math.sin(time * 1.2), 5)];
      return [from, a, meet(a, 8.5, c, 8.5), c, to];
    },
  };
  return {
    long: FOREVER,
    node: [floor.node, nodes(strips), nodes(pins), hand, says, count.node],
    update(time, { which }) {
      const parts = { three: 2, four: 3, five: 4 }[which];
      const step = count.set(parts, parts + 1, time);
      const pinned = step - parts;
      const at = corners[which](Math.max(0, time - (2 * parts + 1) * BEAT)).map(place);
      floor.set(place(from), place(to));
      strips.forEach((one, n) => {
        shown(one.node, n < parts && step > n);
        if (n >= parts) return;
        const loose = pinned > n + 1 ? 0 : pinned > n ? 0.4 : 1;
        const [x, y] = LOOSE[n].map((off) => off * loose);
        one.set([at[n][0] + x, at[n][1] + y], [at[n + 1][0] + x, at[n + 1][1] + y]);
      });
      pins.forEach((one, n) => {
        shown(one.node, n <= parts && pinned > n);
        if (n <= parts) one.set(at[n]);
      });
      const done = step === 2 * parts + 1;
      const push = done && which === "three";
      shown(hand, push);
      move(hand, at[1][0] - 26 - Math.max(0, Math.sin(time * 3)) * 10, at[1][1], 90);
      put(says, 400, 62, !done ? "" : which === "three" ? names.stiff : names.motors.replace("{n}", parts - 2));
    },
  };
}

/** An arm on a table with one, two or three joints. A box lies on the table, and with three joints the hand comes to it from any side. */
function joints() {
  const [LONG, HAND, GOAL] = [[8, 7], 3.6, [9.5, 5.5]];
  const [origin, U] = [[210, 540], 30];
  const place = on(origin, U);
  const [arms, pins] = [[strip("robot", 40), strip("robot", 34)], [pin(13), pin(12), pin(11)]];
  const hand = line("arm-hand", "M-6 -10H52V-28H108V-16H66V16H108V28H52V10H-6Z");
  const box = rect("crate-body", -17, -17, 34, 34, 4);
  const [reach, trail] = [line("goal-line"), svg("circle", { class: "goal-line", cx: origin[0], cy: origin[1] })];
  /** The angles of both arms that bring the wrist to a place. */
  const bend = (wrist) => {
    const elbow = meet([0, 0], LONG[0], wrist, LONG[1], 1);
    return [Math.atan2(elbow[1], elbow[0]), Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0])];
  };
  let [clock, now] = [0, null];
  return {
    node: [rect("wood", origin[0] - 60, origin[1] - 60, 120, 120, 10), trail, reach, box, hand, arms[1].node, arms[0].node, nodes(pins)],
    update(_, { joints: count }, passed) {
      clock += passed;
      let goal;
      if (count === 1) goal = Array(3).fill(0.85 + 0.7 * Math.sin(clock * 1.6));
      else if (count === 2) { // the hand is a part of the second strip, and its tip goes round a circle past the box
        const tip = [GOAL[0] - 1.6 + 1.6 * Math.cos(clock * 1.8), GOAL[1] + 1.6 * Math.sin(clock * 1.8)];
        const elbow = meet([0, 0], LONG[0], tip, LONG[1] + HAND, 1);
        const lean = Math.atan2(tip[1] - elbow[1], tip[0] - elbow[0]);
        goal = [Math.atan2(elbow[1], elbow[0]), lean, lean];
      } else {
        const lean = 0.3 + 0.95 * Math.sin(clock * 1.6);
        goal = [...bend(away(GOAL, lean + Math.PI, HAND)), lean];
      }
      now = now ? now.map((one, n) => follow(one, goal[n], passed * 9)) : goal;
      const elbow = away([0, 0], now[0], LONG[0]);
      const wrist = away(elbow, now[1], LONG[1]);
      arms[0].set(origin, place(elbow));
      arms[1].set(place(elbow), place(wrist));
      move(hand, ...place(wrist), -degrees(now[2]));
      [origin, place(elbow), place(wrist)].forEach((one, n) => {
        pins[n].set(one);
        shown(pins[n].node, n < count);
      });
      move(box, ...place(GOAL), 0);
      trail.setAttribute("r", (LONG[0] + LONG[1] + HAND) * U);
      shown(trail, count === 1);
      reach.setAttribute("d", count === 2 ? `M${place([GOAL[0], GOAL[1]]).join(" ")}a${1.6 * U} ${1.6 * U} 0 1 0 ${-3.2 * U} 0a${1.6 * U} ${1.6 * U} 0 1 0 ${3.2 * U} 0` : "");
    },
  };
}

/** Four bars with their names and lengths. `of(state)` gives the bars, and says whether they turn, whether they are named, and whether the rocker's way is drawn. */
function four(names, of) {
  const U = 33;
  const [bars, pins] = [[strip(), strip(), strip()], Array.from({ length: 4 }, () => pin())];
  const floor = strip("wood", 58);
  const words = Array.from({ length: 4 }, () => said());
  const [arc, wide, ends] = [line("goal-line"), said("", "middle", "sum-word on-stage"), said()];
  const gap = line("gap-mark");
  let [seen, clock, last] = [null, 0, null];
  return {
    node: [floor.node, arc, bars[1].node, bars[0].node, bars[2].node, nodes(pins), gap, words, wide, ends],
    update(_, state, passed) {
      const { lengths, goes, swing } = of(state);
      if (goes !== last) [last, clock] = [goes, 0];
      clock += passed;
      seen = seen === null ? lengths.crank : follow(seen, lengths.crank, passed * 8);
      const now = { ...lengths, crank: seen };
      const [first, held] = [1.75, lengths.crank === LONG_CRANK ? stop(lengths) : 0];
      let [angle, halt] = [first, false];
      if (goes && held) { // to the place where it stops, a rest there, back round to the other one, and again
        const wideWay = 2 * Math.PI - 2 * held;
        const [begin, there] = [(first - held) / 1.6, wideWay / 2.6];
        const time = clock < begin ? 0 : (clock - begin) % (2 * (there + 1.4));
        halt = clock >= begin && (time < 1.4 || (time > there + 1.4 && time < there + 2.8));
        angle = clock < begin ? first - clock * 1.6 : time < 1.4 ? held : time < there + 1.4 ? held + (time - 1.4) * 2.6 : time < there + 2.8 ? held + wideWay : held + wideWay - (time - there - 2.8) * 2.6;
        angle = Math.max(held + 1e-6, Math.min(held + wideWay - 1e-6, angle));
      } else if (goes) angle = first - clock * 2.2;
      const { from, to, a, b } = chain(now, angle) ?? chain(now, held + 1e-6);
      const place = on([400 - (lengths.floor * U) / 2 - 10, 400], U);
      const [o, d, p, q] = [from, to, a, b].map(place);
      floor.set(o, d);
      bars[0].set(o, p);
      bars[1].set(p, q);
      bars[2].set(q, d);
      pins.forEach((one, n) => one.set([o, d, p, q][n]));
      const cm = (length) => names.cm.replace("{n}", length);
      put(words[0], 140, 670, `${names.crank}: ${cm(lengths.crank)}`);
      put(words[1], 660, 670, `${names.rocker}: ${cm(lengths.rocker)}`);
      put(words[2], 400, 670, `${names.floor}: ${cm(lengths.floor)}`);
      beneath(words[3], cm(lengths.between), p, q, 40);
      gap.setAttribute("d", halt ? `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${d[0].toFixed(1)} ${d[1].toFixed(1)}` : "");
      put(ends, 400, 64, halt ? names.stops : "");
      if (!swing) return;
      const [low, high] = swings(lengths);
      const r = lengths.rocker * U + 34;
      const [s, e] = [low, high].map((one) => [d[0] + r * Math.cos(one), d[1] - r * Math.sin(one)]);
      arc.setAttribute("d", `M${s.join(" ")}A${r} ${r} 0 0 0 ${e.join(" ")}`);
      const middle = (low + high) / 2;
      put(wide, d[0] + (r + 44) * Math.cos(middle), d[1] - (r + 44) * Math.sin(middle), names.swing.replace("{n}", show(degrees(high - low), 0)));
    },
  };
}

/** A finger on one arm, on two equal ones, or on two of which one is too short. A dashed line hangs straight down beside it. */
function parallel(names) {
  const all = { one: gripper({ fixed: false, single: true }), equal: gripper({ fixed: false }), unequal: gripper({ fixed: false, second: FINGER.short }) };
  const [plumb, says] = [line("goal-line"), said("", "middle", "sum-word on-stage")];
  let [clock, last] = [0, null];
  return {
    node: [Object.values(all).map((one) => one.node), plumb, says],
    update(_, { arms }, passed) {
      if (arms !== last) [last, clock] = [arms, 0];
      clock += passed;
      for (const [name, { node }] of Object.entries(all)) node.style.display = name === arms ? "" : "none";
      const lean = 25 - 25 * Math.cos(clock * 1.9);
      const { a, tilt } = all[arms].set(lean);
      plumb.setAttribute("d", `M${(a[0] - 38).toFixed(1)} ${(a[1] - 20).toFixed(1)}v300`);
      put(says, 220, 560, arms === "equal" ? names.upright : names.tilt.replace("{n}", show(Math.abs(tilt), 0)));
    },
  };
}

/** Scissors that cut something at three places, and below them the work of the hand and the work of the cut, as areas. */
function scissors(names) {
  const [X, Y, U] = [390, 225, 32];
  const OPEN = SCISSORS.way / SCISSORS.handle; // radians that the moving half turns
  const [still, moving, center] = [half(U), half(U), pin(13)];
  center.set([X, Y]);
  move(still, X, Y, 0);
  const twig = svg("circle", { class: "twig", r: 11 });
  const hand = svg("g", {}, pushing());
  const [push, cut] = [force("own"), force("load")];
  const [into, out] = [area("own-work"), area("load")];
  const [labels, newtons, far2] = [[said(), said()], [said("", "end"), said("", "end")], [distance(), distance()]];
  const [CM, N, FOOT] = [42, 3.4, 640];
  let [clock, at] = [0, SCISSORS.handle];
  return {
    node: [still, moving, twig, center.node, hand, push.node, cut.node, into.node, out.node, nodes(far2), labels, newtons],
    update(_, state, passed) {
      clock = (clock + passed) % 3.2;
      at = follow(at, state.at, passed * 8);
      const share = Math.min(1, clock / 1.8);
      const open = 0.12 + OPEN * (1 - share);
      move(moving, X, Y, -degrees(open)); // its blade comes down from above, its handle goes up from below
      const grip = [X - SCISSORS.handle * U * Math.cos(open), Y + SCISSORS.handle * U * Math.sin(open) + 50];
      move(hand, ...grip);
      push.set(grip[0] - 74, grip[1] + 92, 0, -(20 + SCISSORS.push * 2.6), `${SCISSORS.push} N`, [grip[0] - 74, grip[1] + 128]);
      const place = [X + at * U * Math.cos(open), Y - at * U * Math.sin(open)];
      const own = cuts(state.at);
      move(twig, X + at * U, Y - 16);
      cut.set(place[0], place[1] - 34 - own.newtons * 2.6, 0, 20 + own.newtons * 2.6, `${show(own.newtons)} N`, [place[0] + 48, place[1] - 44 - own.newtons * 1.3, "start"]);
      [[into, SCISSORS.push, SCISSORS.way, 130], [out, own.newtons, own.way, 520]].forEach(([shape, force2, way, x], n) => {
        const [wide, high] = [way * CM * share, force2 * N];
        shape.set(x, FOOT - high, wide, high, "", 168, [CM, SCISSORS.push * N]);
        put(newtons[n], x - 14, FOOT - high / 2 + 10, `${show(force2)} N`, "end");
        far2[n].set(x, x + way * CM, FOOT + 46, `${show(way)} cm`);
        put(labels[n], x + 80, FOOT - Math.max(high, 0) - 18, n ? names.cut : names.hand);
      });
    },
  };
}

/** Two equal bars from a wall to a thing. The hand presses the knee down, and past the straight line it rests on a stop. */
function kneed(names) {
  const [LEFT, Y, LONG] = [120, 330, 250];
  const [bars, pins] = [[strip(), strip()], [pin(), pin(), pin()]];
  const thing = svg("g", {}, rect("crate-body", 0, -60, 90, 120, 6), rect("wood", 90, -90, 30, 180), text(45, -76, names.thing, { class: "beside-word" }));
  const hand = svg("g", {}, pushing());
  const [push, press, back] = [force("own"), force("hold"), force("load")];
  const rest = svg("g", {}, rect("steel", 0, 0, 70, 22, 5), text(35, 62, names.stop, { class: "beside-word" }));
  const says = said("", "middle", "sum-word on-stage");
  let lean = 45;
  return {
    node: [rect("wood", LEFT - 60, Y - 110, 44, 220), line("goal-line", `M${LEFT} ${Y}H740`), thing, rest, nodes(bars), nodes(pins), hand, push.node, press.node, back.node, says],
    update(_, { lean: goal, locked }, passed) {
      lean = follow(lean, locked ? -5 : goal, passed * 5);
      const [x, y] = [LEFT + LONG * Math.cos(radians(lean)), Y - LONG * Math.sin(radians(lean))];
      const end = LEFT + 2 * LONG * Math.cos(radians(lean));
      bars[0].set([LEFT, Y], [x, y]);
      bars[1].set([x, y], [end, Y]);
      [[LEFT, Y], [x, y], [end, Y]].forEach((one, n) => pins[n].set(one));
      move(thing, end + 18, Y);
      move(rest, LEFT + LONG - 35, Y + LONG * Math.sin(radians(5)) + 18);
      shown(rest, locked);
      const { newtons } = knee(goal);
      shown(hand, !locked);
      move(hand, x, y - 20, 180);
      push.set(...(locked ? [0, 0, 0, 0] : [x - 70, y - 92, 0, 56, `${KNEE} N`, [x - 96, y - 60, "end"]]));
      const long = 24 + newtons * 2.4;
      if (locked) {
        press.none();
        back.set(end + 60, Y + 120, -110, 0, names.back, [end + 10, Y + 176]);
      } else {
        back.none();
        press.set(end - long + 40, Y + 120, long, 0, `${show(newtons, 0)} N`, [end + 10, Y + 176]);
      }
      put(says, 400, 640, locked && lean < -4 ? names.locked : "");
    },
  };
}

/** A sewing machine driven by foot. `of(state)` says whether it stands at its dead point or runs, and whether it is told how far beside the axis its rod pulls. */
function machine(names, of) {
  const [AXIS, U] = [[540, 245], 13.5];
  const place = on(AXIS, U);
  const [crank, rod, plate] = [strip("robot", 40), strip("robot", 26), strip("robot", 34)];
  const pins = Array.from({ length: 4 }, () => pin());
  const spokes = line("treadle-spokes", [0, 60, 120].map((turn) => `M${132 * Math.cos(radians(turn))} ${132 * Math.sin(radians(turn))}L${-132 * Math.cos(radians(turn))} ${-132 * Math.sin(radians(turn))}`).join(""));
  const wheel = svg("g", {}, svg("circle", { class: "treadle-wheel", r: 140 }), spokes);
  const foot = arrow("own");
  const [way, says, stuck, who] = [line("goal-line"), said(), said("", "middle", "sum-word on-stage"), said()];
  const start = dead();
  let turned = 0;
  return {
    node: [rect("wood", -900, 610, 2600, 24), wheel, plate.node, rod.node, crank.node, nodes(pins), way, foot.node, who, says, stuck],
    update(_, state, passed) {
      const { runs, known = true } = of(state);
      turned = runs ? turned + passed * 2.4 : 0;
      const now = treadle(start - turned);
      const [o, d, a, b] = [now.from, now.to, now.a, now.b].map(place);
      move(wheel, ...o, degrees(turned));
      crank.set(o, a);
      rod.set(a, b);
      const heel = [d[0] - (b[0] - d[0]) * 0.55, d[1] - (b[1] - d[1]) * 0.55];
      plate.set(heel, b);
      pins.forEach((one, n) => one.set([o, d, a, b][n]));
      const down = !runs || Math.sin(turned) > 0; // the foot presses only while its end of the plate goes down
      const [x, y] = between(d, b, 0.6);
      foot.set(x, y - 116, 0, down ? 92 : 0);
      put(who, x + 22, y - 84, down ? names.foot : "", "start");
      const long = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const [p, q] = [(a[0] - b[0]) / long, (a[1] - b[1]) / long];
      way.setAttribute("d", `M${(a[0] + p * 90).toFixed(1)} ${(a[1] + q * 90).toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
      put(says, 40, 60, known ? names.beside.replace("{n}", show(runs ? beside(now) : 0)) : "", "start");
      put(stuck, 40, 120, runs ? "" : names.stuck, "start");
    },
  };
}

/** The gripper with something between its fingers, and what each of them pushes with. */
function held(names, of) {
  const own = gripper();
  const box = rect("crate-body", own.face, 400, 10, 100, 4);
  const [press, back] = [force("hold"), force("hold")];
  const wide = distance();
  const pull = force("load");
  let seen = null;
  return {
    node: [own.node, box, press.node, back.node, pull.node, wide.node],
    update(_, state, passed) {
      const { open, newtons, weight } = of(state);
      seen = seen === null ? open : follow(seen, open, passed * 6);
      own.set(grips(seen).lean);
      const [face, to] = [own.face, own.face + seen * own.MM];
      box.setAttribute("width", seen * own.MM);
      const long = 30 + newtons * 22;
      press.set(to + 70 + long, 450, -long, 0, `${show(newtons)} N`, [to + 84 + long / 2, 424, "middle"]);
      back.set(face - 118 - long, 450, long, 0, `${show(newtons)} N`, [face - 118 - long / 2, 424]);
      if (weight) pull.set((face + to) / 2, 500, 0, 60 + weight * 36, `${show(weight, 2)} N`, [(face + to) / 2, 672]);
      else wide.set(face, to, 664, names.mm.replace("{n}", open));
    },
  };
}

/** Practice 1: four bars whose rocker goes on beyond its pin and moves two more strips. */
function six(names) {
  const place = on([190, 470], 25);
  const [strips, pins, floors] = [Array.from({ length: 5 }, () => strip()), Array.from({ length: 7 }, () => pin()), [strip("wood", 62), strip("wood", 62)]];
  const says = said();
  let clock = 0;
  return {
    node: [nodes(floors), nodes(strips), nodes(pins), says],
    update(_, { told }, passed) {
      clock = told ? clock + passed : 0;
      const at = longer(1.9 - clock * 2).map(place);
      const [o, p, q, d, t, v, w] = at;
      floors[0].set([o[0] - 20, o[1]], [d[0] + 20, d[1]]);
      floors[1].set([w[0] - 20, w[1]], [w[0] + 20, w[1]]);
      [[o, p], [p, q], [d, t], [t, v], [v, w]].forEach(([x, y], n) => strips[n].set(x, y));
      pins.forEach((one, n) => one.set(at[n]));
      put(says, 400, 640, told ? names.motors.replace("{n}", 1) : "");
    },
  };
}

/** Practice 3: an arm that hangs straight down, with the torque of its servo and its length. */
function straight(names) {
  const own = gripper({ fixed: false });
  const long = force("hold");
  const [tall, words] = [line("measure-line", `M${own.left + 190} ${own.top}h30M${own.left + 190} ${own.top + 208}h30M${own.left + 205} ${own.top}v208`), said(`${OTHER.arm} mm`, "start")];
  own.set(0);
  put(words, own.left + 232, own.top + 114, `${OTHER.arm} mm`, "start");
  return {
    node: [own.node, tall, words, text(own.left - 76, own.top - 14, "0.12 N·m", { class: "beside-word", "text-anchor": "end" }), long.node],
    update(_, { told }) {
      const at = own.top + 300;
      long.set(own.face - 14, at, -96, 0, told ? "4 N" : "? N", [own.face - 62, at - 28]);
    },
  };
}

export const SCENES = {
  "learn-0": covered,
  "learn-1": things,
  "learn-2": assembled,
  "learn-3": joints,
  "learn-4": (names) => four(names, ({ crank }) => ({ lengths: { ...BARS, crank }, goes: true, swing: true })),
  "learn-5": (names) => four(names, ({ tried }) => ({ lengths: { ...BARS, crank: LONG_CRANK }, goes: tried })),
  "learn-6": parallel,
  "learn-7": scissors,
  "learn-8": kneed,
  "learn-9": (names) => machine(names, ({ runs }) => ({ runs })),
  "learn-10": (names) => held(names, ({ open }) => ({ open, newtons: grips(open).newtons })),
  "learn-11": (names) => held(names, ({ open }) => ({ open, newtons: grips(open).newtons, weight: lifts(open).half })),
  "practice-0": six,
  "practice-1": (names) => four(names, ({ tried }) => ({ lengths: TRY, goes: tried })),
  "practice-2": straight,
  "practice-3": (names) => machine(names, ({ told, tried }) => ({ runs: told, known: tried })),
};
