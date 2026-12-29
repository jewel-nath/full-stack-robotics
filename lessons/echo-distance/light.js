// The pictures of light: how short its time is, how it measures without a clock, by its beat or by a triangle, and how many distances make a map.

import { follow, put, say, svg, text } from "../drawing/draw.js";
import { height, turning } from "../drawing/force.js";
import { span } from "../drawing/papers.js";
import { robot } from "../drawing/robot.js";
import { stairs, width } from "../drawing/stairs.js";
import { EYE, LIGHT, ROUND, SPINNER, byShift, cellOf, echo, plain, shift, show, spot } from "./echo.js";
import { barrier, line, puck, said, seen, small } from "./parts.js";

/** The stairs of thousands with a second on top, and on them the time in which something runs 1 cm there and 1 cm back. */
export function shortTimes(names) {
  const STEPS = ["", "m", "µ", "n", "p"];
  const [X, TOP, RISE] = [(800 - width(STEPS)) / 2, 230, 56];
  const all = stairs({ steps: STEPS, rise: RISE, foot: 400 });
  const on = (step) => [X + STEPS.indexOf(step) * 148 + 66, TOP + STEPS.indexOf(step) * RISE - 18];
  const mark = (step, name, time) => {
    const [x, y] = on(step);
    const value = text(x, y - 34, time, { class: "sum-word on-stage" });
    return { value, node: svg("g", {}, text(x, y - 76, name, { class: "beside-word" }), value, line("pointer", `M${x} ${y - 24}V${y}M${x - 8} ${y - 9}L${x} ${y}L${x + 8} ${y - 9}`)) };
  };
  const [slow, fast] = [mark("µ", names.bySound, `${show(echo(0.01) * 1e6, 0)} µs`), mark("p", names.byLight, `${show(echo(0.01, LIGHT) * 1e12, 0)} ps`)];
  const riddle = svg("g", {}, text(640, 250, names.byLight, { class: "beside-word" }), text(640, 296, "?", { class: "sum-word on-stage" }));
  let share = 0;
  return {
    node: [text(400, 90, names.centimetre, { class: "beside-word" }), svg("g", { transform: `translate(${X} ${TOP})` }, all.node), slow.node, fast.node, riddle],
    update(_, { tried }, passed) {
      share = follow(share, tried ? 1 : 0, passed * 5);
      all.show("s", tried ? "p" : "µ", names.steps, tried ? STEPS : STEPS.slice(0, 3));
      fast.node.style.opacity = share;
      riddle.style.opacity = 1 - share;
    },
  };
}

/** Light that gets brighter and dimmer: the one that leaves, and below it the same when it is back. A ruler as long as one beat lies from the top of the one to the next top of the other. */
export function late(names) {
  const [LEFT, BEAT, FROM, METRE, FLOOR] = [180, 262, 130, 42, 620];
  const x = (beats) => LEFT + beats * BEAT;
  const bright = (beats) => (1 - Math.cos(2 * Math.PI * beats)) / 2;
  const high = (y, beats) => y + 50 - 100 * bright(beats);
  const rows = [{ y: 100, kind: "wave-out", name: names.leaves }, { y: 330, kind: "wave-in", name: names.isBack }].map((one) => ({ ...one, wave: line(one.kind), lamp: svg("circle", { class: "glow", cx: 90, cy: one.y - 26, r: 30 }), dot: svg("circle", { class: "chart-dot", r: 9 }) }));
  const RULE = 214; // y of the upper edge of the ruler
  const tenths = Array.from({ length: 11 }, (_, n) => n);
  const rule = svg("g", { class: "ruler" }, svg("rect", { class: "ruler-body", x: x(0.5), y: RULE, width: BEAT, height: 34, rx: 2 }), svg("path", { class: "ruler-marks", d: tenths.map((n) => `M${x(0.5 + n / 10)} ${RULE + 34}v${n % 5 ? -9 : -16}`).join("") }), text(x(0.5) - 10, RULE + 26, "0", { class: "metre-word", "text-anchor": "end" }), text(x(1.5) + 10, RULE + 26, names.oneBeat, { class: "metre-word", "text-anchor": "start" }));
  const [tops, behind, wall, beam] = [line("goal-line"), svg("rect", { class: "behind", x: x(0.5), y: RULE, height: 14 }), barrier(510, FLOOR), line("beam")];
  const marks = [0, 5, 10, 15];
  let clock = 0;
  return {
    node: [rows.map(({ y, wave, lamp, name }) => [svg("rect", { class: "sheet-paper", x: LEFT, y: y - 60, width: x(2.2) - LEFT, height: 120 }), wave, lamp, name.map((one, n) => text(90, y + 34 + n * 36, one, { class: "beside-word" }))]), rule, behind, tops, rows.map((one) => one.dot),
      [0, 1, 2].map((n) => text(x(n), 422, String(n), { class: "metre-word" })), text(x(1.5), 460, names.beats, { class: "sheet-name" }),
      line("floor", `M20 ${FLOOR}H780`), line("marks", marks.map((m) => `M${FROM + m * METRE} ${FLOOR + 3}v10`).join("")), marks.map((m) => text(FROM + m * METRE, FLOOR + 38, m === 15 ? "15 m" : String(m), { class: "metre-word" })), svg("g", { transform: `translate(${FROM - 62} ${FLOOR}) scale(0.56)` }, robot().node, svg("g", { transform: "translate(68 -106)" }, puck())), beam, wall.node],
    update(_, { near }, passed) {
      clock = (clock + (passed * 2.2) / 3) % 2.2; // the whole paper in 3 s
      const lag = near / ROUND;
      rows.forEach(({ y, wave, lamp, dot }, n) => {
        wave.setAttribute("d", `M${span(0, 2.2, 160).map((t) => `${x(t).toFixed(1)} ${high(y, t - n * lag).toFixed(1)}`).join("L")}`);
        lamp.style.setProperty("--bright", `${(bright(clock - n * lag) * 100).toFixed(0)}%`);
        dot.setAttribute("cx", x(clock));
        dot.setAttribute("cy", high(y, clock - n * lag));
      });
      tops.setAttribute("d", `M${x(0.5)} 50V${RULE}M${x(0.5 + lag)} ${RULE}V280`);
      behind.setAttribute("width", lag * BEAT);
      wall.to(FROM + near * METRE);
      beam.setAttribute("d", `M${FROM - 4} ${FLOOR - 78}H${FROM + near * METRE}`);
    },
  };
}

