// Springs that stretch and shake: an arm that trembles, a weight on a spring that draws its wave, and how far a thing swings when it is pushed at some beat.

import { bar, hanging, wall, weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, height } from "../drawing/force.js";
import { ONE, TWO, papers, span } from "../drawing/papers.js";
import { ruler } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { spring } from "../drawing/spring.js";
import { ARM, DRONE, HANG, HEAVIER, MOTOR, MOVE, PULLED, RUBBER, left, off, own, show, stretch, through, times } from "./springs.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = (r = 10) => svg("circle", { class: "chart-dot", r });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const said = (words = "", anchor = "start") => text(0, 0, words, { class: "beside-word", "text-anchor": anchor });
const TURN = 2 * Math.PI;

/** An arm that comes down, stops, and trembles. `size` is how heavy its hand is, `hertz` its own beat. */
function trembling(y, size) {
  const [link, load] = [bar({ high: 24, kind: "robot" }), weight()];
  return {
    node: svg("g", {}, load.node, link.node, svg("rect", { class: "arm-motor", x: 60, y: y - 44, width: 92, height: 88, rx: 12 }), svg("circle", { class: "joint", cx: 124, cy: y, r: 22 })),
    set(time, hertz) {
      const comes = Math.min(1, time / 0.35);
      const sink = time < 0.35 ? -40 * comes : 40 * -left(time - 0.35, hertz, 0.03);
      const points = hanging(470, -sink, { x: 124, y, turn: -0.42 * (1 - comes) });
      link.set(points);
      load.set(...points.at(-1), "", size);
    },
  };
}

/** A weight that hangs from a spring beside a ruler. `of(state)` says the pull in N and how stiff the spring is in N/m. */
function hangs(names, of, most) {
  const [X, TOP, FREE, CM] = [300, 60, 210, 42];
  const [coil, load, mark] = [spring({ turns: 10, wide: 30 }), weight(), height()];
  const rule = svg("g", { transform: `translate(500 ${TOP + FREE}) rotate(90)` }, ruler(most, CM));
  const free = line("goal-line", `M${X - 90} ${TOP + FREE}H500`);
  const says = said(names.free, "end");
  let far = 0;
  return {
    node: [svg("rect", { class: "wood", x: X - 130, y: TOP - 30, width: 260, height: 30, rx: 4 }), rule, free, says, coil.node, load.node, mark.node],
    update(_, state, passed) {
      const { newtons, stiff } = of(state);
      far = follow(far, 100 * stretch(newtons, stiff), passed * 7);
      const y = TOP + FREE + far * CM;
      coil.set(X, TOP, X, y);
      load.set(X, y, `${newtons} N`, 1.25);
      put(says, X - 104, TOP + FREE + 9, names.free, "end");
      mark.set(TOP + FREE, y, 455, far > 0.5 ? `${show(100 * stretch(newtons, stiff), 1)} cm` : "");
    },
  };
}

/** A weight on a spring that goes up and down, and the wave that it draws. `of(state)` says its beat and how large it is. */
function draws(names, of, long = 2) {
  const [X, TOP, MIDDLE] = [170, 50, 330];
  const paper = sheet({ left: 330, right: 750, top: 190, foot: 470, across: { to: long, marks: span(0, long, 4), show: (v) => show(v), name: names.time }, up: { from: -4, to: 4, marks: [-3, 0, 3], show: (v) => show(v), name: names.height, at: 300 } });
  const [coil, block, run, whole, point, level] = [spring({ turns: 9, wide: 28 }), svg("rect", { class: "shaken-block", rx: 8 }), line(), line("drawn faint"), dot(), line("level-with")];
  const says = text(0, 0, "", { class: "block-word" });
  let clock = 0;
  return {
    node: [paper.node, svg("rect", { class: "wood", x: X - 100, y: TOP - 30, width: 200, height: 30, rx: 4 }), coil.node, whole, level, run, block, says, point],
    update(_, state, passed) {
      const { hertz, size, words } = of(state);
      clock = (clock + passed * 0.5) % (long + 0.6);
      const t = Math.min(long, clock);
      const at = (s) => 3 * Math.cos(TURN * hertz * s);
      const y = paper.y(at(t));
      const wide = 74 * Math.cbrt(size);
      coil.set(X, TOP, X, y - wide / 2);
      for (const [name, value] of Object.entries({ x: X - wide / 2, y: y - wide / 2, width: wide, height: wide })) block.setAttribute(name, value);
      put(says, X, MIDDLE + 230, words);
      const path = (end) => paper.line(span(0, end, Math.max(2, Math.ceil(end * 150))).map((s) => [s, at(s)]));
      run.setAttribute("d", path(Math.max(0.01, t)));
      whole.setAttribute("d", path(long));
      level.setAttribute("d", `M${X + wide / 2} ${y}H${paper.x(t)}`);
      to(point, paper.x(t), y);
    },
  };
}

