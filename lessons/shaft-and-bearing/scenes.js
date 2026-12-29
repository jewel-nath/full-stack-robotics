// A shaft in its two bearings, cut open: which way the load goes, what each bearing pushes, how far the shaft swings, what warmth does, how it is bent as it turns. And bearings from their ends.

import { bar, bent } from "../drawing/bar.js";
import { cutOpen, fromEnd, onEdge, rings } from "../drawing/bearing.js";
import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance, height, turning } from "../drawing/force.js";
import { TWO, graph, papers, span } from "../drawing/papers.js";
import { BEARINGS, FIRST, FRAME, HOLDS, RUBS, WHEEL, ARM, bear, bends, gap, rolling, show, swing } from "./carry.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const at = (x, y, words, kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const small = (words, y = 676) => at(400, y, words, "note-word");
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const placed = (node, x, y, turn = 0) => svg("g", { transform: `translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}` }, node);
const shown = (node, on) => (node.style.opacity = on ? 1 : 0);
const { n608 } = BEARINGS;

/** The robot from behind on its two wheels, both on the shafts of their motors. After an answer its wheels lean, and the place that suffers is marked. */
function robot(names) {
  const [FLOOR, AXIS, HIGH] = [520, 390, 260];
  const sides = [-1, 1].map((side) => {
    const wheel = onEdge(74, HIGH);
    const turned = svg("g", {}, rect("bearing-shaft", side > 0 ? 0 : -132, -7, 132, 14), placed(wheel.node, side * 142, 0));
    return { side, wheel, turned, push: force("push"), spot: svg("circle", { class: "sore", cx: 400 + side * 120, cy: AXIS, r: 30 }) };
  });
  const [load, says] = [force("load"), said()];
  let lean = 0;
  const whole = svg("g", {}, rect("robot-body", 230, 190, 340, 130, 26), rect("robot-top", 300, 164, 200, 28, 8), rect("arm-motor", 268, 318, 24, 34), rect("arm-motor", 508, 318, 24, 34),
    sides.map(({ side, turned }) => [placed(turned, 400 + side * 120, AXIS), rect("steel", side > 0 ? 412 : 318, 358, 70, 64, 8), rect("gearbox", side > 0 ? 470 : 270, 350, 60, 80, 8)]), sides.map((one) => one.spot), load.node, says);
  return {
    node: [rect("wood pale-floor", -900, FLOOR, 2600, 24), whole, sides.map((one) => one.push.node)],
    update(_, { tried }, passed) {
      lean = follow(lean, tried ? 5 : 0, passed * 3);
      const low = (HIGH / 2) * Math.cos((lean * Math.PI) / 180) - 105 * Math.sin((lean * Math.PI) / 180); // the lowest corner of a leaning wheel, below its axis
      whole.setAttribute("transform", `translate(0 ${(HIGH / 2 - low).toFixed(1)})`);
      for (const { side, turned, wheel, push, spot } of sides) {
        turned.setAttribute("transform", `rotate(${(-side * lean).toFixed(2)})`);
        wheel.turn(0);
        push.set(400 + side * 262, FLOOR + 84, 0, -72, `${WHEEL.newtons} N`, [400 + side * 262, FLOOR + 122]);
        shown(spot, tried);
      }
      load.set(400, 200, 0, 144, `${names.weight} ${2 * WHEEL.newtons} N`, [400, 146]);
      put(says, 400, 466, tried ? names.askew : "");
    },
  };
}

