// What stands on paper, and what needs only one screen: the two coils, the lines of current and voltage, how high the jump is, and the coil beside the capacitor.

import { Fade, Flow, follow, put, svg, text, tint } from "../drawing/draw.js";
import { tower } from "../drawing/ladder.js";
import { table } from "../drawing/notes.js";
import { ONE, TWO, graph, papers, span } from "../drawing/papers.js";
import { sheet } from "../drawing/sheet.js";
import { ASKED, COIL, FULL, STOPPED, across, grows, jump, show, tau } from "./jump.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = () => svg("circle", { class: "chart-dot", r: 10 });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const goal = (paper, value, words) => [line("goal-line", `M${paper.x(0)} ${paper.y(value)}H740`), text(732, paper.y(value) - 13, words, { class: "goal-word", "text-anchor": "end" })];
const MOST = FULL / COIL.ohms;

/** A coil from the side that lies on its axis: `turns` of wire round a tube. */
function wound(x, y, { turns = 6, wide = 150, high = 120 } = {}) {
  const step = wide / turns;
  const all = Array.from({ length: turns }, (_, n) => `M${x - wide / 2 + step * (n + 0.15)} ${y + high / 2}L${x - wide / 2 + step * (n + 0.75)} ${y - high / 2}`).join("");
  const wire = svg("path", { class: "turn", d: all, stroke: tint(0) });
  return { node: svg("g", {}, svg("rect", { class: "coil-tube", x: x - wide / 2 - 10, y: y - high / 2, width: wide + 20, height: high, rx: 12 }), line("turn-edge", all), wire), shade: (part) => (wire.style.stroke = tint(part)), left: x - wide / 2 + step * 0.15, right: x + wide / 2 - step * 0.85, foot: y + high / 2 };
}

/** The line of a current that somebody stops: level, then down to 0. */
const stops = (paper, amps, from, long) => paper.line([[0, amps], [from, amps], [from + long, 0], [paper.end, 0]]);