/** Two hands on one dial, that of the light that leaves and that of the light that comes back, and on the paper the two waves that they draw. Below, how far the thing is and what the sensor makes of it. */
export function beat(names) {
  const [CX, CY, R, LEFT, RIGHT] = [180, 240, 104, 350, 770];
  const [FROM, METRE, FLOOR] = [130, 31, 560];
  const [mine, theirs, lag] = [line("hand-out"), line("hand-back"), svg("path", { class: "lag" })];
  const [sent, came] = [line("wave-out"), line("wave-in")];
  const [wall, ghost] = [barrier(450, FLOOR), barrier(450, FLOOR, { ghost: true })];
  const [says, reads, beam] = [said("", "middle", "sum-word on-stage"), svg("rect", { class: "bar-read", x: FROM, y: 610, height: 26 }), line("beam")];
  const told = said("", "start");
  const [turns, back] = [turning("own", R + 24), turning("hold", R * 0.62)]; // the way of the hands, and how far the dashed one is behind
  turns.set(100, 160);
  const x = (metres) => FROM + metres * METRE;
  const marks = [0, 5, 10, 15, 20];
  let clock = 0;
  const wave = (late) => `M${span(0, 1, 90).map((t) => `${(LEFT + t * (RIGHT - LEFT)).toFixed(1)} ${(CY - 0.9 * R * Math.sin(2 * Math.PI * (t * 1.5) - late)).toFixed(1)}`).join("L")}`;
  return {
    node: [svg("rect", { class: "sheet-paper", x: LEFT, y: CY - 1.2 * R, width: RIGHT - LEFT, height: 2.4 * R }), line("chart-line-thin", `M${LEFT} ${CY}H${RIGHT}`), text((LEFT + RIGHT) / 2, CY + 1.2 * R + 36, names.bright, { class: "sheet-name" }), sent, came, svg("circle", { class: "dial", cx: CX, cy: CY, r: R }), lag, theirs, mine, svg("circle", { class: "axle", cx: CX, cy: CY, r: 10 }), says,
      line("floor", `M20 ${FLOOR}H780`), line("marks", marks.map((m) => `M${x(m)} ${FLOOR + 3}v10`).join("")), marks.map((m) => text(x(m), FLOOR + 38, m === 20 ? "20 m" : String(m), { class: "metre-word" })), svg("g", { transform: `translate(${FROM - 62} ${FLOOR}) scale(0.56)` }, robot().node, svg("g", { transform: "translate(68 -106)" }, puck())), beam, ghost.node, wall.node, reads, told, svg("g", { transform: `translate(${CX} ${CY})` }, turns.node, back.node)],
    update(_, { thing }, passed) {
      clock = (clock + passed * 0.25) % 1;
      const late = (shift(thing) * Math.PI) / 180;
      const angle = clock * 2 * Math.PI;
      const tip = (a, r) => `${(CX + Math.cos(a) * r).toFixed(1)} ${(CY - Math.sin(a) * r).toFixed(1)}`;
      mine.setAttribute("d", `M${CX} ${CY}L${tip(angle, R)}`);
      theirs.setAttribute("d", `M${CX} ${CY}L${tip(angle - late, R)}`);
      lag.setAttribute("d", `M${CX} ${CY}L${tip(angle - late, R * 0.62)}A${R * 0.62} ${R * 0.62} 0 ${late > Math.PI ? 1 : 0} 0 ${tip(angle, R * 0.62)}Z`);
      sent.setAttribute("d", wave(-angle));
      came.setAttribute("d", wave(late - angle));
      put(says, CX + 24, CY - R - 40, names.degreesBehind.replace("{n}", show(shift(thing), 0)));
      back.set((angle * 180) / Math.PI, ((angle - late) * 180) / Math.PI);
      const believes = byShift(shift(thing));
      wall.to(x(thing));
      ghost.to(x(believes));
      seen(ghost.node, thing > ROUND);
      beam.setAttribute("d", `M${FROM - 4} ${FLOOR - 78}H${x(thing)}`);
      reads.setAttribute("width", believes * METRE);
      put(told, FROM, 668, names.readsHere.replace("{n}", show(believes, 1)), "start");
    },
  };
}

