// The pictures of Learn and Practice, one for each screen. All lines of a returning current that stand in returns.js are computed; those of screens 6, 7, 9 and 10 are drawn by hand.

import { board } from "../drawing/board.js";
import { draggable } from "../drawing/drag.js";
import { Flow, follow, put, say, svg, text } from "../drawing/draw.js";
import { DESIGN, DIVE } from "../drawing/motor-switch.js";
import { BOARD, NEIGHBOUR, PLACES, SLOT, STRAIGHT, U } from "./cases.js";
import { ACROSS, CURVED, LIFTED, SLOTTED, WAYS, cheaper, costs, lift, more } from "./return.js";
import { Returning, copper, edge, gap, part, trace } from "./sheets.js";

const MM = 6.4; // units for a mm of the board
const [X, Y] = [80, 60]; // its corner
const PACE = 95; // units a bead goes in a second
const word = (x, y, words = "", name = "stage-word", anchor = "middle") => text(x, y, words, { class: name, "text-anchor": anchor });
const see = (one, on) => (one.style.display = on ? "" : "none");
const placed = (x, y, size, ...inside) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, inside);
const at = ([x, y]) => [x * MM, y * MM];

/** The board with its trace, the source and the load at its ends, and the lines on which the current comes back. */
function carrying(places, [source, load], { slot = false, wide = 116 } = {}) {
  const own = trace(places, MM);
  const back = new Returning(MM / 10);
  const flow = new Flow();
  flow.along(own.d);
  const cut = gap(SLOT.x * MM, 0, SLOT.wide * MM);
  const ends = [places[0], places.at(-1)].map(at);
  return {
    back, cut,
    node: svg("g", {}, copper(BOARD.wide, BOARD.high, MM), slot ? cut.node : [], back.node, own.node, flow.node, part(...ends[0], source, wide), part(...ends[1], load, wide)),
    move(units) {
      flow.move(units);
      back.move(units);
    },
  };
}

/** 1: a battery and a resistor. Where the current comes back is asked first. */
function first(names) {
  const own = carrying(U, [names.battery, names.resistor]);
  const hidden = word(BOARD.wide * 0.5 * MM, BOARD.high * 0.55 * MM, "?", "hidden-word");
  own.back.draw(CURVED[0].lines);
  return {
    node: [svg("g", { transform: `translate(${X} ${Y})` }, own.node, hidden), edge(X + 170, 612, 300, names)],
    update(_, { tried }, passed) {
      see(own.back.node, tried);
      see(hidden, !tried);
      own.move(PACE * passed);
    },
  };
}

/** 2: the same at so many swings a second. In truth the beads swing to and fro; here they run as in one half of a swing. */
function faster(names) {
  const own = carrying(U, [names.source, names.resistor]);
  const [big, share] = [word(400, 40, "", "big-word"), word(400, 640, "", "big-word")];
  const bar = svg("rect", { class: "share-under", x: 150, y: 656, height: 22 });
  return {
    node: [svg("g", { transform: `translate(${X} ${Y})` }, own.node), big, share, svg("rect", { class: "share-all", x: 150, y: 656, width: 500, height: 22 }), bar],
    update(_, { quick }, passed) {
      const now = CURVED[quick];
      own.back.draw(now.lines, passed * 7);
      this.wide = follow(this.wide ?? now.under, now.under, passed * 7);
      bar.setAttribute("width", (500 * this.wide).toFixed(1));
      say(big, names.hertz[quick]);
      say(share, names.share.replace("{n}", Math.round(now.under * 100)));
      own.move(PACE * passed);
    },
  };
}