/** Where the hand is after it was sent to its goal. `of(state)` gives the damping. */
function arrives(names, of) {
  const [paper] = papers(ONE, { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.time }, [{ to: 2, marks: [0, 1, 2], show: (v) => (v === 1 ? names.goal : v ? "" : names.start), name: names.place }]);
  const [run, whole, point] = [line(), line("drawn faint"), dot()];
  const goal = line("goal-line", `M${paper.x(0)} ${paper.y(1)}H${paper.x(2)}`);
  return {
    long: 4,
    node: [paper.node, goal, whole, run, point],
    update(time, state) {
      const damp = of(state);
      const at = (t) => 1 - left(t, 2, damp);
      const t = Math.min(2, Math.max(0.01, time / 2));
      run.setAttribute("d", paper.line(span(0, t, Math.ceil(t * 200) + 1).map((s) => [s, at(s)])));
      whole.setAttribute("d", paper.line(span(0, 2, 300).map((s) => [s, at(s)])));
      to(point, paper.x(t), paper.y(at(t)));
    },
  };
}

const PUSHES = { to: 6.4, marks: [0, 1, 2, 3, 4, 5, 6] };
const response = (paper, hertz, damp, end = PUSHES.to) => paper.line(span(0, end, 260).map((f) => [f, times(f, hertz, damp)]));

/** What gets through a mount whose own beat is `hertz`, up to `most` Hz. */
const passing = (paper, hertz, most, top) => paper.line(span(0, most, 300).map((f) => [f, Math.min(top, through(f, hertz, RUBBER))]));