/** A laser and an eye beside it that sees where its dot is. Above it is the strip of that eye, much enlarged: many light cells side by side, of which one is lit. With `steep` it is told instead how far the line goes along and up, outside and in the eye. */
export function triangle(names, steep = false) {
  const [X, DOT, LENS, METRE, FILM] = [190, 600, 470, 130, 90]; // DOT and LENS: y of the laser and of the eye. FILM: x of its strip
  const [LEFT, MM, STRIP, HIGH] = [190, 500, 118, 60]; // the enlarged strip
  const cells = Array.from({ length: Math.round(1.08 / EYE.cell) }, (_, n) => svg("rect", { class: "cell", x: LEFT + n * EYE.cell * MM, y: STRIP, width: EYE.cell * MM, height: HIGH }));
  const [moved, large, shifted, measured] = [line("shift"), line("shift"), said("", "end"), said()];
  const [area, inner, sight, beam, wall, side] = [svg("path", { class: "triangle outside" }), svg("path", { class: "triangle" }), line("sight"), line("beam"), barrier(420, 616), height()];
  const [inside, dot, long] = [svg("circle", { class: "spot-now", cx: FILM, r: 7 }), svg("circle", { class: "spot-now", r: 8, cy: DOT }), said()];
  const known = [0.5, 1, 2, 4].map((metres) => [line("pointer", `M${LEFT + spot(metres) * MM} ${STRIP + HIGH + 4}v12`), text(LEFT + spot(metres) * MM, STRIP + HIGH + 40, `${metres} m`, { class: "metre-word" })]);
  const tells = [[56, "pair-out", names.outside], [130, "pair-in", names.inEye]].map(([y, kind, words]) => ({ words, node: text(400, y + 36, "", { class: "beside-word on-pair" }), back: svg("rect", { class: `tells ${kind}`, x: 90, y, width: 620, height: 56, rx: 10 }) }));
  const above = steep ? tells.map(({ node, back }) => [back, node]) : [text(60, 40, names.film, { class: "beside-word", "text-anchor": "start" }), cells, text(LEFT - 14, STRIP + 40, "0", { class: "metre-word", "text-anchor": "end" }), large, measured, known];
  let at = 1;
  return {
    node: [above,
      area, inner, wall.node, beam, sight, svg("rect", { class: "film", x: FILM - 8, y: LENS - 218, width: 12, height: 234, rx: 3 }), moved, shifted, svg("rect", { class: "module-board", x: X - 76, y: DOT - 18, width: 66, height: 36, rx: 5 }), svg("ellipse", { class: "lens", cx: X, cy: LENS, rx: 8, ry: 28 }), inside, side.node, text(X + 6, LENS - 66, names.lens, { class: "beside-word", "text-anchor": "start" }), text((X + FILM) / 2, LENS + 28, "10 mm", { class: "metre-word" }), dot, text(X - 6, DOT + 46, names.laser, { class: "beside-word", "text-anchor": "end" }), long, small(steep ? names.side : names.wide, 684)],
    update(_, { room }, passed) {
      at = follow(at, room, passed * 7);
      const x = X + at * METRE;
      const up = (LENS - DOT) * ((X - FILM) / (x - X)); // how far the spot stands above the lens, drawn
      const lit = cellOf(at);
      cells.forEach((one, n) => one.classList.toggle("lit", n === lit));
      wall.to(x);
      beam.setAttribute("d", `M${X - 10} ${DOT}H${x}`);
      sight.setAttribute("d", `M${x.toFixed(1)} ${DOT}L${FILM} ${(LENS + up).toFixed(1)}`);
      area.setAttribute("d", `M${X} ${DOT}H${x.toFixed(1)}L${X} ${LENS}Z`);
      inner.setAttribute("d", `M${X} ${LENS}H${FILM}V${(LENS + up).toFixed(1)}Z`);
      dot.setAttribute("cx", x);
      inside.setAttribute("cy", LENS + up);
      moved.setAttribute("d", `M${FILM} ${LENS}V${(LENS + up).toFixed(1)}`);
      large.setAttribute("d", `M${LEFT} ${STRIP - 12}H${LEFT + spot(at) * MM}`);
      put(measured, LEFT + spot(at) * MM, STRIP - 28, `${names.shift} ${plain(spot(room), 3)} mm`, spot(at) > 0.4 ? "end" : "start");
      put(shifted, FILM - 16, LENS + up / 2 + 9, names.shift, "end");
      tells.forEach((one, n) => say(one.node, one.words.replace("{n}", n ? plain(spot(room), 3) : String(room * 100))));
      side.set(LENS, DOT, X, "5 cm");
      put(long, X + (at * METRE) / 2 + 20, DOT + 46, `${show(room, 1)} m`);
    },
  };
}