const [HALF, LEFT, SCALE] = [3.3, [44, 426], 11]; // units for a mm of the small boards, their corners, units for a mV
/** 3: the two ways beside each other, the loop of each, and what 1 A costs on it. */
function ways(names) {
  const both = ["straight", "under"].map((name, n) => {
    const own = trace(U, HALF);
    const back = new Returning(HALF / 10);
    back.draw(name === "straight" ? CURVED[0].lines : CURVED.at(-1).lines);
    const area = name === "straight" ? `M${U.map((one) => one.map((mm) => mm * HALF).join(" ")).join("L")}Z` : `M${[[10, 7.5], [92.5, 7.5], [92.5, 72.5], [10, 72.5], [10, 67.5], [87.5, 67.5], [87.5, 12.5], [10, 12.5]].map((one) => one.map((mm) => mm * HALF).join(" ")).join("L")}Z`;
    const bars = ["byR", "byL"].map((kind, row) => ({ kind, bar: svg("rect", { class: `cost ${kind}`, x: LEFT[n] + 46, y: 444 + row * 78, height: 46 }), name: word(LEFT[n] + 34, 476 + row * 78, kind === "byR" ? "R" : "L", "cost-word", "end"), says: word(0, 0, "", "cost-word", "start") }));
    const frame = svg("rect", { class: "wins", x: LEFT[n] - 14, y: 424, width: 358, height: 164, rx: 12 });
    return { name, back, bars, frame, node: [svg("g", { transform: `translate(${LEFT[n]} 92)` }, copper(BOARD.wide, BOARD.high, HALF), svg("path", { class: "loop-between", d: area }), back.node, own.node), word(LEFT[n] + 165, 74, names[name]), frame, bars.map((one) => [one.bar, one.name, one.says])] };
  });
  const [title, winner] = [word(400, 404, names.costs), word(400, 638, "", "big-word")];
  return {
    node: [both.map((one) => one.node), title, winner],
    update(_, { kilo }, passed) {
      for (const { name, back, bars, frame } of both) {
        const now = costs(WAYS[name], kilo);
        for (const one of bars) {
          one.wide = follow(one.wide ?? now[one.kind], now[one.kind], passed * 7);
          const long = Math.min(26, one.wide) * SCALE * 0.92;
          one.bar.setAttribute("width", Math.max(2, long).toFixed(1));
          put(one.says, long > 210 ? 0 : Number(one.bar.getAttribute("x")) + long + 10, Number(one.bar.getAttribute("y")) + 32, `${Number(now[one.kind].toPrecision(2))} mV`, "start");
          if (long > 210) put(one.says, Number(one.bar.getAttribute("x")) + long - 10, Number(one.bar.getAttribute("y")) + 32, `${Number(now[one.kind].toPrecision(2))} mV`, "end");
          one.says.classList.toggle("on-bar", long > 210);
        }
        frame.classList.toggle("chosen", cheaper(kilo) === name);
        back.move(PACE * 0.6 * passed);
      }
      say(winner, names.wins[cheaper(kilo)]);
    },
  };
}

/** 4: a slot that the learner pulls in from the upper edge. */
function slot(names, state) {
  const own = carrying(STRAIGHT, [names.source, names.chip], { slot: true });
  const grip = svg("circle", { class: "pull-grip", r: 34, cx: (SLOT.x + SLOT.wide / 2) * MM });
  const rings = [svg("circle", { class: "pull-ring pull-edge", r: 19 }), svg("circle", { class: "pull-ring", r: 19 })];
  const holder = svg("g", { transform: `translate(${X} ${Y})` }, own.node, rings, grip);
  const says = word(400, 640, "", "big-word");
  draggable({ node: holder, grip, to: (_, y) => state.pull(y / MM), by: (_, down) => state.pull(state.slot + down * SLOT.step) });
  let long = 0;
  return {
    node: [holder, says],
    update(_, { slot: goal }, passed) {
      long = follow(long, goal, passed * 10);
      own.cut.size(long * MM);
      own.back.draw(SLOTTED[Math.round(goal / SLOT.step)].lines, passed * 9);
      for (const one of [...rings, grip]) {
        one.setAttribute("cx", (SLOT.x + SLOT.wide / 2) * MM);
        one.setAttribute("cy", Math.max(8, long * MM));
      }
      say(says, names.adds.replace("{n}", more(goal).toFixed(1)));
      own.move(PACE * passed);
    },
  };
}

