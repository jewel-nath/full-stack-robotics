// What the learner sees in Learn and Practice, one scene for each screen. Every bent part, colour and number of the FEA comes from fea.js; what is drawn larger than it is says so.

import { bar, hanging, wall, weight } from "../drawing/bar.js";
import { put, svg, text } from "../drawing/draw.js";
import { arrow, height } from "../drawing/force.js";
import { sheet } from "../drawing/sheet.js";
import { spring } from "../drawing/spring.js";
import { ALONG, ARM, ASIDE, BEARS, BLOCK, COUNTS, FOOT, FOUR, GENTLE, KILO, LIFTED, PICTURE, PIECES, SNAPS, blunt, byHand, cornered, footed, onEdge, plainBar, settling, show, worst } from "./fea.js";
import { field, legend } from "./field.js";
import { mises } from "./solver.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const said = (kind = "beside-word") => text(0, 0, "", { class: kind });
const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "beside-word", "text-anchor": anchor });
const note = (words, y = 685) => text(400, y, words, { class: "note-word" });
const see = (node, on) => (node.style.opacity = on ? 1 : 0);
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
const mm = (value, digits = 1) => `${show(value, digits)} mm`;
const few = (value) => mm(value, value < 0.1 ? 3 : 1);
export const mpa = (value) => `${show(value, value < 12 ? 1 : 0)} MPa`;

/** Horizontal bars below each other, each with its name on the left and its number behind it. A number of null is not known yet. */
export function rows(x, y, long, most, kinds) {
  const all = kinds.map((kind, n) => ({ at: y + n * 64, name: said(), says: said(), box: rect(`told ${kind}`, x, y + n * 64, 0, 40, 4) }));
  return {
    node: all.map(({ name, says, box }) => [box, name, says]),
    set: (values, names) => all.forEach(({ at, name, says, box }, n) => {
      const wide = Math.min(1.08, (values[n] ?? 0) / most) * long;
      lay(box, { width: Math.max(0, wide) });
      put(name, x - 14, at + 29, names[n], "end");
      put(says, x + wide + 12, at + 29, values[n] === null ? "?" : few(values[n]), "start");
    }),
  };
}

/** A part of the picture that is seen through a window, with its middle at (0, 0) of the part. */
function windowed(x, y, wide, tall) {
  const id = `window-${x}-${y}`;
  const own = field();
  return { ...own, node: svg("g", {}, svg("clipPath", { id }, svg("rect", { x, y, width: wide, height: tall })), rect("window-ground", x, y, wide, tall), svg("g", { "clip-path": `url(#${id})` }, own.node), rect("window", x, y, wide, tall)) };
}

const LEFT = 80; // where the plain bars leave their wall
const UNITS = 2.75; // for a mm

/** Three arms that are the same but for their mesh. */
function three(names) {
  const all = [1, 2, 8].map((count, n) => ({ count, y: [90, 290, 490][n], arm: field(), load: weight(), says: said("sum-word on-stage"), how: said() }));
  return {
    node: [all.map(({ y, arm, load, says, how }) => [wall(LEFT, y - 40, y + 66), line("goal-line", `M${LEFT} ${y}H680`), load.node, arm.node, says, how]), note(names.hundred)],
    update(_, { tried }) {
      for (const { count, y, arm, load, says, how } of all) {
        const part = plainBar(count);
        arm.set(part, { x: LEFT, y, mm: UNITS, newtons: ARM.newtons, times: 100, mesh: tried });
        const down = y + part.sinks * ARM.newtons * 100 * UNITS;
        load.set(LEFT + ARM.long * UNITS - 20, down + 14, "", 0.5);
        put(says, 790, down + 12, mm(part.sinks * ARM.newtons, 2), "end");
        put(how, 380, y + 92, tried ? names.squares[count] : "");
      }
    },
  };
}