const ROOM = [[0.2, 0.2], [6.2, 0.2], [6.2, 2.4], [5.2, 2.4], [5.2, 4.4], [0.2, 4.4]]; // m: its corners
const BOX = [[2.8, 1.7], [3.7, 1.7], [3.7, 2.6], [2.8, 2.6]];
export const STANDS = { left: [1.3, 3.2], right: [4.9, 1.1] };
const sides = [ROOM, BOX].flatMap((shape) => shape.map((from, n) => [from, shape[(n + 1) % shape.length]]));

/** How far it is from a place to the nearest wall in one direction, in m. */
export function look([x, y], angle) {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  return Math.min(...sides.map(([[ax, ay], [bx, by]]) => {
    const [ex, ey] = [bx - ax, by - ay];
    const cross = dx * ey - dy * ex;
    if (Math.abs(cross) < 1e-9) return Infinity;
    const along = ((ax - x) * ey - (ay - y) * ex) / cross;
    const share = ((ax - x) * dy - (ay - y) * dx) / cross;
    return along > 0 && share >= 0 && share <= 1 ? along : Infinity;
  }));
}

/** A lidar that turns in a room: each distance becomes a dot in the direction in which it looked. What was seen from the other place stays. */
export function map(names) {
  const [LEFT, TOP, METRE, TURN] = [60, 70, 108, 2.8]; // TURN: s for one turn in the picture
  const each = SPINNER.dots / SPINNER.turns;
  const at = ([x, y]) => [LEFT + x * METRE, TOP + y * METRE];
  const outline = (shape) => `M${shape.map((one) => at(one).join(" ")).join("L")}Z`;
  const dots = Object.fromEntries(Object.entries(STANDS).map(([name, place]) => [name, Array.from({ length: each }, (_, n) => {
    const angle = (n / each) * 2 * Math.PI;
    const far = look(place, -angle);
    return at([place[0] + Math.cos(angle) * far, place[1] - Math.sin(angle) * far]).map((one) => one.toFixed(1)).join(" ");
  })]));
  const [seenDots, ray, one] = [Object.fromEntries(Object.keys(STANDS).map((name) => [name, line("map-dots")])), line("beam"), svg("g", {}, svg("circle", { class: "robot-body", r: 26 }), svg("circle", { class: "puck-head", r: 14 }))];
  const gone = { left: 0, right: 0 };
  let clock = 0;
  return {
    node: [svg("path", { class: "plan-floor", d: outline(ROOM) }), svg("path", { class: "map-box", d: outline(BOX) }), ray, Object.values(seenDots), one, small(names.turning, 610)],
    open: () => Object.assign(gone, { left: 0, right: 0 }),
    update(_, { stand }, passed) {
      clock = (clock + passed / TURN) % 1;
      gone[stand] = Math.min(each, gone[stand] + (passed / TURN) * each);
      const first = Math.floor(clock * each - gone[stand] + each * 2);
      seenDots[stand].setAttribute("d", Array.from({ length: Math.floor(gone[stand]) }, (_, n) => `M${dots[stand][(first + n) % each]}h0`).join(""));
      const [x, y] = at(STANDS[stand]);
      one.setAttribute("transform", `translate(${x} ${y})`);
      ray.setAttribute("d", `M${x} ${y}L${dots[stand][Math.floor(clock * each) % each]}`);
    },
  };
}