const [RISE, HOLD, ALL] = [1.2, 2, 6.4]; // s in the picture: the current is switched on, stays, is switched off, stays off. In truth it rises in 50 ns
/** 5: what the slot costs whenever the current is switched. */
function bounce(names) {
  const own = carrying(STRAIGHT, [names.source, names.motor], { slot: true });
  const second = trace(NEIGHBOUR, MM, "second");
  const [left, right] = [word(SLOT.x * MM - 80, 20 * MM, "0 V", "volt-word"), word(SLOT.x * MM + 98, 20 * MM, "", "volt-word")];
  const [amps, volts] = [svg("path", { class: "beat-line" }), svg("path", { class: "beat-line spike" })];
  const dot = svg("path", { class: "now-line" });
  const [from, wide, low, base] = [220, 500, 596, 660];
  const x = (time) => from + (time / ALL) * wide;
  const share = (time) => (time < 0.4 ? 0 : time < 0.4 + RISE ? (time - 0.4) / RISE : time < 0.4 + RISE + HOLD ? 1 : Math.max(0, 1 - (time - 0.4 - RISE - HOLD) / RISE));
  const push = (time) => (time > 0.4 && time < 0.4 + RISE ? 1 : time > 0.4 + RISE + HOLD && time < 0.4 + 2 * RISE + HOLD ? -1 : 0);
  return {
    long: ALL,
    node: [placed(X + 26, 22, 0.92, own.node, second.node, left, right), amps, volts, dot, word(from - 14, low + 2, names.amps, "beat-word", "end"), word(from - 14, base + 9, names.across, "beat-word", "end")],
    update(time, { whole }, passed) {
      const long = whole ? 0 : 60;
      own.cut.size(long * MM);
      own.back.draw(SLOTTED[long / SLOT.step].lines);
      const goes = push(time);
      const high = whole ? 0 : 26;
      const times = Array.from({ length: 129 }, (_, n) => (n * ALL) / 128);
      amps.setAttribute("d", `M${times.map((one) => `${x(one).toFixed(1)} ${(low - 34 * share(one)).toFixed(1)}`).join("L")}`);
      volts.setAttribute("d", `M${times.map((one) => `${x(one).toFixed(1)} ${base - high * push(one)}`).join("L")}`);
      dot.setAttribute("d", `M${x(time)} ${low - 44}V${base + 32}`);
      say(right, whole && goes ? "≈ 0 V" : `${goes ? (goes * ACROSS).toFixed(3).replace("-", "−") : "0"} V`);
      right.classList.toggle("jumps", Boolean(goes) && !whole);
      own.move(PACE * share(time) * passed);
    },
  };
}