/** One wheel from behind: on the shaft of its motor, or on a shaft of its own in two bearings. A dashed line runs the way of the load. */
function ways(names) {
  const [AXIS, FLOOR, X] = [330, 540, 650];
  const wheels = [onEdge(84, 420), onEdge(84, 420)];
  const block = (x) => [rect("robot-body", x - 42, 60, 84, 180), rect("robot-body", x - 42, 420, 84, 40, 8), rect("robot-body", x - 42, 236, 10, 190), rect("robot-body", x + 32, 236, 10, 190), placed(cutOpen(n608, 8.6).node, x, AXIS)];
  const plate = () => rect("robot-body", 30, 50, 560, 40, 10);
  const mark = svg("circle", { class: "sore", cx: 430, cy: AXIS, r: 40 });
  const way = (d) => [line("load-way under", d), line("load-way", d)];
  const [onMotor, onOwn] = [way(`M${X} ${FLOOR}V${AXIS}H400`), way(`M${X} ${FLOOR}V${AXIS}H512V74H330M512 ${AXIS}H352V74`)];
  const motor = svg("g", {}, plate(), rect("robot-body", 200, 80, 46, 200), rect("bearing-shaft", 400, AXIS - 10, X - 400, 20), placed(wheels[0].node, X, AXIS), rect("steel", 90, 268, 210, 124, 12), rect("gearbox", 280, 250, 150, 160, 12), onMotor, mark, at(195, 440, names.motor), at(355, 456, names.gearbox));
  const own = svg("g", {}, plate(), rect("robot-body", 66, 80, 30, 210), block(352), block(512), rect("bearing-shaft", 262, AXIS - 34, X - 262, 68, 4), placed(wheels[1].node, X, AXIS), rect("bearing-shaft", 180, AXIS - 10, 40, 20), rect("steel", 20, 284, 90, 92, 10), rect("gearbox", 104, 274, 82, 112, 10), rect("coupling", 206, AXIS - 46, 70, 92, 12), line("coupling-cuts", `M224 ${AXIS - 46}v92M241 ${AXIS - 46}v92M258 ${AXIS - 46}v92`), onOwn,
    at(100, 424, names.motor), at(240, 424, names.coupling), at(432, 506, names.bearings), at(300, 34, names.frame));
  const push = force("push");
  let gone = 0;
  return {
    node: [rect("wood pale-floor", -900, FLOOR, 2600, 24), motor, own, push.node],
    update(_, { hold }, passed) {
      gone += passed;
      shown(motor, hold === "motor");
      shown(own, hold === "own");
      wheels.forEach((one) => one.turn(gone * 60));
      for (const one of [onMotor[1], onOwn[1]]) one.setAttribute("stroke-dashoffset", (-gone * 60).toFixed(1));
      push.set(X, FLOOR + 90, 0, -80, `${names.floor} ${WHEEL.newtons} N`, [X, FLOOR + 126]);
    },
  };
}