/** The coarsest mesh comes to rest: an arrow for what is left on each node, until nothing is left. */
function resting(names) {
  const [TIMES, Y, LONG] = [300, 170, 3.1];
  const part = settling(ARM.newtons);
  const [arm, load, says, now] = [field(), arrow("load"), said("sum-word on-stage"), said("sum-word on-stage")];
  const pairs = Array.from({ length: part.nodes.length / 2 }, (_, n) => ({ dots: [0, 1].map(() => svg("circle", { class: "node", r: 4.5 })), left: arrow("sum") }));
  const coil = spring({ turns: 6, wide: 16 });
  const [soft, pull, pulled] = [line("bar-body"), arrow("load"), arrow("load")];
  let stamp = 0;
  return {
    long: 6,
    node: [wall(LEFT, Y - 50, Y + 80), load.node, arm.node, pairs.map(({ dots, left }) => [dots, left.node]), says, now, text(700, 60, `${ARM.newtons} N`, { class: "beside-word", "text-anchor": "end" }), note(names.many, 425),
      line("wood", "M150 480h16v110h-16zM470 480h16v110h-16z"), coil.node, soft, pull.node, pulled.node, word(250, 640, names.spring), word(570, 640, names.triangle)],
    update(time) {
      if (time < 0.05) part.restart();
      part.to(time);
      const left = part.left();
      const { nodes, way } = part;
      stamp += 1;
      arm.set(part, { x: LEFT, y: Y, mm: LONG, newtons: 1, times: TIMES, mesh: true, stamp });
      const place = (n) => [LEFT + (nodes[n][0] + way[2 * n] * TIMES) * LONG, Y - (nodes[n][1] + way[2 * n + 1] * TIMES) * LONG];
      pairs.forEach(({ dots, left: rest }, n) => {
        dots.forEach((dot, k) => lay(dot, { cx: place(2 * n + k)[0], cy: place(2 * n + k)[1] }));
        rest.set(place(2 * n)[0], place(2 * n)[1] + 6, 0, Math.min(110, -(left[4 * n + 1] + left[4 * n + 3]) * 90));
      });
      const tip = place(nodes.length - 2);
      load.set(tip[0], tip[1] - 118, 0, 78);
      put(now, 400, 70, names.now.replace("{n}", mm(-way[way.length - 1], 2)));
      put(says, 400, 385, names.left.replace("{n}", show(-left.at(-1) - left.at(-3), 1)));
      const far = 14 + 14 * Math.sin(time * 2.6);
      coil.set(166, 535, 270 + far, 535);
      pull.set(270 + far, 535, 26 + far * 1.6, 0);
      soft.setAttribute("d", `M486 490V580L${590 + far} 535Z`);
      pulled.set(590 + far, 535, 26 + far * 1.6, 0);
    },
  };
}

/** Finer and finer: the arm above, and below it a dot for the answer of each mesh, beside the sum by hand. */
function finer(names) {
  const [arm, load, says] = [field(), weight(), said("sum-word on-stage")];
  const paper = sheet({ left: 130, right: 740, top: 352, foot: 594, across: { from: 0.4, to: 5.4, marks: [1, 2, 3, 4, 5], show: (n) => COUNTS[n - 1], name: names.high }, up: { to: 0.25, marks: [0, 0.1, 0.2], squares: [0, 0.05, 0.1, 0.15, 0.2, 0.25], name: names.sinks_mm, at: 40 } });
  const hand = byHand(ARM.newtons, 69000);
  const [way, dots] = [line("chart-line"), COUNTS.map(() => svg("circle", { class: "chart-dot", r: 9 }))];
  return {
    node: [wall(LEFT, 50, 180), line("goal-line", `M${LEFT} 100H680`), load.node, arm.node, says, note(names.hundred, 236), paper.node, line("goal-line", paper.line([[0.4, hand], [5.4, hand]])), way, dots, text(730, paper.y(hand) - 12, names.by_hand, { class: "beside-word on-paper", "text-anchor": "end" })],
    update(_, { mesh }) {
      const part = plainBar(COUNTS[mesh - 1]);
      arm.set(part, { x: LEFT, y: 100, mm: UNITS, newtons: ARM.newtons, times: 100, mesh: true });
      const down = 100 + part.sinks * ARM.newtons * 100 * UNITS;
      load.set(LEFT + ARM.long * UNITS - 20, down + 14, "", 0.42);
      put(says, 790, down + 12, mm(part.sinks * ARM.newtons, 2), "end");
      const seen = COUNTS.slice(0, mesh).map((count, n) => [n + 1, plainBar(count).sinks * ARM.newtons]);
      way.setAttribute("d", paper.line(seen));
      dots.forEach((dot, n) => {
        see(dot, seen[n]);
        if (seen[n]) lay(dot, { cx: paper.x(seen[n][0]), cy: paper.y(seen[n][1]) });
      });
    },
  };
}