const ZOOM = 27; // units for a mm of the close view
const HOLE = 1.3; // mm: a via of 0.7 mm with 0.3 mm of nothing round it, as on our board
const COUNT = 8;
/** 6: slots that nobody drew. */
function hidden(names) {
  const middle = 400;
  const spaced = (step) => Array.from({ length: COUNT }, (_, n) => 330 + (n - (COUNT - 1) / 2) * step * ZOOM);
  const row = (step) => svg("g", {}, spaced(step).map((y) => svg("circle", { class: "sheet-gap", cx: middle, cy: y, r: (HOLE / 2) * ZOOM })), spaced(step).map((y) => [svg("circle", { class: "via-ring", cx: middle, cy: y, r: 0.35 * ZOOM }), svg("circle", { class: "via-hole", cx: middle, cy: y, r: 0.15 * ZOOM })]));
  const line = (points) => points.flat().map((one) => one * 10);
  const even = (turns) => Array.from({ length: 6 }, (_, n) => { // round the ends of the row, or straight through between two vias
    const from = 330 + (n - 2.5) * 13;
    return line(Array.from({ length: 41 }, (_, i) => {
      const u = -1 + i / 20;
      return [middle + u * 330, turns(n, from, u)];
    }));
  });
  const near = (u, width) => Math.exp(-((u / width) ** 2));
  const views = {
    row: { back: even((n, from, u) => from + (n < 3 ? -1 : 1) * (150 + 14 * (n < 3 ? 2 - n : n - 3) - 13 * Math.abs(n - 2.5)) * near(u, 0.42)), group: row(1) },
    apart: { back: even((n, from, u) => from + (330 + [-67.5, -67.5, 0, 0, 67.5, 67.5][n] + (n % 2 ? 7 : -7) - from) * near(u, 0.3)), group: row(2.5) },
  };
  const back = new Returning(0.1, 6);
  const flow = new Flow();
  const over = svg("path", { class: "trace-line", d: "M70 330H730" });
  const outside = svg("path", { class: "trace-edge", d: "M70 330H730" });
  flow.along("M730 330H70");
  const close = svg("g", {}, svg("rect", { class: "sheet-copper", x: 60, y: 40, width: 680, height: 570, rx: 6 }), views.row.group, views.apart.group, back.node, outside, over, flow.node);
  const ours = board(DESIGN, { mm: 17.5 });
  const [px, py] = [DIVE.x, (DIVE.from + DIVE.to) / 2];
  const below = svg("g", { transform: "translate(50 50)" }, ours.node, svg("ellipse", { class: "look-ring", cx: px * 17.5, cy: py * 17.5, rx: 44, ry: 84 }));
  ours.show({ turned: 1, net: "SIGNAL" });
  const says = word(400, 655);
  return {
    node: [close, below, says],
    update(_, { sort }, passed) {
      const dive = sort === "dive";
      see(close, !dive);
      see(below, dive);
      say(says, names.sorts[sort]);
      if (dive) return;
      for (const [name, one] of Object.entries(views)) see(one.group, name === sort);
      back.draw(views[sort].back, passed * 8);
      back.move(PACE * passed);
      flow.move(PACE * passed);
    },
  };
}

const smooth = (points) => { // the same way in many small steps
  const all = Array.from({ length: 41 }, (_, n) => (n / 40) * (points.length - 1));
  return all.flatMap((t) => {
    const [i, f] = [Math.min(points.length - 2, Math.floor(t)), Math.min(1, t - Math.min(points.length - 2, Math.floor(t)))];
    return [0, 1].map((axis) => {
      const [p, a, b, q] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]].map((one) => one[axis]);
      return 10 * (0.5 * (2 * a + (b - p) * f + (2 * p - 5 * a + 4 * b - q) * f * f + (3 * a - p - 3 * b + q) * f ** 3));
    });
  });
};

/** 7: a trace that changes its side in the middle. There is ground on both sides, and the current has to come from the upper one to the lower one. */
function changing(names) {
  const [LINE, HERE] = [230, 400]; // y of the trace, x of its via
  const vias = { near: [HERE, LINE + 56], far: [250, 500] };
  const over = trace([[120, LINE], [HERE, LINE]], 1);
  const under = trace([[HERE, LINE], [680, LINE]], 1, "below");
  const flow = new Flow();
  flow.along(`M120 ${LINE}H680`);
  const ring = ([x, y]) => svg("g", {}, svg("circle", { class: "via-ring", cx: x, cy: y, r: 13 }), svg("circle", { class: "via-hole", cx: x, cy: y, r: 6 }));
  const [near, far] = [ring(vias.near), ring(vias.far)];
  const back = new Returning(0.1, 4);
  const ways = Object.fromEntries(Object.entries(vias).map(([name, [x, y]]) => [name, [-24, -12, 12, 24].map((off) => { // out in the ground above, down, and home in the one below
    const middle = name === "near" ? [] : [[(HERE + x) / 2 + 24, (LINE + y) / 2]];
    const home = name === "near" ? [] : [[(HERE + x) / 2 - 24, (LINE + y) / 2]];
    return smooth([[640, LINE + off], [HERE + 90, LINE + off], [HERE + 26, LINE + 26 + off / 3], ...middle, [x, y], ...home, [HERE - 40, LINE + 26 + off / 3], [HERE - 110, LINE + off], [160, LINE + off]]);
  })]));
  const says = word(400, 640);
  return {
    node: [svg("rect", { class: "sheet-copper", x: 60, y: 60, width: 680, height: 510, rx: 6 }), back.node, under.node, over.node, ring([HERE, LINE]), flow.node, near, far, word(250, LINE - 48, names.on_top, "on-copper"), word(550, LINE - 48, names.on_under, "on-copper"), part(120, LINE, names.source), part(680, LINE, names.chip, 100), says],
    update(_, { beside }, passed) {
      see(near, beside);
      back.draw(ways[beside ? "near" : "far"], passed * 9);
      back.move(PACE * passed);
      flow.move(PACE * passed);
      say(says, names[beside ? "via_beside" : "via_far"]);
    },
  };
}

