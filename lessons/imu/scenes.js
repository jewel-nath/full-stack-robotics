// The pictures of Learn and Practice. Dotted teal is the true angle, grey what the accelerometer says, slate the gyro added up, and ink what the program believes.
// What pushes the chip, a table or the floor, is an arrow in sand.

import { Flow, follow, put, svg, text } from "../drawing/draw.js";
import { arrow, turning } from "../drawing/force.js";
import { axes } from "../drawing/frame.js";
import { fieldSign, needle } from "../drawing/magnet.js";
import { balancer, motionEdge } from "../drawing/motion.js";
import { table } from "../drawing/notes.js";
import { ONE, TWO, graph, papers, span } from "../drawing/papers.js";
import { fromAbove, robot } from "../drawing/robot.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { ASKED, DT, G, LSM, MPU, NOD, PUSH, RISE, SHAKE, SHARE, SHOVED, SWAY, TIPPED, WIRE, drift, feels, joined, memory, misled, record, show, stroll, tilt, wander } from "./chip.js";

const RADIANS = Math.PI / 180;
const [LEFT, RIGHT] = [130, 740];
export const line = (kind, d = "") => svg("path", { class: kind, d });
export const turned = (node, x, y, degrees, size = 1) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-degrees).toFixed(2)}) scale(${size})`);
export const said = (kind = "beside-word", anchor = "middle") => text(0, 0, "", { class: kind, "text-anchor": anchor });
/** The points of a long record that are drawn: every so many of them. */
const thin = (points, every) => points.filter((_, n) => n % every === 0);
const legend = (y, names) => [["signal-in", names.seen, 70], ["signal-out", names.both, 360], ["truly", names.truth, 560]].map(([kind, words, x]) => [line(kind, `M${x} ${y}h42`), text(x + 54, y + 8, words, { class: "note-word", "text-anchor": "start" })]);
const degrees = (from, to, marks, name) => ({ from, to, marks, show: (v) => show(v), name });

/** A round magnifier with the chip in it. */
function lens(x, y, r) {
  const inside = svg("g", { transform: `translate(${x} ${y})` });
  return { inside, node: svg("g", {}, svg("circle", { class: "lens-paper", cx: x, cy: y, r }), inside) };
}

/** A movement that the learner's share tries to follow. */
function joining(names, movement) {
  const [paper] = papers([{ top: 74, foot: 552 }], { to: movement.seconds, marks: [0, 5, 10, 15, 20], name: "" }, [degrees(-30, 36, [-20, -10, 0, 10, 20, 30], names.angle)]);
  const all = record(movement);
  const [grey, truly, run] = [line("signal-in thin", paper.line(thin(all, 4).map(({ t, seen }) => [t, seen]))), line("truly", paper.line(thin(all, 10).map(({ t, real }) => [t, real]))), line("signal-out slim")];
  let made = null;
  return {
    node: [paper.node, grey, run, truly, legend(640, names), text((LEFT + RIGHT) / 2, 684, names.time, { class: "note-word" })],
    update(_, { share }) {
      if (made === share) return;
      made = share;
      run.setAttribute("d", paper.line(thin(joined(all, share), 4)));
    },
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const [FLOOR, X] = [620, 210];
    const one = balancer();
    const seen = lens(560, 260, 176);
    const [board, push, turn] = [svg("g", {}, motionEdge(190)), arrow("push"), turning("own", 118)];
    const words = [said("sum-word on-stage"), said("note-word")];
    seen.inside.append(board, push.node, turn.node);
    let clock = 0;
    return {
      node: [line("floor", `M-900 ${FLOOR}H1700`), svg("g", { transform: `translate(${X} ${FLOOR})` }, one.node), line("lens-lines", `M${X + 40} ${FLOOR - 224}L398 192M${X + 40} ${FLOOR - 200}L420 366`), seen.node, words],
      update(_, { half }, passed) {
        clock += passed;
        const pace = (2 * Math.PI) / 3.2;
        const [lean, rate] = [14 * Math.sin(pace * clock), 14 * pace * Math.cos(pace * clock)];
        one.lean(lean);
        one.turn(0);
        turned(board, 0, 40, lean);
        const pushes = half === "push";
        push.node.style.display = pushes ? "" : "none";
        turn.node.style.display = pushes ? "none" : "";
        push.set(0, 150, 0, -102);
        turn.set(90 - rate * 1.4, 90 + rate * 1.4);
        put(words[0], 560, 496, pushes ? names.pushed : `${show(rate, 0)}°/s`);
        put(words[1], 560, 534, pushes ? names.accelerometer : names.gyro);
      },
    };
  },

  "learn-1": (names) => {
    const [X, TOP, WIDE, HIGH] = [400, 120, 230, 300];
    const [SAG, WEIGHT] = [44, 72]; // units that 1 g moves the weight, and its height
    const foot = TOP + HIGH;
    const marks = line("rail-marks");
    const weight = svg("rect", { class: "weight-block", x: X - 62, width: 124, height: WEIGHT, rx: 8 });
    const springs = [0, 1].map(() => svg("path", { class: "spring" }));
    const coil = (from, to) => {
      const step = (to - from - 16) / 5;
      return `M${X} ${from}v8${Array.from({ length: 5 }, (_, n) => `L${X + 26} ${(from + 8 + (n + 0.25) * step).toFixed(1)}L${X - 26} ${(from + 8 + (n + 0.75) * step).toFixed(1)}`).join("")}L${X} ${to - 8}V${to}`;
    };
    const [push, plate, words, who] = [arrow("push"), svg("rect", { class: "wood", x: X - 190, y: foot, width: 380, height: 20, rx: 4 }), said("sum-word on-stage"), said("note-word")];
    let [feel, gone, speed] = [1, 0, 0];
    return {
      node: [marks, svg("rect", { class: "sensor-case", x: X - WIDE / 2, y: TOP, width: WIDE, height: HIGH, rx: 14 }), line("level-with", `M${X - WIDE / 2} ${TOP + HIGH / 2}h${WIDE}`), springs, weight, plate, push.node, words, who],
      update(_, { told, tried, ride }, passed) {
        const goal = { lie: 1, lift: 1.25, drop: 0 }[ride];
        feel = follow(feel, goal, passed * 9);
        speed = ride === "lie" ? 0 : Math.max(-900, Math.min(900, speed + (ride === "lift" ? 160 : -900) * passed)); // units per second, and not faster than an eye can follow
        gone = (gone + speed * passed) % 90;
        marks.setAttribute("d", [120, 640].map((x) => Array.from({ length: 11 }, (_, n) => `M${x} ${(n * 90 - 180 + ((gone % 90) + 90) % 90).toFixed(1)}h${40}`).join("")).join(""));
        const middle = TOP + HIGH / 2 + SAG * feel;
        weight.setAttribute("y", middle - WEIGHT / 2);
        springs[0].setAttribute("d", coil(TOP, middle - WEIGHT / 2));
        springs[1].setAttribute("d", coil(middle + WEIGHT / 2, foot));
        plate.style.opacity = ride === "drop" ? 0 : 1;
        push.set(X, foot + 22 + 116 * feel, 0, -116 * feel);
        push.node.style.display = tried ? "" : "none";
        put(words, X + 40, foot + 100, tried ? `${show(feel, 2)} g` : "?", "start");
        put(who, X, 660, tried ? names[ride] : "");
      },
    };
  },

  "learn-2": (names) => {
    const [X, Y, SIZE] = [400, 500, 30]; // units for 1 m/s²
    const own = axes("body", [names.along, names.up]);
    const [board, push] = [svg("g", {}, motionEdge(190)), arrow("push")];
    const [level, arc, drops] = [line("goal-line", `M${X - 200} ${Y}H${X + 340}`), line("lean-arc"), line("level-with")];
    const bars = [line("shadow-bar"), line("shadow-bar")];
    const words = [said(), said("beside-word", "start"), said("beside-word", "end")];
    let lean = 0;
    return {
      node: [level, arc, board, own.node, drops, bars, push.node, words],
      update(_, state, passed) {
        lean = follow(lean, state.lean, passed * 12);
        const { along, up } = feels(lean);
        const [c, s] = [Math.cos(lean * RADIANS), Math.sin(lean * RADIANS)];
        const to = (a, u) => [X + SIZE * (a * c - u * s), Y - SIZE * (a * s + u * c)];
        turned(board, X, Y, lean);
        own.set([X, Y], lean, 300, 336);
        push.set(X, Y, 0, -SIZE * G);
        const [a, u, tip] = [to(along, 0), to(0, up), [X, Y - SIZE * G]];
        bars[0].setAttribute("d", `M${X} ${Y}L${a.join(" ")}`);
        bars[1].setAttribute("d", `M${X} ${Y}L${u.join(" ")}`);
        drops.setAttribute("d", lean > 2 ? `M${tip.join(" ")}L${a.join(" ")}M${tip.join(" ")}L${u.join(" ")}` : "");
        arc.setAttribute("d", lean > 2 ? `M${X + 250} ${Y}A250 250 0 0 0 ${X + 250 * c} ${Y - 250 * s}` : "");
        put(words[0], X + 214, Y + 40, `${show(lean, 0)}°`);
        const steep = up < 3;
        const [m, n] = [to(along * 0.5, -1.7), steep ? to(-0.5, Math.min(0, up) - 0.9) : to(-0.9, up * 0.62)];
        put(words[1], ...(lean > 5 ? [m[0], m[1] + 8] : [X + 40, Y + 44]), show(along), "start");
        put(words[2], n[0] - 6, n[1], show(up), steep ? "start" : "end");
      },
    };
  },

  "learn-3": (names) => {
    const [FLOOR, X, SIZE] = [606, 320, 1.7];
    const [real, pale] = [robot(), robot()];
    const ghost = svg("g", { class: "pale" }, pale.node);
    const seen = lens(250, 178, 158);
    const [up, ahead, sum, board] = [arrow("push"), arrow("push"), arrow("sum"), svg("g", { transform: "translate(-40 72)" }, motionEdge(150))];
    seen.inside.append(board, up.node, ahead.node, sum.node);
    const [road, words, level] = [line("marks road"), said("sum-word on-stage", "start"), said("note-word", "start")];
    let [push, way, speed, wobble, clock] = [0, 0, 0, 0, 0];
    const chance = record({ seconds: 20, real: () => 0, shake: SHAKE });
    return {
      node: [line("floor", `M-900 ${FLOOR}H1700`), road, svg("g", { transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, ghost, real.node), seen.node, words, level],
      update(_, state, passed) {
        clock += passed;
        push = follow(push, state.speeds, passed * 6);
        speed = push < 0.05 ? follow(speed, 0, passed * 2) : (speed + push * 60 * passed) % 420;
        way += speed * passed;
        real.turn(way / 51);
        road.setAttribute("d", Array.from({ length: 13 }, (_, n) => `M${(n * 110 - 220 - (way % 110)).toFixed(1)} ${FLOOR + 5}l-14 22`).join(""));
        wobble = state.shakes ? chance[Math.floor(clock * 12) % chance.length].seen : 0;
        const [lean, told] = [tilt(feels(0, push)) + wobble, state.tried];
        ghost.setAttribute("transform", `rotate(${(-lean).toFixed(2)} -54 0)`);
        ghost.style.opacity = told ? 1 : 0;
        const [x, y, one] = [-40, 72, 15];
        up.set(x, y, 0, -G * one);
        ahead.set(x, y, push * one, 0);
        sum.set(x, y, told ? G * one * Math.tan(lean * RADIANS) : 0, told ? -G * one : 0);
        put(words, 436, 206, told ? `${show(lean, state.shakes ? 0 : 1)}°` : "?", "start");
        put(level, 436, 164, names.believes, "start");
      },
    };
  },

  "learn-4": (names) => {
    const across = { to: NOD.seconds, marks: [0, 1, 2, 3, 4, 5, 6], name: names.time };
    const [a, b] = papers([{ top: 250, foot: 394 }, { top: 480, foot: 604 }], across, [degrees(-34, 64, [-30, 0, 30, 60], names.rate), degrees(0, 23, [0, 10, 20], names.added)]);
    const board = svg("g", {}, motionEdge(230));
    const pen = pencil(0.7);
    const makes = Object.fromEntries([["calm", 1], ["quick", 2]].map(([name, pace]) => { // twice as quick, half as long
      const real = (t) => NOD.real(1 + (t - 1) * pace);
      const all = record({ seconds: NOD.seconds, real, noise: 0 });
      return [name, { real, rate: graph(a, thin(all, 4).map(({ t, rate }) => [t, rate]), { filled: true }), angle: graph(b, thin(all, 4).map(({ t, real: angle }) => [t, angle]), { kind: "drawn of-thing" }) }];
    }));
    const [level, words] = [line("goal-line", "M300 140H640"), said("beside-word", "start")];
    const shown = svg("g");
    return {
      long: NOD.seconds,
      node: [level, board, a.node, b.node, shown, pen.node, words],
      update(time, { pace }) {
        const own = makes[pace];
        if (shown.firstChild !== own.rate.node) shown.replaceChildren(own.rate.node, own.angle.node);
        own.rate.to(time);
        own.angle.to(time);
        const lean = own.real(time);
        turned(board, 440, 140, lean);
        put(words, 660, 148, `${show(lean, 0)}°`, "start");
        pen.to(b.x(time), b.y(own.angle.value(time)));
      },
    };
  },

  "learn-5": (names) => {
    const scale = (most, marks) => sheet({ left: LEFT, right: RIGHT, top: 330, foot: 594, across: { to: 60, marks: [0, 10, 20, 30, 40, 50, 60], name: names.seconds }, up: { to: most, marks, name: names.believed, at: 40 } });
    const own = { lsm: scale(66, [0, 20, 40, 60]), mpu: scale(1320, [0, 360, 720, 1080]) };
    const [holder, run, truly, pen] = [svg("g"), line("drawn of-thing"), line("truly", `M${LEFT} 594H${RIGHT}`), pencil(0.8)];
    const [still, pale] = [svg("g", { transform: "translate(400 190)" }, motionEdge(180)), svg("g", { class: "believed" }, motionEdge(180))];
    const words = said("sum-word on-stage", "start");
    return {
      long: 6,
      node: [svg("rect", { class: "wood", x: 180, y: 190, width: 440, height: 16, rx: 4 }), pale, still, holder, truly, run, pen.node, words],
      update(time, { tried, which }) {
        const [{ offset }, paper] = [{ lsm: LSM, mpu: MPU }[which], own[which]];
        if (holder.firstChild !== paper.node) holder.replaceChildren(paper.node);
        const gone = tried ? time * 10 : 0;
        const angle = drift(offset, gone);
        run.setAttribute("d", tried ? paper.line([[0, 0], [gone, angle]]) : "");
        pen.to(...(tried ? [paper.x(gone), paper.y(angle)] : []));
        pale.style.opacity = tried ? 1 : 0;
        turned(pale, 400, 182, angle);
        put(words, 640, 150, tried ? `${show(angle, 0)}°` : "", "start");
      },
    };
  },

  "learn-6": (names) => {
    const across = { to: 5, marks: [0, 1, 2, 3, 4, 5], name: names.minutes };
    const [a, b] = papers(TWO, across, [degrees(0, 33, [0, 10, 20, 30], names.warmth), degrees(-0.14, 0.14, [-0.1, 0, 0.1], names.noise)]);
    const run = line("drawn of-thing");
    const paths = [3, 4, 5, 6, 8].map((seed) => line("stroll", b.line(thin(stroll(LSM.noise, 5, seed), 2))));
    const root = (side) => line("goal-line", b.line(span(0, 5, 60).map((t) => [t, side * wander(LSM.noise, t * 60)])));
    const words = said("beside-word on-paper", "end");
    let warm = 5;
    return {
      node: [a.node, b.node, run, paths, root(1), root(-1), words],
      update(_, state, passed) {
        warm = follow(warm, state.warm, passed * 10);
        const end = drift(LSM.warm * warm, 300);
        run.setAttribute("d", a.line([[0, 0], [5, end]]));
        put(words, a.x(4.9), a.y(end) + (end > 24 ? 52 : -16), `${show(end)}°`, "end");
      },
    };
  },

  "learn-7": (names) => joining(names, SWAY),

  "learn-8": (names) => {
    const [BEGINS, LONG] = [0.5, 3.5];
    const [paper] = papers([{ top: 74, foot: 552 }], { to: LONG, marks: [0.5, 1, 1.5, 2, 2.5, 3, 3.5], show: (t) => show(t - BEGINS), name: "" }, [degrees(0, 13, [0, 4, 8, 12], names.angle)]);
    const false_ = tilt(feels(0, PUSH));
    const [run, mark, dot, words] = [line("signal-out"), line("level-with"), svg("circle", { class: "chart-dot lit", r: 12 }), said("beside-word on-paper", "start")];
    const grey = line("signal-in", paper.line([[0, 0], [BEGINS, 0], [BEGINS, false_], [LONG, false_]]));
    let dt = DT;
    return {
      node: [paper.node, grey, line("truly", `M${LEFT} ${paper.y(0)}H${RIGHT}`), run, mark, dot, words, legend(640, names), text((LEFT + RIGHT) / 2, 684, names.pushing, { class: "note-word" })],
      update(_, state, passed) {
        dt = follow(dt, state.ms / 1000, passed * 10);
        run.setAttribute("d", paper.line([[0, 0], ...span(0, LONG - BEGINS, 240).map((t) => [t + BEGINS, misled(SHARE, t, { dt })])]));
        const long = memory(SHARE, dt);
        const [x, y] = [paper.x(BEGINS + Math.min(long, 2.5)), paper.y(misled(SHARE, long, { dt }))];
        mark.setAttribute("d", `M${x} ${paper.y(0)}V${y}`);
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y);
        put(words, x + 20, y + 40, `${show(long, 2)} s`, "start");
      },
    };
  },

  "learn-9": (names) => joining(names, SHOVED),

  "learn-10": (names) => {
    const own = table({ x: 200, y: 470, wide: 400, line: 50, most: 3, columns: [[0, "start"], [400, "end"]], head: [names.axis, names.pushes] });
    const chips = { push: arrow("push"), sign: fieldSign(22) };
    const side = robot();
    const behind = svg("g", {}, [-1, 1].map((way) => svg("rect", { class: "above-wheel", x: way * 78 - 15, y: -66, width: 30, height: 66, rx: 6 })), svg("rect", { class: "robot-body", x: -64, y: -118, width: 128, height: 84, rx: 14 }), svg("path", { class: "robot-band", d: "M-64 -72H64" }), svg("rect", { class: "robot-top", x: -30, y: -134, width: 60, height: 17, rx: 4 }));
    const above = svg("g", { transform: "translate(0 -90) scale(2.8)" }, fromAbove());
    const views = { roll: svg("g", { transform: "translate(0 100) scale(1.7)" }, behind), pitch: svg("g", { transform: "translate(0 90) scale(1.5)" }, side.node), yaw: above };
    const holder = svg("g");
    const [ground, compass, wire, flow, north, words] = [line("floor", "M-1200 104H1200"), svg("g", { transform: "translate(400 240) scale(1.5)" }, svg("g", {}, needle())), line("wire", "M190 -60V420"), new Flow(), svg("g"), said("sum-word on-stage")];
    const pointer = compass.firstChild;
    const up = arrow("own");
    up.set(610, 330, 0, -110);
    north.append(up.node, text(610, 370, names.north, { class: "note-word" }));
    const deck = svg("g", {}, svg("g", { transform: "translate(400 150) scale(3.4)" }, fromAbove()));
    wire.setAttribute("d", "M400 760V-60");
    flow.along("M400 760V-60");
    let [clock, field, shows] = [0, 0, null];
    return {
      node: [holder, chips.push.node, chips.sign.node, own.node, deck, wire, flow.node, compass, north, words],
      update(_, { kind }, passed) {
        clock = kind === shows ? clock + passed : 0; // each begins anew when its word is pressed
        shows = kind;
        const magnetic = kind === "compass";
        for (const one of [deck, wire, flow.node, compass, north]) one.style.display = magnetic ? "" : "none";
        for (const one of [holder, own.node]) one.style.display = magnetic ? "none" : "";
        chips.push.node.style.display = kind === "roll" || kind === "pitch" ? "" : "none";
        chips.sign.node.style.display = kind === "yaw" ? "" : "none";
        if (magnetic) {
          const on = clock % 4 > 1;
          field = follow(field, on ? 1 : 0, passed * 7);
          pointer.setAttribute("transform", `rotate(${(-90 + (Math.atan2(50 * field, WIRE.field) / RADIANS)).toFixed(1)})`);
          wire.classList.toggle("carries", on);
          flow.node.style.opacity = on ? 1 : 0;
          flow.move(120 * passed);
          put(words, 190, 250, `${names.wire}: ${on ? WIRE.amps : 0} A`);
          return;
        }
        put(words, 400, 410, kind === "yaw" ? names.towards : "");
        if (holder.lastChild !== views[kind]) holder.replaceChildren(...(kind === "yaw" ? [] : [ground]), views[kind]);
        const angle = kind === "yaw" ? (clock * 40) % 360 : 16 * Math.sin(clock * 1.7);
        holder.setAttribute("transform", `translate(400 ${kind === "yaw" ? 220 : 256}) rotate(${(-angle).toFixed(2)})`);
        chips.push.set(400, 250, 0, -170);
        chips.sign.node.setAttribute("transform", "translate(400 220)");
        const { along, up: high } = feels(angle);
        const [x, y, z] = kind === "yaw" ? [0, 0, G] : kind === "pitch" ? [along, 0, high] : [0, -along, high];
        own.show([x, y, z].map((value, n) => [names.three[n], `${show(value)} m/s²`]));
      },
    };
  },

  "practice-0": (names) => {
    const all = record(RISE);
    const lines = [all.map(({ t, seen }) => [t, seen]), all.map(({ t, rate }) => [t, rate]), joined(all, 1)];
    const ups = [[-4, 32], [-6, 36], [-4, 36]].map(([from, to], n) => ({ from, to, marks: [0], show: () => "0", name: "ABC"[n] }));
    const own = papers([{ top: 62, foot: 188 }, { top: 262, foot: 388 }, { top: 462, foot: 588 }], { to: RISE.seconds, marks: [0, 2, 4, 6, 8], name: names.time }, ups);
    const told = [62, 262, 462].map((top, n) => text(76, top - 36, names.lines[n], { class: "sheet-name", "text-anchor": "start" }));
    return { node: [own.map((paper, n) => [paper.node, line("signal-out slim", paper.line(thin(lines[n], 4)))]), told], update(_, { told: right }) { for (const one of told) one.style.opacity = right ? 1 : 0; } };
  },

  "practice-1": (names) => {
    const [paper] = papers([{ top: 330, foot: 594 }], { to: ASKED.minutes, marks: [0, 1, 2, 3, 4, 5], name: names.minutes }, [degrees(0, 14, [0, 4, 8, 12], names.believed)]);
    const [run, pale, words] = [line("drawn of-thing"), svg("g", { class: "believed" }, motionEdge(180)), said("sum-word on-stage", "start")];
    let gone = 0;
    return {
      node: [svg("rect", { class: "wood", x: 180, y: 190, width: 440, height: 16, rx: 4 }), pale, svg("g", { transform: "translate(400 190)" }, motionEdge(180)), paper.node, line("truly", `M${LEFT} 594H${RIGHT}`), run, words],
      update(_, { told }, passed) {
        gone = told ? Math.min(ASKED.minutes, gone + passed * 2) : 0;
        const angle = drift(ASKED.rate, gone * 60);
        run.setAttribute("d", paper.line([[0, 0], [gone, angle]]));
        pale.style.opacity = angle > 1 ? 1 : 0; // else its edge lies on that of the other
        turned(pale, 400, 190, angle);
        put(words, 640, 150, told ? `${show(angle, 0)}°` : "?", "start");
      },
    };
  },

  "practice-2": (names) => {
    const [paper] = papers([{ top: 330, foot: 594 }], { to: 2, marks: [0, 0.5, 1, 1.5, 2], show: (t) => show(t), name: names.pushing }, [degrees(0, 13, [0, 4, 8, 12], names.angle)]);
    const shares = [0.98, 0.99, 0.995];
    const [run, mark, words] = [line("signal-out"), line("level-with"), said("beside-word on-paper", "start")];
    const lines = [names.loop, `${names.wish} 0.5 s`].map((one, n) => text(110, 112 + n * 60, one, { class: "code-line", "text-anchor": "start" }));
    return {
      node: [svg("rect", { class: "code-card", x: 80, y: 56, width: 640, height: 150, rx: 14 }), lines, paper.node, line("signal-in", paper.line([[0, tilt(feels(0, PUSH))], [2, tilt(feels(0, PUSH))]])), run, mark, words],
      update(_, { tried, picked }) {
        const share = shares[picked ?? 1];
        const long = memory(share, ASKED.dt);
        run.setAttribute("d", tried ? paper.line(span(0, 2, 200).map((t) => [t, misled(share, t, { dt: ASKED.dt })])) : "");
        const [x, y] = [paper.x(long), paper.y(misled(share, long, { dt: ASKED.dt }))];
        mark.setAttribute("d", tried ? `M${x} ${paper.y(0)}V${y}` : "");
        put(words, x + 16, y + 44, tried ? `${show(long, 2)} s` : "", "start");
      },
    };
  },

  "practice-3": (names) => {
    const [paper] = papers(ONE, { to: TIPPED.seconds, marks: [0, 1, 2, 3, 4], name: names.time }, [degrees(-9, 15, [-8, -4, 0, 4, 8, 12], names.angle)]);
    const all = record(TIPPED);
    const draw = (kind, way) => line(kind, paper.line(thin(joined(all, SHARE, { way }), 2)));
    const mended = draw("signal-out", 1);
    const says = [text(paper.x(1.5), paper.y(13), names.truth, { class: "beside-word on-paper", "text-anchor": "start" }), text(paper.x(1), paper.y(-6.6), names.thinks, { class: "beside-word on-paper", "text-anchor": "start" })];
    const wrong = draw("signal-out", -1);
    return {
      node: [paper.node, wrong, mended, line("truly", paper.line(thin(all, 4).map(({ t, real }) => [t, real]))), says],
      update(_, { told }) {
        mended.style.opacity = told ? 1 : 0;
        wrong.style.opacity = told ? 0.25 : 1;
      },
    };
  },
};