/** A foot at a wall: glued on with its whole back, or on two screws with a gap behind it. */
const behind = (x, y, unit) => {
  const [half, screw] = [(FOOT.block / 2) * unit, FOOT.screw * unit];
  const back = x - FOOT.back * unit;
  const gap = 5 * unit;
  const at = [-screw, screw].map((up) => [rect("bolt-body", back - gap - 14, y + up - 1.6 * unit, FOOT.back * unit + gap + 18, 3.2 * unit), rect("bolt-body", x + 2, y + up - 3 * unit, 3 * unit, 6 * unit, 2)]);
  return { whole: rect("wood", back - 46, y - half - 12, 46, 2 * half + 24), screws: svg("g", {}, rect("wood", back - gap - 46, y - half - 12, 46, 2 * half + 24), at) };
};

/** The arm on its thin foot, the whole of it, and its foot once more, larger. */
function onFoot(names) {
  const [arm, load, says, foot] = [field(), weight(), said("sum-word on-stage"), windowed(250, 350, 300, 280)];
  const [small, large] = [behind(150, 130, UNITS), behind(400, 490, 6)];
  return {
    node: [small.whole, small.screws, line("goal-line", "M150 130H740"), load.node, arm.node, says, note(names.thrice, 320), foot.node, svg("g", { "clip-path": "url(#window-250-350)" }, large.whole, large.screws), note(names.foot_large, 668)],
    update(_, { hold }) {
      const part = footed(hold);
      for (const one of [small, large]) {
        see(one.whole, hold === "whole");
        see(one.screws, hold === "screws");
      }
      arm.set(part, { x: 150, y: 130, mm: UNITS, newtons: ARM.newtons, times: 3 });
      foot.set(part, { x: 400, y: 490, mm: 6, newtons: ARM.newtons, times: 30, mesh: true });
      const down = 130 + part.sinks * ARM.newtons * 3 * UNITS;
      load.set(150 + ARM.long * UNITS - 20, down + 14, `${ARM.newtons} N`, 0.7);
      put(says, 640, 80, mm(part.sinks * ARM.newtons));
    },
  };
}

/** What was typed as the load, and beside the hand's sum what the program makes of it. */
function loaded(names) {
  const TYPED = { right: LIFTED.newtons, kilo: LIFTED.typed, bare: ARM.newtons };
  const [arm, load, box, bars] = [field(), weight(), said("sum-word"), rows(330, 530, 330, 10, ["by-hand", ""])];
  const back = behind(150, 110, UNITS);
  return {
    node: [back.whole, line("goal-line", "M150 110H740"), load.node, arm.node, note(names.thrice, 330), rect("typed-box", 330, 400, 200, 66, 8), box, word(316, 444, names.typed, "end"), bars.node, note(names.true_load, 372)],
    update(_, { load: kind }) {
      const newtons = TYPED[kind];
      const part = footed("whole");
      arm.set(part, { x: 150, y: 110, mm: UNITS, newtons, times: 3 });
      load.set(150 + ARM.long * UNITS - 24, 110 + part.sinks * newtons * 3 * UNITS + 14, `${show(newtons)} N`, 0.8);
      put(box, 430, 446, `${show(newtons)} N`);
      bars.set([byHand(LIFTED.newtons, 2300), part.sinks * newtons], [names.hand, names.program]);
    },
  };
}