/** 8: a motor's current on its way to the battery, and a sensor that can be put anywhere. */
function sharing(names, state) {
  const back = new Returning(MM / 10);
  back.draw(LIFTED.lines);
  const [motor, battery, brain] = [PLACES.motor, PLACES.battery, PLACES.brain].map(at);
  const wire = svg("path", { class: "sensor-wire" });
  const sensor = part(0, 0, names.sensor, 104);
  const grip = svg("rect", { class: "pull-grip", x: -60, y: -34, width: 120, height: 68 });
  sensor.append(grip);
  sensor.classList.add("movable");
  const one = svg("g", { class: "one-square", transform: `translate(${46 * MM} ${33 * MM})` }, svg("rect", { width: 84, height: 84 }), text(42, -12, names.square, { class: "on-copper" }));
  const holder = svg("g", { transform: `translate(${X} ${Y})` }, copper(BOARD.wide, BOARD.high, MM), one, back.node, wire, part(...brain, names.brain, 96), part(battery[0] + 22, battery[1], names.battery, 104), part(motor[0] - 16, motor[1], names.motor, 104), sensor);
  draggable({ node: holder, grip, to: (x, y) => state.carry(x / MM, y / MM), by: (right, down) => state.carry(state.sensor[0] + 5 * right, state.sensor[1] + 5 * down) });
  const says = word(400, 640, "", "big-word");
  const now = [...at(state.sensor)];
  return {
    node: [holder, says],
    update(_, { sensor: goal }, passed) {
      at(goal).forEach((where, axis) => (now[axis] = follow(now[axis], where, passed * 16)));
      sensor.setAttribute("transform", `translate(${now[0].toFixed(1)} ${now[1].toFixed(1)})`);
      wire.setAttribute("d", `M${now.map((v) => v.toFixed(1)).join(" ")}L${brain.join(" ")}`);
      say(says, names.lifted.replace("{n}", Math.abs(lift(goal)).toFixed(2)));
      back.move(PACE * passed);
    },
  };
}