export const SCENES = {
  "learn-0": (names) => {
    const [a, b] = [trembling(170, 0.9), trembling(470, 1.7)];
    const says = said(names.heavier, "end");
    return {
      long: 5,
      node: [a.node, b.node, says],
      update(time, { tried }) {
        a.set(time * 0.7, 2);
        b.set(time * 0.7, 1);
        b.node.style.opacity = tried ? 1 : 0;
        put(says, 440, 430, tried ? names.heavier : "", "middle");
      },
    };
  },
  "learn-1": (names) => hangs(names, ({ newtons }) => ({ newtons, stiff: HANG.stiff }), 6),
  "learn-2": (names) => {
    const [REST, FAR, Y] = [440, 170, 330];
    const [coil, pull, speed] = [spring({ turns: 10, wide: 30 }), arrow("load"), arrow("hold")];
    const cart = svg("g", {}, svg("rect", { class: "robot-body", x: -62, y: -50, width: 124, height: 80, rx: 12 }), [-34, 34].map((x) => svg("circle", { class: "tyre", cx: x, cy: 36, r: 20 })), [-34, 34].map((x) => svg("circle", { class: "hub", cx: x, cy: 36, r: 7 })));
    const [force, fast] = [said("", "middle"), said("", "middle")];
    let clock = 0;
    return {
      node: [svg("path", { class: "floor-line", d: "M70 390H760" }), wall(110, 200, 390), line("goal-line", `M${REST} 180V390`), text(REST, 170, names.rest, { class: "beside-word" }), coil.node, cart, pull.node, speed.node, force, fast],
      update(_, state, passed) {
        clock += passed;
        const angle = (TURN * clock) / 5;
        const [place, moves] = [Math.cos(angle), -Math.sin(angle)];
        const x = REST + FAR * place;
        coil.set(110, Y, x - 62, Y);
        cart.setAttribute("transform", `translate(${x.toFixed(1)} ${Y})`);
        pull.set(x, 250, -place * 130, 0);
        speed.set(x, 450, moves * 130, 0);
        put(force, x, 226, place > 0.12 ? names.pulls : place < -0.12 ? names.presses : names.none);
        put(fast, x, 498, Math.abs(moves) > 0.12 ? names.speed : names.stops);
      },
    };
  },
  "learn-3": (names) => draws(names, ({ stiff, mass }) => ({ hertz: own(stiff, mass), size: mass, words: `${mass} kg` })),
  "learn-4": (names) => arrives(names, ({ damp }) => damp),
  "learn-5": (names) => {
    const [link, load] = [bar({ high: 20, kind: "robot" }), weight()];
    const paper = sheet({ left: 130, right: 740, top: 330, foot: 594, across: { ...PUSHES, name: names.pushes }, up: { to: 5.6, marks: [0, 1, 2, 3, 4, 5], name: names.times, at: 40 } });
    const [dots, now] = [svg("g"), line("level-with")];
    const push = arrow("own");
    let clock = 0;
    let seen = 0;
    return {
      node: [paper.node, now, dots, wall(130, 90, 210), load.node, link.node, push.node],
      update(_, { pushes, found }, passed) {
        clock += passed * pushes * 0.45; // slowed down
        const high = times(pushes, ARM.hertz, ARM.damp);
        seen = follow(seen, high, passed * 2.5);
        const late = Math.atan2(2 * ARM.damp * (pushes / ARM.hertz), 1 - (pushes / ARM.hertz) ** 2);
        const points = hanging(440, 11 * seen * Math.sin(TURN * clock - late), { x: 130, y: 150 });
        link.set(points);
        load.set(...points.at(-1), "", 0.75);
        const beat = Math.sin(TURN * clock);
        push.set(link.at(0.72)[0], link.at(0.72)[1] - (beat > 0 ? 84 : 0), 0, beat > 0 ? 70 * beat : 0);
        dots.replaceChildren(...[...found].map((f) => svg("circle", { class: `chart-dot${f === pushes ? " lit" : ""}`, cx: paper.x(f), cy: paper.y(times(f, ARM.hertz, ARM.damp)), r: 10 })));
        now.setAttribute("d", paper.guide(pushes, paper.y(high)));
      },
    };
  },
  "learn-6": (names) => {
    const [paper] = papers(ONE, { ...PUSHES, name: names.pushes }, [{ to: 10.6, marks: [0, 2, 4, 6, 8, 10], name: names.times }]);
    const run = line();
    return { node: [paper.node, line("drawn supposed", response(paper, 3, 0.05)), run], update(_, { damp }) { run.setAttribute("d", response(paper, 3, damp)); } };
  },
  "learn-7": (names) => {
    const [paper] = papers(ONE, { ...PUSHES, name: names.pushes }, [{ to: 5.6, marks: [0, 1, 2, 3, 4, 5], name: names.times }]);
    const [run, point] = [line(), dot(12)];
    const bump = line("goal-line", `M${paper.x(3)} ${paper.y(0)}V74`);
    let hertz = 3;
    return {
      node: [paper.node, bump, text(paper.x(3) - 16, 112, names.bumps, { class: "beside-word on-paper", "text-anchor": "end" }), line("drawn supposed", response(paper, 3, ARM.damp)), run, point],
      update(_, { picked }, passed) {
        hertz = follow(hertz, [3, 6, 2][picked] ?? 3, passed * 3);
        run.setAttribute("d", response(paper, hertz, ARM.damp));
        to(point, paper.x(3), paper.y(times(3, hertz, ARM.damp)));
      },
    };
  },
  "learn-8": (names) => {
    const [Y, X] = [250, 420];
    const paper = sheet({ left: 130, right: 740, top: 440, foot: 594, across: { to: 0.1, marks: [0, 0.05, 0.1], squares: span(0, 0.1, 10), name: names.time }, up: { from: -5.6, to: 5.6, marks: [], squares: [-5, -2.5, 0, 2.5, 5], name: names.shaking, at: 40 } });
    const [a, b] = [spring({ turns: 5, wide: 16 }), spring({ turns: 5, wide: 16 })];
    const base = svg("g", {}, svg("rect", { class: "robot-body", x: -190, y: 0, width: 380, height: 40, rx: 8 }), text(0, 78, names.body, { class: "beside-word" }));
    const camera = svg("g", {}, svg("rect", { class: "camera-body", x: -74, y: -86, width: 148, height: 86, rx: 12 }), svg("circle", { class: "camera-ring", cy: -43, r: 30 }), svg("circle", { class: "camera-eye", cy: -43, r: 15 }));
    const [grey, run] = [line("wave-base", ""), line("drawn")];
    let clock = 0;
    return {
      node: [paper.node, svg("path", { class: "zero-line", d: `M130 ${paper.y(0)}H740` }), grey, run, a.node, b.node, base, camera],
      update(_, { mount }, passed) {
        clock += passed * 0.9;
        const gets = through(MOTOR, mount, RUBBER);
        const r = MOTOR / mount;
        const late = Math.atan2(2 * RUBBER * r, 1 - r * r) - Math.atan2(2 * RUBBER * r, 1);
        const [floor, top] = [18 * Math.sin(TURN * clock), 18 * Math.min(5.2, gets) * Math.sin(TURN * clock - late)];
        base.setAttribute("transform", `translate(${X} ${(Y + floor).toFixed(1)})`);
        camera.setAttribute("transform", `translate(${X} ${(Y - 84 + top * 0.8).toFixed(1)})`);
        [a, b].forEach((one, n) => one.set(X + (n ? 46 : -46), Y - 84 + top * 0.8, X + (n ? 46 : -46), Y + floor));
        const wave = (tall, lag) => paper.line(span(0, 0.1, 200).map((t) => [t, tall * Math.sin(TURN * MOTOR * t - lag)]));
        grey.setAttribute("d", wave(1, 0));
        run.setAttribute("d", wave(gets, late));
      },
    };
  },
  "learn-9": (names) => {
    const scale = { to: 3, marks: [0, 0.5, 1, 1.5, 2, 2.5, 3], name: names.time };
    const [a, b] = papers(TWO, scale, [{ to: 12, marks: [0, 5, 10], name: names.joint }, { from: -9, to: 9, marks: [-5, 0, 5], show: (v) => show(v), name: names.off }]);
    const [way, wrong, first] = [line("drawn"), line("drawn of-thing"), line("goal-line")];
    let made = 0;
    return {
      node: [a.node, b.node, first, way, wrong],
      update(_, { move }) {
        if (made === move) return;
        made = move;
        way.setAttribute("d", a.line([[0, 0], [move, MOVE.way], [3, MOVE.way]]));
        wrong.setAttribute("d", b.line(span(0, 3, 500).map((t) => [t, off(t, move)])));
        first.setAttribute("d", `M${a.x(move)} ${a.y(MOVE.way)}V${a.y(0)}M${b.x(move)} ${b.y(9)}V${b.y(-9)}`);
      },
    };
  },
  "practice-0": (names) => draws(names, ({ told }) => ({ hertz: told ? HEAVIER.hertz / 2 : HEAVIER.hertz, size: told ? 4 : 1, words: told ? names.four : names.one }), 1),
  "practice-1": (names) => hangs(names, ({ told }) => ({ newtons: told ? PULLED.ask : PULLED.newtons, stiff: 300 }), 6),
  "practice-2": (names) => arrives(names, ({ told }) => (told ? 0.7 : 0.05)),
  "practice-3": (names) => {
    const [paper] = papers(ONE, { to: 125, marks: [0, 30, 60, 90, 120], squares: span(0, 120, 12), name: names.shakes }, [{ to: 5.6, marks: [0, 1, 2, 3, 4, 5], name: names.gets }]);
    const [run, point] = [line(), dot(12)];
    return {
      node: [paper.node, line("goal-line", `M${paper.x(DRONE)} ${paper.y(0)}V74`), line("level-with", `M${paper.x(0)} ${paper.y(1)}H${paper.x(125)}`), run, point],
      update(_, { picked, tried }) {
        const hertz = [30, 90, 270][picked];
        run.setAttribute("d", tried ? passing(paper, hertz, 125, 5.5) : "");
        point.style.opacity = tried ? 1 : 0;
        if (tried) to(point, paper.x(DRONE), paper.y(through(DRONE, hertz, RUBBER)));
      },
    };
  },
};