/** A bushing or a ball bearing from its end, with a load on its shaft, and below it how hard each of the two holds back. */
function rolls(names) {
  const [X, Y, MM, LEFT, EACH] = [400, 250, 14, 300, 40]; // EACH: units for 1 N that holds back
  const ball = fromEnd(n608, MM);
  const mark = line("bearing-mark", `M0 ${-4 * MM + 6}V-14`);
  const bushing = svg("g", {}, svg("circle", { class: "bearing-ring", r: 11 * MM }), svg("circle", { class: "plastic", r: 6 * MM }), svg("circle", { class: "bearing-shaft", r: 4 * MM }), mark);
  const press = force("load");
  const rows = ["bushing", "ball"].map((name, n) => ({ name, bar: rect("rub-bar", LEFT, 482 + n * 66, 0, 40, 4), word: at(LEFT - 20, 511 + n * 66, names[name], "beside-word", "end"), says: said("", "start") }));
  const { cage, ball: spin } = rolling(n608);
  let [angle, seen] = [0, 20];
  return {
    node: [placed(ball.node, X, Y), placed(bushing, X, Y), line("gap-lines", `M${X + 26} ${Y}L${X + 170} ${Y - 146}`), press.node, at(400, 456, names.holds), rows.map(({ bar, word, says }) => [bar, word, says])],
    update(_, { inside, load }, passed) {
      angle += passed * 1.6;
      seen = follow(seen, load, passed * 7);
      shown(ball.node, inside === "ball");
      shown(bushing, inside === "bushing");
      ball.turn(angle, angle * cage, angle * spin);
      mark.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`);
      press.set(X, Y - 42, 0, 44 + seen * 0.9, names.presses.replace("{n}", load), [X + 176, Y - 140, "start"]);
      rows.forEach(({ name, bar, says }, n) => {
        const wide = RUBS[name] * seen * EACH;
        bar.setAttribute("width", Math.max(2, wide).toFixed(1));
        put(says, LEFT + wide + 16, 511 + n * 66, `${show(RUBS[name] * load, 3)} N`, "start");
      });
    },
  };
}

/** A shaft with an arm on it that lies as slanted as its bearings allow. `of(state)` says how far apart they are, and whether there is only one. */
function shaky(names, of) {
  const [X, Y, MM, TIMES] = [270, 300, 4.4, 10];
  const parts = ["inner", "outer"].map(() => svg("g", {}, rect("robot-body", -24, -130, 48, 84), rect("robot-body", -24, 46, 48, 84), cutOpen(n608, MM).node));
  const plate = rect("robot-body", 0, Y - 156, 10, 34, 8);
  const [arm, tall, says] = [svg("g", {}), height(), said("", "end", "sum-word on-stage")];
  const [shaft, stick] = [rect("bearing-shaft", 0, -17, 10, 34, 4), rect("arm-part", 30, -13, ARM.long * MM - 30, 26, 8)];
  arm.append(shaft, stick, svg("circle", { class: "spot-dot", cx: ARM.long * MM, r: 9 }));
  const [far, reach] = [distance(), distance()];
  let [apart, clock, wild] = [null, 0, 0];
  return {
    node: [plate, line("goal-line", `M${X + 40} ${Y}H790`), parts, arm, tall.node, says, far.node, reach.node, small(names.ten)],
    update(_, state, passed) {
      const { mm, one } = of(state);
      clock += passed;
      apart = apart === null ? mm : follow(apart, mm, passed * 6);
      wild = follow(wild, one ? 1 : 0, passed * 4);
      const sway = Math.sin(clock * 3);
      const room = (ARM.play * MM * TIMES) / 2;
      const tilt = Math.atan(((2 * room) / (apart * MM)) * (1 - wild) + 0.26 * wild);
      parts[0].setAttribute("transform", `translate(${(X - apart * MM).toFixed(1)} ${Y})`);
      parts[1].setAttribute("transform", `translate(${X} ${Y})`);
      parts[0].style.opacity = 1 - wild;
      const from = X - (apart * (1 - wild) + 10 * wild) * MM - 34;
      plate.setAttribute("x", from);
      plate.setAttribute("width", X - from + 34);
      shaft.setAttribute("x", from - X - 6);
      shaft.setAttribute("width", X - from + 50);
      arm.setAttribute("transform", `translate(${X} ${(Y + sway * room).toFixed(2)}) rotate(${((sway * tilt * 180) / Math.PI).toFixed(3)})`);
      const half = wild > 0.5 ? 0 : (swing(apart) * MM * TIMES) / 2;
      tall.set(Y - half, Y + half, X + ARM.long * MM + 34, "");
      put(says, X + ARM.long * MM + 48, Y - Math.max(half, wild * 120) - 24, one ? names.tips : `${show(swing(mm))} mm`, "end");
      far.set(X - apart * MM, X, Y + 196, one ? "" : `${mm} mm`);
      far.node.style.opacity = 1 - wild;
      reach.set(X, X + ARM.long * MM, Y + 196, `${ARM.long} mm`);
    },
  };
}

/** The shaft with its wheel in two bearings, and what the floor and both bearings do to it. `of(state)` gives the load, how far apart they are, `known` and `cut`. */
function pushed(names, of) {
  const [X, Y, HALF, FLOOR] = [500, 250, 150, 410]; // X: the outer bearing
  const wheel = onEdge(76, 2 * (FLOOR - Y));
  const [shaft, body] = [rect("bearing-shaft", 0, Y - 20, 10, 40, 4), svg("g")];
  const parts = ["inner", "outer"].map(() => svg("g", {}, rect("robot-body", -25, -HALF, 50, HALF - 55), rect("robot-body", -25, 55, 50, 30, 6), cutOpen(n608, 5).node));
  const plate = rect("robot-body", 0, Y - HALF - 26, 10, 34, 8);
  const [ground, hinge, ring] = [rect("wood pale-floor", -900, FLOOR, 2600, 24), svg("circle", { class: "hinge", cy: Y, r: 13 }), line("cut-line")];
  const [floor, outer, inner] = [force("push"), force("hold"), force("hold")];
  const words = [said("", "end"), said()];
  const [far, out] = [distance(), distance()];
  let apart = null;
  body.append(ground, plate, ...parts);
  const wheelAt = svg("g", {}, wheel.node);
  return {
    node: [body, shaft, wheelAt, ring, floor.node, outer.node, inner.node, words, hinge, far.node, out.node],
    update(_, state, passed) {
      const { load, mm, known, cut, scale = 5, each = 2.6 } = of(state);
      apart = apart === null ? mm : follow(apart, mm, passed * 6);
      const [innerX, wheelX] = [X - apart * scale, X + load.out * scale];
      const now = bear(apart, load);
      const goal = bear(mm, load);
      wheel.turn(0);
      wheelAt.setAttribute("transform", `translate(${wheelX} ${Y})`);
      parts[0].setAttribute("transform", `translate(${innerX.toFixed(1)} ${Y})`);
      parts[1].setAttribute("transform", `translate(${X} ${Y})`);
      plate.setAttribute("x", innerX - 24);
      plate.setAttribute("width", X - innerX + 48);
      shaft.setAttribute("x", innerX - 34);
      shaft.setAttribute("width", wheelX - innerX + 40);
      body.style.opacity = cut ? 0.16 : known ? 0.35 : 1; // the arrows are as teal as the frame
      shown(hinge, cut);
      hinge.setAttribute("cx", innerX);
      ring.setAttribute("d", cut ? `M${innerX - 46} ${Y - 32}H${wheelX - 50}V${Y - (FLOOR - Y) - 12}H${wheelX + 56}V${FLOOR + 10}H${wheelX - 50}V${Y + 32}H${innerX - 46}Z` : "");
      const tail = FLOOR + 14 + load.newtons * each;
      floor.set(wheelX, tail, 0, -load.newtons * each, `${names.floor} ${load.newtons} N`, [wheelX, tail + 34]);
      const [down, up] = known ? [now.outer * each, now.inner * each] : [0, 0];
      outer.set(X, Y - 24 - down, 0, down);
      inner.set(innerX, Y + 24 + up, 0, -up);
      put(words[0], X + 26, known ? Y - 38 - down : 50, `${names.outer} ${known ? show(goal.outer) : "?"} N`, "end");
      put(words[1], innerX, known ? Y + 58 + up : Y + 122, `${names.inner} ${known ? show(goal.inner) : "?"} N`);
      far.set(innerX, X, 572, `${mm} mm`);
      out.set(X, wheelX, 640, `${load.out} mm`);
    },
  };
}

/** Three loads on a shaft: a wheel, a turning table, and an arm on that table that wants to tip it. */
function sides(names) {
  const seat = (x, y, turn = 0, size = 6) => placed([rect("robot-body", -34, -11 * size - 34, 68, 34), rect("robot-body", -34, 11 * size, 68, 34), cutOpen(n608, size).node], x, y, turn);
  const wheel = onEdge(84, 330);
  const across = svg("g", {}, rect("wood pale-floor", -900, 455, 2600, 24), rect("robot-body", 146, 124, 338, 36, 8), seat(200, 290), seat(430, 290), rect("robot-body", 166, 150, 68, 50), rect("robot-body", 396, 150, 68, 50), rect("bearing-shaft", 140, 266, 470, 48, 4), placed(wheel.node, 610, 290));
  const stand = () => [rect("robot-body", 250, 580, 300, 44, 10), rect("robot-body", 300, 500, 34, 90), rect("robot-body", 466, 500, 34, 90), seat(400, 480, 90)];
  const post = () => [rect("bearing-shaft", 376, 330, 48, 210, 4), rect("bearing-shaft", 366, 440, 68, 18, 3)]; // it rests on the inner ring with a step
  const plate = () => rect("wood", 180, 300, 440, 32, 8);
  const jar = [rect("arm-motor", 340, 190, 120, 110, 10)];
  const along = svg("g", {}, stand(), post(), plate(), jar);
  const leaning = svg("g", {}, post(), rect("wood", 260, 300, 280, 32, 8), rect("arm-part", 380, 170, 40, 132, 8), rect("arm-part", 380, 150, 330, 38, 12), rect("arm-motor", 660, 186, 60, 64, 6));
  const over = svg("g", {}, stand(), leaning);
  const [push, turn, says] = [force("push"), turning("load", 110), said()];
  const weight = arrow("load");
  let clock = 0;
  return {
    node: [across, along, over, push.node, weight.node, placed(turn.node, 400, 470), says],
    update(_, { side }, passed) {
      clock += passed;
      shown(across, side === "wheel");
      shown(along, side === "table");
      shown(over, side === "crane");
      wheel.turn(clock * 60);
      const lean = 3 - 3 * Math.cos(clock * 2.4);
      leaning.setAttribute("transform", `rotate(${side === "crane" ? lean.toFixed(2) : 0} 400 480)`);
      const turned = ((lean * Math.PI) / 180);
      const [x, y] = [400 + 290 * Math.cos(turned) + 230 * Math.sin(turned), 480 + 290 * Math.sin(turned) - 230 * Math.cos(turned)];
      push.set(610, 560, 0, side === "wheel" ? -92 : 0);
      if (side === "wheel") weight.set(0, 0, 0, 0);
      else if (side === "table") weight.set(400, 200, 0, 190);
      else weight.set(x, y, 0, 130);
      turn.set(...(side === "crane" ? [60, -10] : [0, 0]));
      put(says, 400, side === "wheel" ? 640 : 668, side === "wheel" ? names.across : side === "table" ? names.along : names.over);
    },
  };
}

/** A printed frame that grows more than the shaft in it. Both bearings are held in their seats, or one of them can slide. */
function warmed(names, of) {
  const [X, Y, MM, TIMES, BIG] = [170, 270, 5.5, 60, 8];
  const [half, tall, ring] = [(n608.wide / 2) * BIG, (n608.outside / 2) * BIG, 12]; // half its width, its radius, and how far a lug reaches down over its ring
  const two = [0, 1].map(() => cutOpen(n608, BIG));
  const frame = line("bar-body plastic");
  const places = two.map((one) => svg("g", {}, one.node));
  const [says, below] = [[said(), said()], distance()];
  const right = X + FRAME * MM;
  let seen = 0;
  return {
    node: [frame, places, rect("bearing-shaft", X - 80, Y - 32, right - X + 160, 64, 4), [X, right].map((x) => [-1, 1].map((side) => rect("bearing-shaft", x + side * (half + 8) - 8, Y - 42, 16, 84, 2))), says, below.node, small(names.sixty)],
    update(_, state, passed) {
      const { fit, warmer } = of(state);
      seen = follow(seen, gap(warmer) * MM * TIMES, passed * 6);
      const both = fit === "both";
      const [left, far] = both ? [-seen / 2, seen / 2] : [0, seen];
      places[0].setAttribute("transform", `translate(${X} ${Y})`);
      places[1].setAttribute("transform", `translate(${right} ${Y})`);
      two[0].slide(both ? left : 0);
      two[1].slide(both ? far : 0);
      two.forEach((one) => one.squeezed(both && seen > 4));
      frame.setAttribute("d", [-1, 1].map((side) => {
        const [near, lug, deep] = [Y + side * tall, Y + side * (tall - ring), Y + side * (tall + 54)];
        const seat = (x, held) => [x - half, x + half].map((edge, n) => (held ? (n ? `V${lug}h16V${near}` : `H${edge - 16}V${lug}h16V${near}`) : "")).join(`H${x + half}`);
        return `M${X + left - 90} ${deep}V${near}${seat(X + left, true)}${seat(right + far, both)}H${right + far + 90}V${deep}Z`;
      }).join(""));
      const tight = both && seen > 4;
      put(says[0], tight ? (X + right) / 2 : X, Y + tall + 96, tight ? names.squeezed : names.kept);
      put(says[1], right, Y + tall + 96, tight ? "" : both ? names.kept : names.slides);
      below.set(X + left, right + far, Y + tall + 170, warmer ? `${FRAME} mm + ${show(gap(warmer), 2)} mm` : `${FRAME} mm`);
    },
  };
}

/** A shaft that is always bent up while it turns: a dot on it is pulled below and pressed above, and a pencil draws the stress there. */
function bending(names) {
  const [X, Y, LONG, TURN, COUNT] = [330, 170, 330, 1.8, 3]; // TURN: seconds for one
  const [across, up] = [{ from: 0, to: COUNT, marks: [0, 1, 2, 3], squares: span(0, COUNT, 6), name: names.turns }, { from: -250, to: 250, marks: [-HOLDS, 0, HOLDS], show, name: names.stress }];
  const [paper] = papers([TWO[1]], across, [up]);
  const limits = line("goal-line", [HOLDS, -HOLDS].map((mpa) => `M${paper.x(0)} ${paper.y(mpa)}H${paper.x(COUNT)}`).join(""));
  const wheel = onEdge(70, 250);
  const [wheelAt, shaft, dot, says] = [svg("g", {}, wheel.node), line("bearing-shaft"), svg("circle", { class: "spot-dot", r: 12 }), said("", "middle")];
  const holders = [130, 290].map((x) => rect("robot-body", x - 24, 60, 48, 220, 8));
  const push = arrow("push");
  const slots = [130, 290].map((x) => rect("bearing-ring", x - 24, 0, 48, 0));
  let [thick, drawn, curve] = [3, null, null];
  const lines = svg("g");
  return {
    long: COUNT * TURN,
    node: [rect("robot-body", 106, 36, 208, 34, 8), holders, slots, shaft, dot, wheelAt, push.node, says, at(436, 40, names.bent, "note-word"), paper.node, limits, lines],
    update(time, state, passed) {
      thick = follow(thick, state.thick, passed * 6);
      const high = thick * 8;
      const lean = 0.16 * (3 / thick) ** 2;
      const middle = [[60, Y], ...bent(LONG, (share) => -lean * (1 - (1 - share) ** 2), { x: X - 20, y: Y })];
      const own = bar({ high });
      own.set(middle);
      shaft.setAttribute("d", own.body.getAttribute("d"));
      slots.forEach((one) => Object.entries({ y: Y - high / 2 - 12, height: high + 24 }).forEach(([name, value]) => one.setAttribute(name, value)));
      const [x, y] = middle.at(-1);
      wheelAt.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((-lean * 180) / Math.PI).toFixed(2)})`);
      wheel.turn(-time * 80);
      push.set(x + 125 * Math.sin(lean), y + 125 * Math.cos(lean) + 76, 0, -70);
      const turns = time / TURN;
      const angle = turns * 2 * Math.PI;
      dot.setAttribute("transform", `translate(${X + 14} ${(Y + (Math.cos(angle) * high) / 2).toFixed(1)})`);
      dot.style.opacity = Math.sin(angle) < -0.05 ? 0.35 : 1; // behind the shaft
      const stress = Math.cos(angle);
      put(says, X + 74, Y + (stress > 0 ? high / 2 + 46 : -high / 2 - 26), Math.abs(stress) < 0.35 ? "" : stress > 0 ? names.pulled : names.pressed);
      if (drawn !== state.thick) {
        drawn = state.thick;
        curve = graph(paper, span(0, COUNT, 120).map((n) => [n, bends(state.thick) * Math.cos(n * 2 * Math.PI)]), { filled: true });
        lines.replaceChildren(curve.node);
      }
      curve.to(Math.max(0.01, turns));
    },
  };
}