const HAND = { // ways drawn by hand
  motor: (n) => [[640, 400 + n * 6], [600, 440 + n * 12], [540, 480 + n * 12], [500, 500 + n * 6]],
  sensor: [[640, 170], [560, 188], [240, 188], [160, 170]],
  round: [[640, 170], [560, 200], [425, 330], [404, 505], [396, 505], [330, 330], [250, 210], [160, 170]],
};
/** 9: one ground or two. */
function halves(names) {
  const [ours, motor] = [new Returning(0.1, 1), new Returning(0.1, 3)];
  motor.draw([0, 1, 2].map((n) => smooth(HAND.motor(n - 1))));
  const cut = svg("path", { class: "sheet-gap", d: "" });
  const bridge = svg("rect", { class: "sheet-copper plain", x: 389, y: 128, width: 22, height: 84 });
  const wire = { d: "M160 170H640" };
  const flow = new Flow();
  flow.along(wire.d);
  const loop = svg("path", { class: "loop-between" });
  const says = word(400, 640);
  return {
    node: [svg("rect", { class: "sheet-copper", x: 60, y: 50, width: 680, height: 520, rx: 6 }), cut, bridge, loop, motor.node, ours.node, svg("g", { class: "trace" }, svg("path", { class: "trace-edge", d: wire.d }), svg("path", { class: "trace-line", d: wire.d })), flow.node,
      part(160, 170, names.sensor), part(640, 170, names.brain), part(500, 512, names.battery, 112), part(640, 400, names.motor), says],
    update(_, { ground }, passed) {
      const split = ground === "cut" || ground === "bridge";
      cut.setAttribute("d", split ? `M392 50H408V${ground === "cut" ? 486 : 570}H392Z` : "");
      see(bridge, ground === "bridge");
      const way = HAND[ground === "cut" ? "round" : "sensor"];
      this.ways ??= { round: smooth(HAND.round), sensor: smooth(HAND.sensor) };
      ours.draw([way === HAND.round ? this.ways.round : this.ways.sensor]);
      loop.setAttribute("d", ground === "cut" ? "M160 170L250 210L330 330L396 505H404L425 330L560 200L640 170Z" : "");
      say(says, names.grounds[ground] ?? "");
      for (const one of [ours, motor]) one.move(PACE * passed);
      flow.move(PACE * passed);
    },
  };
}

const WIRES = 9;
/** 10: a flat cable from its end, with one ground or many, and a twisted pair. */
function cabled(names) {
  const x = (n) => 112 + n * 72;
  const wires = Array.from({ length: WIRES }, (_, n) => ({ ring: svg("circle", { class: "core-ring", cx: x(n), cy: 290, r: 31 }), core: svg("circle", { cx: x(n), cy: 290, r: 17 }), letter: word(x(n), 358, "", "wire-word") }));
  const [loop, says] = [svg("path", { class: "loop-between" }), word(400, 492, "", "big-word")];
  const flat = svg("g", {}, svg("rect", { class: "cable-coat", x: 76, y: 254, width: 648, height: 72, rx: 36 }), loop, wires.map((one) => [one.ring, one.core, one.letter]));
  const wave = (sign) => `M90 250${Array.from({ length: 6 }, (_, n) => `C${90 + n * 103 + 34} ${250 - 62 * sign * (n % 2 ? -1 : 1)} ${90 + n * 103 + 69} ${250 - 62 * sign * (n % 2 ? -1 : 1)} ${90 + (n + 1) * 103} 250`).join("")}`;
  const flows = [new Flow(), new Flow()];
  flows[0].along(wave(1));
  flows[1].along(wave(-1));
  const pair = svg("g", { transform: "translate(0 40)" }, svg("path", { class: "pair-wire signal", d: wave(1) }), svg("path", { class: "pair-wire", d: wave(-1) }), flows.map((one) => one.node), word(120, 170, names.signal), word(120, 352, "GND"));
  return {
    node: [flat, pair, says],
    update(_, { cable }, passed) {
      see(flat, cable !== "twist");
      see(pair, cable === "twist");
      wires.forEach(({ core, letter }, n) => {
        const ground = cable === "each" ? n % 2 === 0 : n === 0;
        core.setAttribute("class", ground ? "core-ground" : "core-signal");
        say(letter, ground ? "GND" : "S");
      });
      const far = cable === "each" ? 7 : WIRES - 1;
      const near = cable === "each" ? 6 : 0;
      loop.setAttribute("d", `M${x(near)} 266H${x(far)}V314H${x(near)}Z`);
      say(says, names.cables[cable]);
      flows[0].move(PACE * passed);
      flows[1].move(-PACE * passed);
    },
  };
}

// ---- Practice ----