/** Two arms that look alike until one reads the ends of their scales. On the left each whole arm, on the right its corner through a window. */
function twins(names) {
  const [X, SMALL, LARGE, WIDE] = [97, 1.45, 9, 220];
  const all = [0, 1].map((n) => {
    const y = [62, 358][n];
    return { y, newtons: ARM.newtons * (n ? 10 : 1), load: weight(), arm: field(), root: windowed(420, y, 360, 225), key: legend(60, y + 195, WIDE, names.scale), name: text(60, y + 14, "", { class: "sum-word on-stage", "text-anchor": "start" }) };
  });
  const says = text(600, 625, names.beyond, { class: "note-word" });
  return {
    node: [all.map(({ y, load, arm, root, key, name }) => [wall(X - BLOCK.back * SMALL, y + 30, y + 100, 34), load.node, arm.node, root.node, key.node, name]), says],
    update(_, { tried, scale }) {
      const same = tried && scale === "same";
      const part = blunt();
      all.forEach(({ y, newtons, load, arm, root, key, name }, n) => {
        const most = worst(part) * newtons;
        const look = { newtons, top: same ? BEARS : most, limit: same ? BEARS : Infinity };
        const times = same ? 1 : 30 / newtons;
        arm.set(part, { ...look, x: X, y: y + 65, mm: SMALL, times });
        root.set(part, { ...look, x: 545, y: y + 108, mm: LARGE, times });
        load.set(X + ARM.long * SMALL - 14, y + 65 + part.sinks * newtons * times * SMALL + 8, "", 0.6);
        put(name, 60, y + 14, `${"AB"[n]}${tried ? `: ${newtons / KILO} kg` : ""}`, "start");
        key.set(tried ? mpa(look.top) : "? MPa");
      });
      see(says, same);
    },
  };
}

/** The same small movement, drawn larger and larger. */
function enlarged(names) {
  const [arm, load, down, says] = [field(), weight(), height(), said("sum-word on-stage")];
  const [Y, X] = [230, LEFT];
  const part = plainBar(8);
  return {
    node: [wall(X, Y - 60, Y + 100), line("goal-line", `M${X} ${Y}H${X + ARM.long * UNITS + 60}`), load.node, arm.node, says, down.node, text(400, 560, names.truly.replace("{n}", mm(part.sinks * ARM.newtons, 2)), { class: "beside-word" }), note(names.paper, 610)],
    update(_, { times }) {
      arm.set(part, { x: X, y: Y, mm: UNITS, newtons: ARM.newtons, times });
      const to = Y + part.sinks * ARM.newtons * times * UNITS;
      load.set(X + ARM.long * UNITS - 26, to + 14, `${ARM.newtons} N`, 0.8);
      down.set(Y, to, X + ARM.long * UNITS + 40, "");
      put(says, 400, 90, names.times.replace("{n}", times));
    },
  };
}

/** One small piece that is pulled along by 10 MPa and up or down by more or less, and the one plain pull that is as bad. */
function together(names) {
  const [LONG, X, Y] = [9, 250, 270]; // units for 1 MPa, and the middle of the piece
  const [first, second, alone] = [0, 1, 2].map(() => [arrow("load"), arrow("load")]);
  const [piece, other] = [rect("part-edge tone-1 filled", X - 60, Y - 60, 120, 120), rect("part-edge tone-1 filled", X - 60, 540, 120, 60)];
  const [aside, above, sum, how] = [said(), said(), said("sum-word on-stage"), said()];
  return {
    node: [piece, other, first.map((one) => one.node), second.map((one) => one.node), alone.map((one) => one.node), aside, above, sum, how, line("floor-line", "M60 460H740"), word(X, 505, names.as_bad)],
    update(_, { other: up }) {
      first.forEach((one, n) => one.set(X + (n ? 60 : -60), Y, (n ? 1 : -1) * 10 * LONG, 0));
      second.forEach((one, n) => {
        const way = n ? 1 : -1; // up or down, as the picture counts
        const start = up >= 0 ? 60 : 60 - up * LONG;
        one.set(X, Y + way * start, 0, way * up * LONG);
      });
      const worth = mises(10, up);
      alone.forEach((one, n) => one.set(X + (n ? 60 : -60), 570, (n ? 1 : -1) * worth * LONG, 0));
      put(aside, X + 70, Y + 50, "10 MPa", "start");
      put(above, X + 30, Y - 90, up ? `${up > 0 ? names.pull : names.push} ${Math.abs(up)} MPa` : "", "start");
      put(sum, 490, 582, `${show(worth)} MPa`, "start");
      put(how, 480, 270, up > 0 ? names.eased : up < 0 ? names.worse : names.single, "start");
    },
  };
}