/** A line with two ends beside a thing, and its name and size to the right of it. */
function size(name) {
  const [path, words] = [svg("path"), [text(0, 0, name, { class: "note-word", "text-anchor": "start" }), text(0, 0, "", { class: "distance-words", "text-anchor": "start" })]];
  return {
    node: svg("g", { class: "distance" }, path, words),
    set(from, to, x, mm) {
      path.setAttribute("d", `M${x - 9} ${from}H${x + 9}M${x - 9} ${to}H${x + 9}M${x} ${from}V${to}`);
      words.forEach((one, n) => put(one, x + 18, (from + to) / 2 - 14 + n * 46, n ? `${mm} mm` : name, "start"));
    },
  };
}

/** The name of a bearing with the digits that count, the bearing from its end, and cut open with its three sizes. */
function named(names) {
  const [Y, MM] = [370, 11];
  const all = Object.values(BEARINGS).map((one) => {
    const [front, cut] = [fromEnd(one, MM, { shaft: false }), cutOpen(one, MM)];
    const [hole, outside, wide] = [size(names.hole), size(names.outside), distance()];
    const last = one.name.length - (one.name.length === 3 ? 1 : 2);
    const [digits, x] = [[...one.name], 400 - (one.name.length * 48) / 2];
    front.turn(0, 0.2, 0);
    const radius = (one.outside / 2) * MM;
    hole.set(Y - (one.hole / 2) * MM, Y + (one.hole / 2) * MM, 200 + radius + 34, one.hole);
    outside.set(Y - radius, Y + radius, 560 + (one.wide / 2) * MM + 40, one.outside);
    wide.set(560 - (one.wide / 2) * MM, 560 + (one.wide / 2) * MM, Y + radius + 78, `${names.wide} ${one.wide} mm`);
    return { one, node: svg("g", {}, rect("lit-box", x + last * 48 - 4, 62, (digits.length - last) * 48 + 8, 84, 10), digits.map((digit, n) => at(x + 24 + n * 48, 126, digit, "bearing-name")), placed(front.node, 200, Y), placed(cut.node, 560, Y), line("level-with", `M200 ${Y - (one.hole / 2) * MM}H${200 + radius + 24}M200 ${Y + (one.hole / 2) * MM}H${200 + radius + 24}`), hole.node, outside.node, wide.node) };
  });
  return { node: all.map((one) => one.node), update(_, { which }) { all.forEach(({ one, node }) => shown(node, one === BEARINGS[which])); } };
}