const S = [[12, 14], [88, 14], [88, 40], [12, 40], [12, 66], [88, 66]]; // mm
/** 1: an S-shaped trace, and three ways back. */
function choose(names) {
  const own = trace(S, MM);
  const [source, load] = [S[0], S.at(-1)].map(at);
  const paths = { A: [S.at(-1), S[0]], B: [...S].reverse().map(([x, y]) => [x, y + 4]), C: [S.at(-1), [96, 66], [96, 5], [12, 5], S[0]] };
  const lines = Object.entries(paths).map(([name, places]) => svg("path", { class: `guess-line ${name}`, d: `M${places.map((one) => at(one).join(" ")).join("L")}` }));
  const letters = [["A", 34, 29], ["B", 50, 44], ["C", 50, 5]].map(([name, x, y]) => svg("g", { class: "letter", transform: `translate(${x * MM} ${y * MM})` }, svg("circle", { r: 22 }), text(0, 11, name)));
  return { node: svg("g", { transform: `translate(${X} ${Y + 20})` }, copper(BOARD.wide, BOARD.high, MM), own.node, lines, part(...source, names.source), part(...load, names.chip), letters), update() {} };
}

const ROWS = { A: [[10, 10], [44, 10], [44, 24], [90, 24]], B: [[10, 32], [90, 32]], C: [[10, 58], [30, 58], [30, 70], [90, 70]] };
/** 2: a row of vias and three traces. Vias stand from y = 27 to 49 mm. */
function crossing(names) {
  const vias = Array.from({ length: 10 }, (_, n) => [62, 27 + n * 2.4]);
  const lines = Object.entries(ROWS).map(([name, places]) => ({ name, own: trace(places, MM) }));
  const letters = lines.map(({ name }) => svg("g", { class: "letter", transform: `translate(${at(ROWS[name][0]).join(" ")})` }, svg("circle", { r: 22 }), text(0, 11, name)));
  return {
    node: [svg("g", { transform: `translate(${X} ${Y + 20})` }, copper(BOARD.wide, BOARD.high, MM), vias.map((one) => svg("circle", { class: "sheet-gap", cx: at(one)[0], cy: at(one)[1], r: 10 })), lines.map((one) => one.own.node), vias.map((one) => svg("circle", { class: "via-ring", cx: at(one)[0], cy: at(one)[1], r: 5 })), letters), word(400, 640, names.vias)],
    update(_, { told }) {
      for (const { name, own } of lines) own.node.classList.toggle("lit-trace", told && name === "B");
    },
  };
}

/** 3: five squares of ground between a motor and the battery. */
function counted(names) {
  const [side, from, y] = [104, 140, 240];
  const flow = new Flow();
  flow.along(`M${from + 5 * side} ${y + side / 2}H${from}`);
  return {
    node: [svg("rect", { class: "sheet-copper", x: from, y, width: 5 * side, height: side }), svg("path", { class: "square-lines", d: [1, 2, 3, 4].map((n) => `M${from + n * side} ${y}V${y + side}`).join("") }), flow.node, part(from - 40, y + side / 2, names.battery), part(from + 5 * side + 44, y + side / 2, names.motor), word(400, y - 40, "3 A"), word(400, y + side + 56, names.each_square)],
    update: (_, state, passed) => flow.move(1.6 * PACE * passed),
  };
}

/** 4: a signal's trace over a row of vias, and what was chosen against it. */
function cure(names) {
  const scene = hidden(names);
  return { ...scene, update: (time, { told }, passed) => scene.update(time, { sort: told ? "apart" : "row" }, passed) };
}

export const scenes = (state) => ({
  "learn-0": first, "learn-1": faster, "learn-2": ways, "learn-3": (names) => slot(names, state), "learn-4": bounce, "learn-5": hidden, "learn-6": changing, "learn-7": (names) => sharing(names, state), "learn-8": halves, "learn-9": cabled,
  "practice-0": choose, "practice-1": crossing, "practice-2": counted, "practice-3": cure,
});