/** Two corners, one sharp and one round, through a window each, and below them how their largest stress goes as the triangles get smaller. */
function corners(names) {
  const [TOP, DARK, ZOOM, Y] = [30, 12, 46, 190]; // MPa where the graph ends, and where the colours do
  const views = [[0, 40], [GENTLE, 415]].map(([radius, x]) => ({ radius, x, own: windowed(x, 50, 345, 215), says: said("sum-word on-stage") }));
  const paper = sheet({ left: 130, right: 740, top: 378, foot: 594, across: { from: 0.6, to: 5.4, marks: [1, 2, 3, 4, 5], show: (n) => PIECES[n - 1], name: names.smallest }, up: { to: TOP, marks: [0, 10, 20, 30], name: names.most, at: 40 } });
  const [sharp, round] = [line("the-sharp"), line("the-round")];
  const dots = views.map(() => svg("circle", { class: "chart-dot", r: 9 }));
  const probe = svg("circle", { class: "probe", r: 8, cy: Y });
  const [besides, tags] = [said(), [said("beside-word on-paper"), said("beside-word on-paper")]];
  return {
    node: [views.map(({ x, own, says }, n) => [own.node, word(x + 172, 36, n ? names.round : names.sharp), says]), probe, besides, paper.node, sharp, round, dots, tags],
    update(_, { piece }) {
      views.forEach(({ radius, x, own, says }, n) => {
        const part = (size) => worst(cornered(radius, size)) * ARM.newtons;
        own.set(cornered(radius, PIECES[piece - 1]), { x: x + 150, y: Y + (ARM.high / 2) * ZOOM, mm: ZOOM, newtons: ARM.newtons, times: 0, mesh: true, top: DARK });
        const seen = PIECES.slice(0, piece).map((size, k) => [k + 1, part(size)]);
        put(says, x + 335, 92, mpa(seen.at(-1)[1]), "end");
        (n ? round : sharp).setAttribute("d", paper.line(seen));
        lay(dots[n], { cx: paper.x(seen.at(-1)[0]), cy: paper.y(seen.at(-1)[1]) });
        const under = n === (piece > 1 ? 1 : 0); // with the coarsest mesh the sharp one is still the lower one
        put(tags[n], paper.x(piece) + (piece > 4 ? -16 : 18), paper.y(seen.at(-1)[1]) + (under ? 36 : -14), n ? names.round : names.sharp, piece > 4 ? "end" : "start");
      });
      lay(probe, { cx: 40 + 150 + ASIDE * ZOOM });
      put(besides, 190 + ASIDE * ZOOM + 40, Y - 22, mpa(onEdge(cornered(0, PIECES[piece - 1]), ASIDE) * ARM.newtons), "end");
    },
  };
}

/** The program goes on counting, and the real arm breaks. */
function calm(names) {
  const X = 160;
  const [arm, load, says, real, loadToo, tells] = [field(), weight(), said(), field(), weight(), said()];
  const [stub, piece, crack] = [line("bar-body plastic"), line("bar-body plastic"), line("crack")];
  const Y = [90, 430];
  let [broken, since] = [false, 0];
  return {
    node: [Y.map((y) => wall(X - BLOCK.back * UNITS, y - 50, y + 60)), load.node, arm.node, says, real.node, stub, piece, crack, loadToo.node, tells, line("floor-line", "M60 675H760")],
    update(_, { kilo }, passed) {
      const part = blunt();
      const newtons = kilo * KILO;
      const most = worst(part) * newtons;
      const down = (y) => y + part.sinks * newtons * UNITS;
      const tip = X + ARM.long * UNITS;
      arm.set(part, { x: X, y: Y[0], mm: UNITS, newtons, times: 1, top: most });
      load.set(tip - 24, down(Y[0]) + 14, `${kilo} kg`, 0.75);
      put(says, X + 60, 50, `${names.the_program}: ${mpa(most)}`, "start");
      const over = kilo > SNAPS;
      since = over && broken ? since + passed : 0;
      broken = over;
      const falls = Math.min(1, since * 1.6) ** 2;
      see(real.node, !over);
      real.set(part, { x: X, y: Y[1], mm: UNITS, newtons: over ? 0 : newtons, times: 1 });
      const [high, back] = [(ARM.high / 2) * UNITS, BLOCK.back * UNITS];
      stub.setAttribute("d", over ? `M${X - back} ${Y[1] - 2 * high}H${X}Q${X} ${Y[1] - high} ${X + high} ${Y[1] - high}l6 8l-9 9l8 12H${X + high}Q${X} ${Y[1] + high} ${X} ${Y[1] + 2 * high}H${X - back}Z` : "");
      const shape = bar({ high: 2 * high });
      const start = Y[1] + falls * (658 - Y[1]);
      shape.set(hanging(ARM.long * UNITS - 24, 0, { x: X + 30 + falls * 20, y: start }));
      piece.setAttribute("d", over ? shape.body.getAttribute("d") : "");
      crack.setAttribute("d", over && falls < 1 ? `M${X + 20} ${start - high}l6 8l-9 9l8 12` : "");
      loadToo.set(over ? tip + 24 : tip - 24, over ? Math.min(600, down(Y[1]) + falls * 200) : down(Y[1]) + 14, `${kilo} kg`, 0.75);
      put(tells, X + 60, 390, `${names.the_arm}: ${over ? names.broke : names.holds}`, "start");
    },
  };
}