/** A bearing on its way into a printed seat, pressed on its outer or on its inner ring. */
function seated(names) {
  const [X, MM, TOP, GAP] = [400, 13, 400, 5]; // TOP: the upper side of the printed part
  const one = cutOpen(n608, MM);
  const [half, wide] = [(n608.wide / 2) * MM, (n608.outside / 2) * MM];
  const part = line("bar-body plastic", `M130 ${TOP}H${X - wide - GAP}V${TOP + 2 * half}H${X - wide + 34}V610H130ZM670 ${TOP}H${X + wide + GAP}V${TOP + 2 * half}H${X + wide - 34}V610H670Z`);
  const [moving, tool, press, says] = [svg("g"), line("steel"), [arrow("own"), arrow("own")], said()];
  const spot = placed(one.node, 0, 0, 90);
  moving.append(tool, spot);
  return {
    long: 2.6,
    node: [part, moving, press.map((own) => own.node), says, line("gap-lines", `M215 514L${X - wide - GAP - 2} ${TOP + 60}M${X - 60} 548L${X - wide + 30} ${TOP + 2 * half + 6}M${X + 60} 548L${X + wide - 30} ${TOP + 2 * half + 6}`), at(195, 540, names.seat, "beside-word on-paper"), at(X, 572, names.shoulder)],
    update(time, { press: where }) {
      const outer = where === "outer";
      const down = Math.min(1, time / 1.8);
      const y = TOP - half - 110 + (110 + 2 * half) * down * down;
      moving.setAttribute("transform", `translate(${X} ${y.toFixed(1)})`);
      const edges = rings(n608);
      const [from, to] = outer ? [edges.outer + 0.2, n608.outside / 2 - 0.2] : [n608.hole / 2 + 0.2, edges.inner - 0.2];
      tool.setAttribute("d", [-1, 1].map((side) => `M${side * from * MM} ${-half - 2}V${-half - 92}H${side * to * MM}V${-half - 2}Z`).join("") + `M${-to * MM} ${-half - 92}H${to * MM}V${-half - 116}H${-to * MM}Z`);
      const pressing = down > 0.45 && time < 2.4;
      one.squeezed(!outer && down > 0.45);
      press.forEach((own, n) => own.set(X + (n ? 1 : -1) * from * MM * 0.8, y - half - 196, 0, pressing ? 76 : 0));
      put(says, X, 60, down < 0.45 ? "" : outer ? names.good : names.dents);
    },
  };
}

