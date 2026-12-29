// The first four screens: noise on one wire, the same noise on a pair, who pulls the two wires apart, and what comes back from the end of a cable.

import { Fade, follow, say, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { gearMotor } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { BEARS, LINES, MEASURED, ONE, SENT, SLOW, ZERO, alone, echo, heard, heardAlone, pair, show } from "./can.js";

export const words = (x, y, said = "", kind = "", anchor = "middle") => text(x, y, said, { class: `can-word ${kind}`, "text-anchor": anchor });
export const seen = (one, on) => (one.style.display = on ? "" : "none");
export const box = (x, y, wide, high, name = "", kind = "") => svg("g", { class: `part ${kind}` }, svg("rect", { class: "part-body", x, y, width: wide, height: high, rx: 14 }), name ? words(x + wide / 2, y + high / 2 + 9, name, "on-dark") : []);
export const WARM = 5; // V that have the warmest colour
export const colour = (volts) => tint(volts / WARM);
const wire = (d, kind = "") => svg("path", { class: `wire thin ${kind}`, d });
const smooth = Array.from({ length: SENT.length * 40 + 1 }, (_, n) => n / 40);

// ---- 1 and 2: noise ----

const [FROM, TO] = [150, 730]; // x of the papers
const DRIFT = 0.35; // bits a second that the noise wanders on

/** A paper for volts over the eight bits. */
const volts = (top, foot, from, to, marks, name) => sheet({ left: FROM, right: TO, top, foot, across: { to: SENT.length, marks: [], squares: SENT.map((_, n) => n), name: "" }, up: { from, to, marks, name, at: 24 } });

/** Its line, each height in the colour of its volts. */
function trace(paper) {
  const fade = new Fade([0, paper.y(0)], [0, paper.y(WARM)]);
  fade.set(0, 1);
  const line = svg("path", { class: "volts-line", stroke: fade.paint });
  return { node: svg("g", {}, fade.node, line), draw: (own) => line.setAttribute("d", paper.line(smooth.map((at) => [at, own(at)]))) };
}

/** The bits under a paper: what was sent, and what the listener makes of it, wrong ones in a ring. */
function rows(paper, y, names) {
  const place_ = (n) => paper.x(n + 0.5);
  const sent = SENT.map((bit, n) => words(place_(n), y, bit, "bit"));
  const got = SENT.map((_, n) => ({ ring: svg("circle", { class: "wrong-ring", cx: place_(n), cy: y + 41, r: 21 }), bit: words(place_(n), y + 52, "", "bit") }));
  return {
    node: svg("g", {}, words(24, y, names.sent, "small", "start"), words(24, y + 52, names.gets, "small", "start"), sent, got.map((one) => [one.ring, one.bit])),
    show: (bits) => bits.forEach((bit, n) => {
      say(got[n].bit, bit === null ? "?" : String(bit));
      seen(got[n].ring, bit !== SENT[n]);
    }),
  };
}

/** The motor above the wires. It turns, and its jolts are as tall as the noise is large. */
function noisy(y) {
  const motor = gearMotor();
  const jolts = [335, 375, 415, 455].map((x) => svg("path", { class: "jolt", d: `M${x} ${y}l-7 16h12l-7 18` }));
  let turned = 0;
  return {
    node: [svg("g", { transform: "translate(306 8) scale(0.42)" }, motor.node), jolts],
    show(noise, passed) {
      motor.turn((turned += 240 * passed));
      for (const one of jolts) one.style.opacity = Math.min(1, noise / 2);
    },
  };
}

function oneWire(names) {
  const paper = volts(296, 528, -3, 6.6, [0, 3.3, 6.6], names.wireVolts);
  const [line, own, motor] = [trace(paper), wire("M150 158H650"), noisy(112)];
  const limit = [svg("path", { class: "goal-line", d: [LINES.high, LINES.low].map((at) => `M${FROM} ${paper.y(at)}H${TO + 12}`).join("") }), [[4.1, "1"], [1.35, "?"], [-0.9, "0"]].map(([at, bit]) => words(TO + 34, paper.y(at), bit, "bit"))];
  const bits = rows(paper, 592, names);
  let clock = 0;
  return {
    node: [own, motor.node, box(30, 116, 134, 84, names.brain), box(640, 116, 134, 84, names.driver), paper.node, limit, line.node, bits.node],
    update(_, { noise }, passed) {
      clock += passed * DRIFT;
      motor.show(noise, passed);
      line.draw((at) => alone(at, noise, clock));
      own.style.stroke = tint(0.5);
      bits.show(SENT.map((_, n) => heardAlone(alone(n + 0.5, noise, clock))));
    },
  };
}

/** Two ways between two x: beside each other, or wound round each other. */
const wound = (from, to, y, twisted) => [-1, 1].map((side) => `M${from} ${y + side * 16}${twisted ? Array.from({ length: 101 }, (_, n) => `L${(from + 20 + ((to - from - 40) * n) / 100).toFixed(1)} ${(y + side * 16 * Math.cos((n / 100) * Math.PI * 10)).toFixed(1)}`).join("") : ""}H${to}`);

function twoWires(names) {
  const [upper, lower] = [volts(250, 412, ...BEARS, [0, 2.5, 5], names.wiresVolts), volts(478, 592, -2.2, 4.2, [0, 2], names.between)];
  const [h, l, gap, motor] = [trace(upper), trace(upper), trace(lower), noisy(104)];
  const pairOf = [wire("", "slim"), wire("", "slim")];
  const said = [words(TO + 6, 0, "H", "small", "start"), words(TO + 6, 0, "L", "small", "start")];
  const bits = rows(lower, 626, names);
  let clock = 0;
  return {
    node: [pairOf, motor.node, box(30, 108, 134, 84, names.brain), box(640, 108, 134, 84, names.driver), upper.node, lower.node, h.node, l.node, gap.node, said, bits.node],
    update(_, { noise, twisted }, passed) {
      clock += passed * DRIFT;
      motor.show(noise, passed);
      wound(160, 644, 150, twisted).forEach((d, n) => {
        pairOf[n].setAttribute("d", d);
        pairOf[n].style.stroke = colour(ZERO[n]);
      });
      const at = (time) => pair(time, noise, clock, twisted);
      h.draw((time) => at(time)[0]);
      l.draw((time) => at(time)[1]);
      gap.draw((time) => at(time)[0] - at(time)[1]);
      const [hy, ly] = at(7.9).map(upper.y);
      const apart = Math.max(13, Math.abs(ly - hy) / 2) * (ly < hy ? -1 : 1); // the two letters never lie on each other
      said.forEach((one, n) => one.setAttribute("y", (hy + ly) / 2 + 8 + (n ? apart : -apart)));
      bits.show(SENT.map((_, n) => heard(at(n + 0.5)[0] - at(n + 0.5)[1])));
    },
  };
}

// ---- 3: anybody may pull them apart ----

const SCALE = { zero: 640, volt: 82 }; // y of 0 V, and units for each volt
const up = (value) => SCALE.zero - value * SCALE.volt;
const [LEFT, RIGHT] = [118, 560];
const WHO = [170, 340, 510]; // x of the three parts

function apart(names) {
  const axis = svg("g", {}, svg("path", { class: "chart-axes", fill: "none", d: `M${LEFT - 22} ${up(4.2)}V${up(0)}${[0, 1, 2, 3, 4].map((one) => `M${LEFT - 32} ${up(one)}h10`).join("")}` }), [0, 1, 2, 3, 4].map((one) => words(LEFT - 40, up(one) + 9, `${one} V`, "small", "end")));
  const pairOf = [wire(""), wire("")];
  const parts = WHO.map((x, n) => {
    const [body, says] = [box(x - 62, 34, 124, 96), words(x, 116, "", "on-dark large")];
    const pulls = [arrow("own"), arrow("own")];
    const joints = [-26, 26].map((off) => svg("circle", { class: "joint-dot", cx: x + off, r: 8 }));
    return { x, body, says, pulls, joints, drops: svg("path", { class: "drop-line" }), node: svg("g", {}, body, words(x, 72, names.trio[n], "on-dark small"), says) };
  });
  const [gap, value, bit] = [svg("path", { class: "gap-line" }), words(RIGHT + 110, 0, "", "large", "start"), words(RIGHT + 110, 0, "", "", "start")];
  const called = [words(RIGHT + 14, 0, "CANH", "small", "start"), words(RIGHT + 14, 0, "CANL", "small", "start")];
  let now = [...ONE];
  return {
    node: [axis, parts.map((one) => one.drops), pairOf, parts.map((one) => [one.joints, one.pulls.map((each) => each.node), one.node]), called, gap, value, bit],
    update(_, { says }, passed) {
      const zero = says.includes(0);
      now = now.map((one, n) => follow(one, (zero ? ZERO : ONE)[n], passed * 7));
      const [h, l] = now.map(up);
      pairOf.forEach((one, n) => {
        one.setAttribute("d", `M${LEFT} ${[h - 3, l + 3][n]}H${RIGHT}`);
        one.style.stroke = colour(now[n]);
      });
      parts.forEach(({ x, body, says: own, pulls, drops, joints }, n) => {
        say(own, String(says[n]));
        body.classList.toggle("meant", says[n] === 0);
        drops.setAttribute("d", `M${x - 26} 130V${h}M${x + 26} 130V${l}`);
        joints[0].setAttribute("cy", h);
        joints[1].setAttribute("cy", l);
        pulls[0].set(x - 26, h + 74, 0, says[n] ? 0 : -66);
        pulls[1].set(x + 26, l - 74, 0, says[n] ? 0 : 66);
      });
      const wide = now[0] - now[1];
      seen(gap, wide > 0.6);
      called[0].setAttribute("y", h - 12);
      called[1].setAttribute("y", l + 30);
      gap.setAttribute("d", `M${RIGHT + 26} ${h}V${l}M${RIGHT + 16} ${h}h20M${RIGHT + 16} ${l}h20`);
      value.setAttribute("y", (h + l) / 2 + 2);
      bit.setAttribute("y", (h + l) / 2 + 36);
      say(value, `${show(wide, 1)} V`);
      say(bit, zero ? names.zero : names.one);
    },
  };
}

// ---- 4: the end of the cable ----

const LONG = 40; // m
const RUN = 1.5; // s in the picture for one way
const [START, END, FLOOR, TALL] = [110, 640, 450, 150]; // x of the two ends, y of the line, and how high the jolt is
const hump = (x, high) => Array.from({ length: 41 }, (_, n) => (n - 20) * 2.6).map((off) => [x + off, FLOOR - high * Math.cos((off / 52) * (Math.PI / 2)) ** 2]).filter(([at]) => at >= START && at <= END);
const drawn = (points) => (points.length > 1 ? `M${points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}` : "");

function comesBack(names) {
  const [there, back] = [svg("path", { class: "wave-there" }), svg("path", { class: "wave-back" })];
  const cableOf = [wire(`M${START} 180H${END}`), wire(`M${START} 232H${END}`)];
  const end = svg("path", { class: "end-ohms", d: `M${END} 180V232` });
  const plug = svg("rect", { class: "resistor-body", x: END - 15, y: 178, width: 30, height: 56, rx: 7 });
  const [ohm, time, size, metres, why] = [words(END + 28, 216, "", "", "start"), words(START + 16, 592, "", "", "start"), words(START, 642, "", "large", "start"), words((START + END) / 2, 116, `${LONG} m`), words(START, 684, "", "small", "start")];
  return {
    long: 2 * RUN + 0.3,
    node: [cableOf, end, plug, box(20, 160, 90, 92, names.brain, "small"), ohm, metres, svg("path", { class: "race-start", d: `M${START} ${FLOOR + 146}V${FLOOR - 160}M${END} ${FLOOR + 146}V${FLOOR - 160}` }), svg("path", { class: "zero-line", d: `M${START} ${FLOOR}H${END}` }), words(START, 276, names.runs, "small", "start"), there, back, time, size, why],
    update(at, { ohms, open }) {
      const share = echo(open ? Infinity : ohms);
      const way = at / RUN; // 1 at the far end, 2 back again
      seen(plug, !open);
      seen(end, !open);
      cableOf.forEach((one, n) => (one.style.stroke = colour(ZERO[n])));
      say(ohm, open ? names.open : `${ohms} Ω`);
      there.setAttribute("d", way < 1.12 ? drawn(hump(START + way * (END - START), TALL)) : "");
      back.setAttribute("d", way > 0.9 && Math.abs(share) > 0.015 ? drawn(hump(END - (way - 1) * (END - START), TALL * share)) : "");
      say(time, names.after.replace("{v}", Math.round(Math.min(2, way) * LONG * SLOW)));
      const [percent, turned] = [Math.round(Math.abs(share) * 100), share < 0];
      say(size, way < 1 ? "" : percent ? (turned ? names.turnedBack : names.comesBack).replace("{v}", percent) : names.nothingBack);
      say(why, way >= 1 && !percent ? names.why : "");
    },
  };
}

// ---- Practice 1: read a pair ----

function measured(names) {
  const [y, x] = [(value) => 560 - value * 110, [250, 550]];
  const bars = MEASURED.map((value, n) => svg("g", {}, svg("rect", { fill: colour(value), x: x[n] - 60, y: y(value), width: 120, height: value * 110 }), words(x[n], y(value) - 18, `${value} V`, "large"), words(x[n], 604, ["CANH", "CANL"][n])));
  const gap = svg("path", { class: "gap-line", d: `M400 ${y(MEASURED[0])}V${y(MEASURED[1])}M388 ${y(MEASURED[0])}h24M388 ${y(MEASURED[1])}h24` });
  const says = words(420, y(1.9), "", "large", "start");
  return {
    node: [svg("path", { class: "zero-line", d: "M150 560H650" }), bars, gap, says],
    update: (_, { told }) => say(says, told ? `${show(MEASURED[0] - MEASURED[1], 1)} V` : "? V"),
  };
}

export const VOLTS = { "learn-0": oneWire, "learn-1": twoWires, "learn-2": apart, "learn-3": comesBack, "practice-0": measured };