export const SCENES = {
  "learn-1": (names) => {
    const [A, B, Y] = [186, 520, 250];
    const [first, second] = [wound(A, Y), wound(B, Y)];
    const field = svg("g", { class: "coil-field" }, [[250, 60], [300, 104], [350, 152]].map(([rx, ry]) => [-1, 1].map((side) => svg("ellipse", { cx: rx - 30, cy: Y + side * ry, rx, ry }))));
    const magnet = svg("g", {}, svg("rect", { class: "magnet", x: -80, y: -38, width: 160, height: 76, rx: 6 }), line("magnet-cut", "M0 -38V38"), text(-40, 14, "S", { class: "pole" }), text(40, 14, "N", { class: "pole" }));
    const lever = line("coil-lever");
    const loop = [line("wire", `M${first.left} ${first.foot}V560H140`), line("wire", `M${first.right} ${first.foot}V430H352V560`), line("wire", "M214 560H266")];
    const fade = new Fade([0, 0], [96, 0]);
    fade.set(1, 0);
    const cell = svg("g", { class: "lift", transform: "translate(132 560)" }, fade.node, svg("rect", { y: -13, width: 16, height: 26, rx: 3, fill: tint(1) }), svg("rect", { x: 10, y: -30, width: 86, height: 60, rx: 9, fill: fade.paint }), text(26, 8, "+"), text(80, 8, "−"));
    const own = svg("g", {}, field, first.node, loop, cell, lever, [266, 352].map((cx) => svg("circle", { class: "contact", cx, cy: 560, r: 8 })));
    const [hand, says] = [line("needle-hand", "M0 0V-84"), text(B, 660, "", { class: "goal-word on-stage" })];
    const flow = new Flow();
    flow.along(`M132 560H${first.left}V${first.foot}M${first.right} ${first.foot}V430H352V560H132`);
    const meter = svg("g", { transform: `translate(${B} 556)` }, line("needle-face", "M-112 0A112 112 0 0 1 112 0V24H-112Z"), [-50, -25, 0, 25, 50].map((turn) => svg("path", { class: "needle-mark", d: "M0 -100V-88", transform: `rotate(${turn})` })), text(0, -126, "0", { class: "needle-zero" }), hand, svg("circle", { class: "wheel-pin", r: 9 }));
    const leads = [line("wire", `M${second.left} ${second.foot}V470H400V570H410`), line("wire", `M${second.right} ${second.foot}V470H640V570H630`)];
    let [time, before, turn, seen] = [0, null, 0, ""];
    const share = (at) => (at < 0.7 ? 0 : at < 1.5 ? (at - 0.7) / 0.8 : at < 3 ? 1 : at < 3.8 ? 1 - (at - 3) / 0.8 : 0); // how much of the field is there
    return {
      node: [own, second.node, leads, meter, magnet, flow.node, says],
      update(_, { source }, passed) {
        if (source !== seen) [time, before, seen] = [0, null, source];
        time = (time + passed) % 5.2;
        const now = share(time);
        const changes = before === null || !passed ? 0 : (now - before) / passed;
        before = now;
        turn = follow(turn, Math.max(-1, Math.min(1, changes)) * 48, passed * 14);
        hand.setAttribute("transform", `rotate(${turn.toFixed(1)})`);
        const by = source === "coil";
        own.style.display = flow.node.style.display = by ? "" : "none";
        magnet.style.display = by ? "none" : "";
        field.style.opacity = (now * 0.95).toFixed(3);
        const closed = time > 0.7 && time < 3;
        lever.setAttribute("d", closed ? "M266 560H352" : "M266 560L334 508");
        [1, closed ? 0 : 1, 0].forEach((part, n) => (loop[n].style.stroke = tint(part)));
        first.shade(closed ? 0.5 : 1);
        flow.node.style.opacity = closed ? 1 : 0;
        flow.move(100 * now * passed);
        to(magnet, 130 + now * 230, Y);
        put(says, B, 660, names[Math.abs(changes) < 0.05 ? (now > 0.5 ? "steady" : "none") : changes > 0 ? (by ? "fieldGrows" : "comes") : by ? "fieldFades" : "goes"]);
      },
    };
  },
  "learn-4": (names) => {
    const scale = { to: 50, marks: [0, 10, 20, 30, 40, 50], name: names.milli };
    const [a, b] = papers(TWO, scale, [{ to: 0.66, marks: [0, 0.3, 0.6], name: names.amps }, { to: 6.6, marks: [0, 3, 6], name: names.onCoil }]);
    const times = span(0, 50, 100);
    const lines = [graph(a, times.map((t) => [t, grows(t / 1000, COIL)]), { kind: "drawn of-thing" }), graph(b, times.map((t) => [t, across(t / 1000, COIL)]), { kind: "drawn of-thing" })];
    const dots = [dot(), dot()];
    return {
      long: 5, node: [a.node, b.node, goal(a, MOST, names.end), line("level-with", `M${a.x(10)} 74V262M${b.x(10)} 368V594`), lines.map((one) => one.node), dots],
      update(time) {
        const t = Math.max(0.1, time * 10);
        [a, b].forEach((paper, n) => {
          lines[n].to(t);
          to(dots[n], paper.x(t), paper.y(lines[n].value(t)));
        });
      },
    };
  },
  "learn-5": (names) => {
    const [paper] = papers(ONE, { to: 60, marks: [0, 10, 20, 30, 40, 50, 60], name: names.milli }, [{ to: 1.3, marks: [0, 0.3, 0.6, 0.9, 1.2], name: names.amps }]);
    const [run, down, top, point] = [line("drawn of-thing"), line("level-with"), line("goal-line"), dot()];
    const word = text(0, 0, "", { class: "goal-word" });
    const now = { ...COIL };
    return {
      node: [paper.node, top, run, down, point, word],
      update(_, { milli, ohms }, passed) {
        now.henry = follow(now.henry, milli / 1000, passed * 8);
        now.ohms = follow(now.ohms, ohms, passed * 8);
        const [long, most] = [tau(now.henry, now.ohms) * 1000, FULL / now.ohms];
        const at = most * (1 - Math.exp(-1));
        run.setAttribute("d", paper.line(span(0, 1, 90).map((s) => 60 * s * s).map((t) => [t, grows(t / 1000, now)])));
        top.setAttribute("d", `M${paper.x(0)} ${paper.y(most)}H740`);
        put(word, 732, paper.y(most) - 13, `${names.end}: ${show(FULL / ohms, 2)} A`, "end");
        down.setAttribute("d", `M${paper.x(long)} ${paper.y(0)}V${paper.y(at)}H${paper.x(0)}`);
        to(point, paper.x(long), paper.y(at));
        paper.tell([{ time: long, words: `τ = ${show(tau(milli / 1000, ohms) * 1000, 1)}` }, { value: at, words: "63%" }]);
      },
    };
  },
  "learn-7": (names) => {
    const [FEET, VOLT, MAX] = [610, 8.4, 62]; // y of the feet, units for a volt, and the volts that the picture has room for
    const paper = Object.assign(sheet({ left: 96, right: 384, top: 250, foot: 500, across: { to: 12, marks: [0, 2, 12], squares: [0, 2, 4, 6, 8, 10, 12], name: names.milli }, up: { to: 0.66, marks: [0, 0.6], squares: [0, 0.3, 0.6], name: names.amps, at: 10 } }), { end: 12 });
    const run = line("drawn of-thing");
    const [battery, coil] = [tower({ x: 510, foot: FEET, volt: VOLT, full: FULL }), tower({ x: 680, foot: FEET, volt: VOLT, full: FULL })];
    battery.show(FULL);
    const [high, more] = [text(680, 0, "", { class: "jump-volts" }), names.tenfold.map((words, n) => text(610, 150 + n * 32, words, { class: "tank-note", "text-anchor": "end" }))];
    const up = line("way-up", "M680 84V26m-20 26l20 -26l20 26");
    let [now, volts] = [5, 12]; // as on the screen before
    return {
      node: [paper.node, run, line("floor", `M440 ${FEET}H760`), battery.node, coil.node, text(510, FEET - FULL * VOLT - 18, `${FULL} V`), text(510, FEET + 44, names.battery), text(680, FEET + 44, names.coil), high, up, more],
      update(_, { stop }, passed) {
        now = follow(now, stop, passed * 8);
        volts = follow(volts, jump(COIL.henry, MOST, stop / 1000), passed * 6);
        run.setAttribute("d", stops(paper, MOST, 2, now));
        const seen = Math.min(volts, MAX);
        coil.show(seen);
        const beyond = volts > MAX + 1;
        put(high, beyond ? 640 : 680, beyond ? 76 : FEET - seen * VOLT - 18, `${show(jump(COIL.henry, MOST, stop / 1000), 0)} V`, beyond ? "end" : "middle");
        for (const one of [up, ...more]) one.style.opacity = beyond ? 1 : 0;
      },
    };
  },
  "learn-9": (names) => {
    const make = (left, name, kind) => {
      const paper = sheet({ left, right: left + 270, top: 80, foot: 226, across: { to: 5, marks: [], squares: [0, 1, 2, 3, 4, 5], name: "" }, up: { to: 1.12, marks: [], squares: [0, 0.5, 1], name, at: left } });
      const run = graph(paper, span(0, 5).map((t) => [t, 1 - Math.exp(-t)]), { kind });
      return { run, node: [paper.node, line("goal-line", `M${left} ${paper.y(1)}H${left + 270}`), run.node] };
    };
    const both = [make(70, names.voltsOf, "drawn of-thing"), make(462, names.ampsOf, "drawn of-thing")];
    const sides = table({ x: 40, y: 268, wide: 720, columns: [[0, "start"], [360, "middle"], [610, "middle"]], line: 62, most: names.sides.length, head: names.heads });
    sides.show(names.sides);
    return { long: 4, node: [both.map((one) => one.node), sides.node], update: (time) => both.forEach(({ run }) => run.to(Math.max(0.02, (time / 4) * 5))) };
  },
  "practice-0": (names) => {
    const [paper] = papers(ONE, { to: 15, marks: [0, 5, 10, 15], name: names.milli }, [{ to: 0.33, marks: [0, 0.1, 0.2, 0.3], name: names.amps }]);
    const long = tau(ASKED.henry, ASKED.ohms) * 1000;
    const run = graph(paper, span(0, 15, 100).map((t) => [t, grows(t / 1000, ASKED)]), { kind: "drawn of-thing" });
    return { long: 5, node: [paper.node, goal(paper, FULL / ASKED.ohms, names.end), run.node], update(time, { told }) { run.to(told ? time * 3 : 0.01); paper.tell(told && time * 3 > long ? [{ time: long, words: show(long) }, { value: (FULL / ASKED.ohms) * (1 - Math.exp(-1)), words: "63%" }] : []); } };
  },
  "practice-2": (names) => {
    const { amps, henry, ms } = STOPPED;
    const from = 0.4; // ms
    const [a, b] = papers(TWO, { to: 1, marks: [0, 0.4, 0.5, 1], squares: span(0, 1, 10), show, name: names.milli }, [{ to: 0.55, marks: [0, 0.5], name: names.amps }, { to: 200, marks: [0], name: names.onCoil }]);
    a.end = 1;
    const high = jump(henry, amps, ms / 1000);
    const peak = line("drawn of-thing");
    const says = text(b.x(0.56), b.y(110), "", { class: "sum-word", "text-anchor": "start" });
    let now = 0;
    return {
      node: [a.node, b.node, line("drawn of-thing", stops(a, amps, from, ms)), peak, says, line("level-with", [from, from + ms].map((t) => `M${a.x(t)} 74V594`).join(""))],
      update(_, { told }, passed) {
        now = follow(now, told ? high : 0, passed * 5);
        peak.setAttribute("d", told ? b.line([[0, 0], [from, 0], [from, now], [from + ms, now], [from + ms, 0], [1, 0]]) : "");
        put(says, b.x(0.56), b.y(110), told ? `${show(high, 0)} V` : "? V", "start");
      },
    };
  },
};