/** Three bearings with their names. Only when the right one is found, the size of their holes is told. */
function choice(names) {
  const all = [["6010", { hole: 50, outside: 80, ball: 8.7, balls: 13 }], ["6000-2RS", { hole: 10, outside: 26, ball: 4.76, balls: 7 }], ["626-ZZ", { hole: 6, outside: 19, ball: 3.5, balls: 7 }]];
  const X = [185, 465, 670];
  const told = all.map(([, { hole }], n) => at(X[n], 570, `${hole} mm`, "sum-word on-stage"));
  return {
    node: [at(400, 80, names.which), all.map(([name, one], n) => {
      const front = fromEnd(one, 4, { shaft: false });
      front.turn(0, 0.2, 0);
      const { middle } = rings(one);
      const cover = name.includes("-") ? svg("circle", { class: name.endsWith("ZZ") ? "cover" : "cover rubber", r: middle * 4, "stroke-width": one.ball * 4.4 }) : [];
      return [placed([front.node, cover].flat(), X[n], 300), at(X[n], 520, name)];
    }), told],
    update(_, { told: known }) { told.forEach((one) => shown(one, known)); },
  };
}

export const SCENES = {
  "learn-0": robot,
  "learn-1": ways,
  "learn-2": rolls,
  "learn-3": (names) => shaky(names, ({ spread, count }) => ({ mm: spread, one: count === "one" })),
  "learn-4": (names) => pushed(names, ({ tried }) => ({ load: WHEEL, mm: WHEEL.apart, known: tried })),
  "learn-5": (names) => pushed(names, ({ apart }) => ({ load: WHEEL, mm: apart, known: true, cut: true })),
  "learn-6": sides,
  "learn-7": (names) => warmed(names, (state) => state),
  "learn-8": bending,
  "learn-9": named,
  "learn-10": seated,
  "practice-0": (names) => pushed(names, ({ told }) => ({ load: FIRST, mm: FIRST.apart, known: told, cut: told, scale: 6, each: 6 })),
  "practice-1": (names) => shaky(names, ({ told }) => ({ mm: told ? 40 : 10 })),
  "practice-2": (names) => warmed(names, ({ told, tried }) => ({ fit: told ? "free" : "both", warmer: tried ? 30 : 0 })),
  "practice-3": choice,
};