/** Four answers of one program, from ever finer meshes, and the sum by hand. */
function answers(names) {
  const paper = sheet({ left: 130, right: 740, top: 90, foot: 560, across: { from: 0.4, to: 4.6, marks: [1, 2, 3, 4], show: (n) => COUNTS[n - 1], name: names.high }, up: { to: 7, marks: [0, 2, 4, 6], squares: [0, 1, 2, 3, 4, 5, 6, 7], name: names.sinks_mm, at: 40 } });
  return {
    node: [paper.node, line("goal-line", paper.line([[0.4, 6], [4.6, 6]])), text(150, paper.y(6) - 14, names.hand_six, { class: "beside-word on-paper", "text-anchor": "start" }), FOUR.map((value, n) => [svg("circle", { class: "chart-dot", r: 11, cx: paper.x(n + 1), cy: paper.y(value) }), text(paper.x(n + 1), paper.y(value) + 44, mm(value), { class: "beside-word on-paper" })])],
    update() {},
  };
}

/** A coloured corner whose scale has other ends than those of Learn. */
function painted(names) {
  const [root, key] = [windowed(100, 60, 600, 360), legend(180, 500, 420, names.scale)];
  key.set(`${PICTURE.ends} MPa`);
  return {
    node: [root.node, key.node, note(names.borne, 630)],
    update: () => root.set(blunt(), { x: 300, y: 235, mm: 14, newtons: PICTURE.ends / worst(blunt()), times: 2, top: PICTURE.ends }),
  };
}

/** The program and the hand do not agree at all. Once it is answered, the arrow shows which way the load was put in. */
function wrongWay(names) {
  const [arm, wrong, right, bars] = [field(), arrow("own"), arrow("load"), rows(330, 480, 300, 10, ["by-hand", ""])];
  const how = svg("g", {}, word(790, 160, names.put_in, "end"), word(600, 335, names.should, "end"));
  const tip = LEFT + ARM.long * UNITS;
  return {
    node: [wall(LEFT, 130, 270), arm.node, wrong.node, right.node, how, bars.node],
    update(_, { told }) {
      arm.set(plainBar(4), { x: LEFT, y: 200, mm: UNITS, newtons: 0, mesh: true });
      wrong.set(tip + 4, 200, told ? 80 : 0, 0);
      see(how, told);
      right.set(tip - 10, 200 + (ARM.high / 2) * UNITS, 0, told ? 90 : 0);
      bars.set([byHand(LIFTED.newtons, 2300), ALONG], [names.hand, names.program]);
    },
  };
}

/** A sharp corner whose number rises with each finer mesh. Once it is answered, it is round. */
function spot(names) {
  const view = windowed(150, 90, 500, 380);
  const [says, how] = [said("sum-word on-stage"), said()];
  return {
    node: [view.node, says, how],
    update(_, { told }) {
      const part = cornered(told ? GENTLE : 0, 0.1);
      view.set(part, { x: 370, y: 330 + (ARM.high / 2) * 60, mm: 60, newtons: ARM.newtons, times: 0, mesh: true, top: 21 });
      put(says, 400, 540, told ? names.settles : names.rises);
      put(how, 400, 590, told ? "" : names.each_finer);
    },
  };
}

export const SCENES = { "learn-0": three, "learn-1": resting, "learn-2": finer, "learn-3": onFoot, "learn-4": loaded, "learn-5": twins, "learn-6": enlarged, "learn-7": together, "learn-8": corners, "learn-9": calm, "practice-0": answers, "practice-1": painted, "practice-2": wrongWay, "practice-3": spot };
