// The screens with numbers: the duty on a scope, the mean as an area that is levelled out, the speed that comes of it, what an eye and an ear make of it, and what too many changes cost.

import { say, svg, text, tint } from "../drawing/draw.js";
import { scope } from "../drawing/scope.js";
import { thermometer, waves } from "../drawing/heat.js";
import { ladder } from "../drawing/ladder.js";
import { to220 } from "../drawing/mosfet.js";
import { span } from "../drawing/papers.js";
import { gearMotor, led, place } from "../drawing/parts.js";
import { SLOW, robot } from "../drawing/robot.js";
import { sheet } from "../drawing/sheet.js";
import { ASKED, BATTERY, CELL, FIRST, FREE_SPEED, HEARD, HOTTEST, ROOM, STEADY, TOP, UNO, changes, dash, inWatts, mean, show, speed, written } from "./pwm.js";

const said = (x, y, words = "", kind = "row-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const line = (kind, d = "") => svg("path", { class: kind, d });
const box = (kind, x, y, width, height, more = {}) => svg("rect", { class: kind, x, y, width, height, ...more });
const seen = (one, on) => (one.style.display = on ? "" : "none");
const ease = (share) => share * share * (3 - 2 * share);

/** On and off as the corners of a line on a paper: `rounds` of `each`, on for the share `duty`. */
const blocks = (duty, each, rounds, volts = BATTERY) => Array.from({ length: rounds }, (_, n) => [[n * each, 0], [n * each, volts], [(n + duty) * each, volts], [(n + duty) * each, 0]]).flat().concat([[rounds * each, 0]]);

// ---- 3: duty on the scope ----

export const PERIOD = 2; // ms
const SCREEN = { volts: 2, seconds: 0.0005, level: 3, rising: true, single: false, zero: 2 }; // how the scope stands

function duties(names) {
  const own = scope();
  const [from, wide, low] = [202, 224, 370]; // on its screen: where the trigger fires, how wide one round is, and where 0 V is
  const [on, all] = [line("span-line"), line("span-line", `M${from} ${low + 66}h${wide}m-10 -8l10 8l-10 8M${from + 10} ${low + 58}l-10 8l10 8`)];
  const word = said(0, low + 45, names.on, "span-word", "start");
  const marks = svg("g", {}, on, all, word, said(from + wide + 14, low + 75, names.period, "span-word", "start"));
  let time = 0;
  return {
    node: svg("g", { transform: "translate(14 60)" }, own.node, marks),
    open: () => own.arm((time = 0)),
    update(_, { duty }, passed) {
      time += passed;
      own.look([{ at: (now) => ((((now * 1000) / PERIOD) % 1) + 1) % 1 < duty / 100 ? BATTERY : 0, full: BATTERY }], time, SCREEN);
      const long = (wide * duty) / 100;
      on.setAttribute("d", duty ? `M${from} ${low + 36}h${long}m-8 -7l8 7l-8 7M${from + 8} ${low + 29}l-8 7l8 7` : "");
      word.setAttribute("x", from + long + 14);
    },
  };
}

// ---- 4: the mean ----

/** Where a block goes that stands above the mean, `up` cells high in the quarter `along`, when `count` quarters are on: [quarter, height, s that it waits]. */
const GOES = { 1: (along, up) => [up, 0, 0], 2: (along, up) => [along + 2, up - 2, 0], 3: (along) => [3, 2 - along, (2 - along) * 0.55] };
const [HOLDS, MOVES] = [0.7, 1.1]; // s until the first one leaves, and that each is on its way

/** Four blocks for each quarter of a round that is on, each a cell high. What stands above the mean slides aside and falls into the gaps. */
function levelled(names) {
  const [left, right, top, foot, rounds] = [236, 740, 96, 576, 2];
  const paper = sheet({ left, right, top, foot, across: { name: names.milli, to: rounds * PERIOD, marks: [0, 1, 2, 3, 4] }, up: { at: 210, name: names.volts, to: BATTERY, marks: [0, CELL, 3, 4.5, BATTERY] } });
  const [wide, high] = [(right - left) / rounds / 4, (foot - top) / 4];
  const battery = ladder({ x: 88, foot, step: high, count: 4 });
  const tiles = Array.from({ length: rounds * 16 }, () => box("volt-block", 0, 0, wide, high));
  const [goal, says] = [line("goal-line"), said(right - 8, 0, "", "row-volts on-paper", "end")];
  let [time, last] = [0, ""];
  const draw = (count, time) => {
    let used = 0;
    for (let round = 0; round < rounds; round++) for (let along = 0; along < count; along++) for (let up = 0; up < 4; up++) {
      const [aside, down, waits] = up < count ? [along, up, 0] : GOES[count](along, up);
      const part = Math.max(0, Math.min(1, (time - HOLDS - waits) / MOVES)) * 2;
      const [x, y] = [along + (aside - along) * ease(Math.min(1, part)), up + (down - up) * ease(Math.max(0, part - 1))];
      const one = tiles[used++];
      one.setAttribute("x", left + (round * 4 + x) * wide);
      one.setAttribute("y", foot - (y + 1) * high);
      one.style.fill = tint((y + 0.5) / 4);
      seen(one, true);
    }
    for (const one of tiles.slice(used)) seen(one, false);
  };
  return {
    node: [battery.node, paper.node, tiles, goal, says],
    open: () => ([time, last] = [0, ""]),
    update(_, { quarter, tried }, passed) {
      const mark = `${quarter} ${tried}`;
      if (mark !== last) [time, last] = [0, mark];
      time += passed;
      const level = tried && time > HOLDS + MOVES + (quarter === 3 ? 1.1 : 0);
      draw(quarter, tried ? time : 0);
      battery.show(level ? quarter : 4);
      const y = paper.y(quarter * CELL);
      goal.setAttribute("d", level ? `M${left} ${y}H${right}` : "");
      says.setAttribute("y", y - 14);
      say(says, level ? `${show(quarter * CELL)} V` : "");
    },
  };
}

// ---- 7: speed over duty ----

const [STANDS, VOLT] = [236, 32]; // y where the two bars stand, and units for a volt

/** Volts as a bar: below what the rubbing takes, above it what makes speed. */
function split(x) {
  const [rubs, turns] = [box("rubs", x, 0, 92, 0), box("turns", x, 0, 92, 0)];
  const [below, above, says] = [said(x + 104, STANDS - 10, "", "goal-word", "start"), said(x + 46, 0, "", "bar-word"), said(x + 46, 0, "", "row-word")];
  return {
    node: svg("g", {}, rubs, turns, below, above, says),
    show(volts, rpm) {
      const [low, high] = [Math.min(volts, FIRST), Math.max(0, volts - FIRST)];
      const middle = STANDS - low * VOLT;
      for (const [one, y, tall] of [[rubs, middle, low], [turns, middle - high * VOLT, high]]) {
        one.setAttribute("y", y);
        one.setAttribute("height", tall * VOLT);
      }
      say(below, volts < FIRST ? "" : `${show(FIRST)} V`);
      above.setAttribute("y", middle - (high * VOLT) / 2 + 9);
      say(above, high > 1.1 ? `${show(high)} V` : "");
      says.setAttribute("y", middle - high * VOLT - 14);
      say(says, `${show(rpm, 0)} rpm`);
    },
  };
}

function speeds(names) {
  const paper = sheet({ left: 130, right: 740, top: 330, foot: 604, across: { name: names.duty, to: 100, marks: [0, 25, 50, 75, 100], show: (value) => `${value} %` }, up: { at: 40, name: names.speed, to: 250, marks: [0, 50, 100, 150, 200, 250] } });
  const motor = gearMotor();
  const [drawn, dot, asks] = [line("drawn robot-line"), svg("circle", { class: "chart-dot", r: 12 }), said(590, 150, "? rpm", "row-volts")];
  const guess = line("guess-line", paper.line([[0, 0], [100, FREE_SPEED]]));
  const [whole, own] = [split(420), split(610)];
  const bars = svg("g", {}, line("chart-axes", `M404 ${STANDS}H784`), whole.node, own.node, [[466, "6 V"], [656, ""]].map(([x, words]) => said(x, STANDS + 34, words, "row-word")));
  const under = bars.lastChild;
  whole.show(BATTERY, FREE_SPEED);
  let [angle, time] = [0, 0];
  return {
    node: [svg("g", { transform: "translate(20 60) scale(0.88)" }, motor.node), asks, bars, paper.node, guess, drawn, dot],
    open: () => (time = 0),
    update(_, { duty, tried }, passed) {
      time = tried ? time + passed : 0;
      const [volts, share] = [mean(duty / 100), Math.min(1, time / 1.4)];
      const rpm = speed(volts);
      motor.turn((angle += (rpm / 60) * 2 * Math.PI * SLOW * passed));
      own.show(volts, rpm);
      say(under, `${show(volts)} V`);
      seen(asks, !tried);
      seen(bars, tried);
      seen(dot, tried);
      drawn.setAttribute("d", tried ? paper.line(span(0, 100 * share).map((one) => [one, speed(mean(one / 100))])) : "");
      dot.setAttribute("transform", `translate(${paper.x(duty)} ${paper.y(rpm)})`);
    },
  };
}

// ---- 8: the eye ----

const [NIGHT, MILLI] = [{ x: 40, y: 92, width: 720, height: 170 }, 2]; // the dark picture, and units for a mm in it

/** An LED moved past in the dark writes its on and off side by side. Nothing here flashes. */
function eye(names) {
  const id = "night";
  const dashes = line("light-dash");
  const [ring, lamp] = [svg("circle", { class: "moved-led", r: 13 }), led()];
  const verdict = said(330, 470, "", "row-volts", "start");
  const calm = said(330, 516, "", "row-word", "start");
  let time = 0;
  return {
    node: [svg("clipPath", { id }, box("", NIGHT.x, NIGHT.y, NIGHT.width, NIGHT.height, { rx: 14 })), said(40, 68, names.moved, "row-word", "start"), box("night", NIGHT.x, NIGHT.y, NIGHT.width, NIGHT.height, { rx: 14 }), svg("g", { "clip-path": `url(#${id})` }, dashes), ring,
      said(40, 356, names.still, "row-word", "start"), svg("g", { transform: "translate(120 470)" }, lamp.node), verdict, calm],
    open: () => (time = 0),
    update(_, { flicker }, passed) {
      time = (time + passed / 2.6) % 1.25;
      const each = dash(flicker) * MILLI;
      const reach = Math.min(1, time) * NIGHT.width;
      const y = NIGHT.y + NIGHT.height / 2;
      dashes.setAttribute("d", Array.from({ length: Math.ceil(reach / each) }, (_, n) => `M${(NIGHT.x + n * each).toFixed(1)} ${y}H${(NIGHT.x + Math.min(reach, (n + 0.5) * each)).toFixed(1)}`).join(""));
      ring.setAttribute("transform", `translate(${NIGHT.x + reach} ${y})`);
      lamp.shine(0.6);
      say(verdict, flicker < STEADY ? names.trembles : names.steady);
      say(calm, `${flicker} Hz`);
    },
  };
}

// ---- 10: the ear ----

const DECADES = [1, 10, 100, 1000, 10000, 100000];

/** What the motor's coil does to the air: waves, the nearer the faster, and a ruler on which each step is ten times as many. */
function ear(names) {
  const [left, right, y] = [60, 740, 540];
  const x = (hertz) => left + (Math.log10(hertz) / 5) * (right - left);
  const motor = gearMotor();
  const arcs = Array.from({ length: 24 }, () => line("sound-arc"));
  const mark = svg("path", { class: "ruler-mark", d: "M0 0l-13 -24h26z" });
  const [says, verdict] = [said(0, 0, "", "row-volts"), said(596, 74, "", "row-volts")];
  const zone = (from, to, words, kind) => [box(`zone ${kind}`, x(from), y - 58, x(to) - x(from), 58), said((x(from) + x(to)) / 2, y - 22, words, "zone-word")];
  let time = 0;
  return {
    node: [svg("g", { transform: "translate(20 118) scale(0.92)" }, motor.node), arcs, verdict, zone(1, HEARD[0], names.jerks, "bad"), zone(...HEARD, names.hears, "heard"), zone(HEARD[1], 100000, names.quiet, "good"),
      line("chart-axes", `M${left} ${y}H${right}${DECADES.map((one) => `M${x(one)} ${y}v11`).join("")}`), DECADES.map((one, n) => said(x(one) - (n === 5 ? 8 : 0), y + 44, ["1 Hz", "10 Hz", "100 Hz", "1 kHz", "10 kHz", "100 kHz"][n], "chart-word")), mark, says],
    update(_, { sounds, plays }, passed) {
      time += passed;
      const near = 150 / Math.log10(sounds) ** 2.6; // units from one wave to the next: closer when it is higher, not to scale
      const loud = sounds < HEARD[1];
      arcs.forEach((one, n) => {
        const r = 40 + ((n * near * 2 + time * 46) % (arcs.length * near * 2));
        one.setAttribute("d", r < 330 ? `M${400 + r * 0.8} ${216 - r * 0.6}A${r} ${r} 0 0 1 ${400 + r * 0.8} ${216 + r * 0.6}` : "");
        one.style.opacity = (1 - r / 340) * (plays ? 1 : loud ? 0.6 : 0.28);
      });
      motor.turn(time * 1.3);
      mark.setAttribute("transform", `translate(${x(sounds)} ${y - 60})`);
      says.setAttribute("x", Math.min(660, Math.max(120, x(sounds))));
      says.setAttribute("y", y - 94);
      say(says, sounds < 1000 ? `${sounds} Hz` : `${sounds / 1000} kHz`);
      say(verdict, names.pitch[sounds]);
    },
  };
}

// ---- 11: too fast ----

/** One round of the volts on the MOSFET. While they change, the whole current flows on: only that costs heat. */
function busy(names, asked = null) {
  const [left, right, foot, high] = [70, 740, 316, 206];
  const wide = right - left;
  const [area, volts, axis] = [line("power"), line("volts-line"), line("chart-axes", `M${left} ${foot - high - 24}V${foot}H${right}`)];
  const [each, watts, warmer, part] = [said((left + right) / 2, foot + 44, "", "sheet-name"), said(70, 520, "", "row-volts", "start"), said(70, 576, "", "row-volts", "start"), to220(7.4, "", 5)];
  const [glass, steam] = [thermometer({ x: 640, foot: 640, tall: 200, low: 0, high: 240, limit: HOTTEST }), waves({ count: 5, gap: 30 })];
  const ends = [[BATTERY, foot - high], [0, foot]].map(([value, y]) => said(left - 16, y + 9, String(value), "chart-word", "end"));
  const title = said(left - 30, 62, names.onPart, "sheet-name", "start");
  const compared = svg("g", {}, [[names.before, "1 kHz", names.whistles, ROOM + changes(1000).warmer], [names.now, `${asked} kHz`, names.quiet, ROOM + changes((asked ?? 0) * 1000).warmer]].map(([when, often, sounds, warm], n) => [40, 180, 340, 600].map((x, i) => said(x, 130 + n * 80, [when, often, sounds, `${show(warm, 0)} °C`][i], i % 2 ? "row-volts" : "row-word", "start"))));
  const words = svg("g", {}, said(0, foot - 22, names.on, "zone-word"), said(0, foot - 22, names.off, "zone-word"));
  volts.style.stroke = tint(1);
  return {
    node: [title, compared, area, axis, ends, volts, words, each, watts, warmer, place(part.node, 430, 640), place(steam.node, 430, 480), glass.node],
    update(_, { khz, told }, passed) {
      const now = asked ?? khz;
      const { share, watts: heat, warmer: more } = changes(now * 1000);
      const ramp = (share / 2) * wide;
      const flat = (wide - 2 * ramp) / 2;
      const [a, b, c] = [left + ramp, left + ramp + flat, left + 2 * ramp + flat]; // it opens, is on, shuts, is off
      area.setAttribute("d", `M${left} ${foot}V${foot - high}L${a} ${foot}ZM${b} ${foot}L${c} ${foot - high}V${foot}Z`);
      volts.setAttribute("d", `M${left} ${foot - high}L${a} ${foot}H${b}L${c} ${foot - high}H${right}`);
      [(a + b) / 2, (c + right) / 2].forEach((middle, n) => {
        words.children[n].setAttribute("x", middle);
        seen(words.children[n], flat > 90);
      });
      const open = asked === null || told;
      for (const one of [title, area, volts, axis, ...ends, words, each, watts]) seen(one, open);
      seen(compared, !open);
      say(each, `${names.round}: ${show(1000 / now, now < 30 ? 0 : 1)} µs`);
      say(watts, `${now} kHz`);
      say(warmer, open ? `${inWatts(heat)} W` : "");
      steam.move(heat * 1.7, passed);
      glass.show(ROOM + more);
    },
  };
}

// ---- 12: a brain's number, and the pulse that is no duty ----

const HORN = [1, 1.5, 2]; // ms, one after the other

function numbers(names) {
  const paper = sheet({ left: 130, right: 740, top: 96, foot: 330, across: { name: names.milli, to: 4, marks: [0, 1, 2, 3, 4] }, up: { at: 40, name: names.volts, to: 7, marks: [0, 3, 6] } });
  const [signal, level, says] = [line("volts-line"), line("goal-line"), said(732, 0, "", "row-volts on-paper", "end")];
  signal.style.stroke = tint(1);
  const [left, right, y] = [130, 740, 560];
  const x = (value) => left + written(value) * (right - left);
  const [bar, mark, number] = [box("volt-block", left, y - 40, 0, 40), svg("path", { class: "ruler-mark", d: "M0 0l-13 -24h26z" }), said(0, y - 78, "", "row-volts")];
  const marks = [0, 64, 128, 192, TOP];
  const code = svg("g", {}, paper.node, signal, level, says, box("ruler-box", left, y - 40, right - left, 40), bar, line("chart-axes", marks.map((one) => `M${x(one)} ${y}v11`).join("")), marks.map((one) => said(x(one), y + 44, String(one), "chart-word")), mark, number, said(435, y + 96, names.number, "sheet-name"));
  const lane = sheet({ left: 130, right: 740, top: 110, foot: 250, across: { name: names.milli, to: 44, marks: [0, 20, 40] }, up: { at: 40, name: names.servoWire, to: 6, marks: [0, 5] } });
  const [pulses, horn, length] = [line("volts-line"), svg("g", {}, svg("path", { class: "servo-horn", d: "M-15 0L-9 -108A9 9 0 0 1 9 -108L15 0A15 15 0 0 1 -15 0Z" }), svg("circle", { class: "servo-hub", r: 9 })), said(560, 470, "", "row-volts", "start")];
  pulses.style.stroke = tint(1);
  const servo = svg("g", {}, lane.node, pulses, box("plastic-box", 250, 500, 230, 120, { rx: 10 }), svg("g", { transform: "translate(320 500)" }, horn), length, said(560, 520, "", "row-word", "start"));
  let time = 0;
  return {
    node: [code, servo],
    open: () => (time = 0),
    update(_, { value, servo: hobby }, passed) {
      time += passed;
      seen(code, !hobby);
      seen(servo, hobby);
      const duty = written(value);
      const each = 1000 / UNO;
      signal.setAttribute("d", paper.line(duty === 0 ? [[0, 0], [4, 0]] : duty === 1 ? [[0, BATTERY], [4, BATTERY]] : blocks(duty, each, 2).map(([at, volts]) => [Math.min(4, at), volts])));
      const own = paper.y(mean(duty));
      level.setAttribute("d", `M130 ${own}H740`);
      says.setAttribute("y", own - 12);
      say(says, `${show(mean(duty))} V`);
      bar.setAttribute("width", x(value) - left);
      bar.style.fill = tint(duty);
      mark.setAttribute("transform", `translate(${x(value)} ${y - 42})`);
      number.setAttribute("x", x(value));
      say(number, String(value));
      const long = HORN[Math.floor(time / 1.7) % HORN.length];
      pulses.setAttribute("d", lane.line([0, 20, 40].flatMap((at) => [[at, 0], [at, 5], [at + long, 5], [at + long, 0]]).concat([[44, 0]])));
      horn.style.transform = `rotate(${(long - 1.5) * 90}deg)`;
      say(length, `${long} ms`);
    },
  };
}

// ---- Practice ----

function asked(names) {
  const { volts, on, round } = ASKED;
  const paper = sheet({ left: 130, right: 740, top: 130, foot: 560, across: { name: names.milli, to: 2 * round, marks: [0, 2, 4, 6, 8, 10], squares: span(0, 10, 10) }, up: { at: 40, name: names.volts, to: 6, marks: [0, 1, 2, 3, 4, 5, 6] } });
  const corners = blocks(on / round, round, 2, volts);
  const [area, own, level, says] = [svg("path", { class: "volt-area", d: `${paper.line(corners)}Z` }), line("volts-line", paper.line(corners)), line("goal-line", `M130 ${paper.y((volts * on) / round)}H740`), said(732, paper.y((volts * on) / round) - 14, `${show((volts * on) / round)} V`, "row-volts on-paper", "end")];
  own.style.stroke = tint(volts / BATTERY);
  area.style.fill = tint(volts / BATTERY);
  return { node: [paper.node, area, own, level, says], update: (_, { told }) => [level, says].forEach((one) => seen(one, told)) };
}

/** Four signals. Only one has the mean that is asked for. */
const FOUR = [{ duty: 0.7, each: 5, volts: 6 }, { duty: 0.3, each: 2.5, volts: 6 }, { duty: 0.3, each: 5, volts: 3 }, { duty: 0.5, each: 5, volts: 6 }];
function four(names) {
  const all = FOUR.map(({ duty, each, volts }, n) => {
    const [left, foot] = [70 + (n % 2) * 372, 300 + Math.floor(n / 2) * 320];
    const paper = sheet({ left, right: left + 310, top: foot - 190, foot, across: { to: 10, marks: [0, 5, 10], squares: [0, 2.5, 5, 7.5, 10], show: () => "" }, up: { to: 6, marks: [0, 3, 6] } });
    const own = line("volts-line", paper.line(blocks(duty, each, 10 / each, volts)));
    own.style.stroke = tint(volts / BATTERY);
    const y = paper.y(volts * duty);
    const level = svg("g", {}, line("goal-line", `M${left} ${y}h310`), said(left + 304, y - 10, `${show(volts * duty)} V`, "row-volts on-paper", "end"));
    return { level, node: svg("g", {}, paper.node, own, level, said(left + 4, foot - 210, "ABCD"[n], "small-name", "start")) };
  });
  return { node: [all.map((one) => one.node), said(400, 676, names.same, "sheet-name")], update: (_, { tried }) => all.forEach((one) => seen(one.level, tried)) };
}

/** A robot at two numbers: whether the mean reaches the volts that the motor needs to turn at all. */
const TWO = [20, 120];
function stuck(names) {
  const [foot, volt] = [590, 128]; // where 0 V is, and units for a volt
  const y = (volts) => foot - volts * volt;
  const bars = TWO.map((value, n) => {
    const [x, volts] = [150 + n * 330, mean(written(value))];
    const own = robot();
    const [bar, says] = [box("volt-block", x, y(volts), 110, foot - y(volts)), said(x + 126, y(volts) + 16, `${show(volts)} V`, "row-volts", "start")];
    bar.style.fill = tint(volts / BATTERY);
    return { bar, says, turn: own.turn, moves: speed(volts) > 0, node: svg("g", {}, svg("g", { transform: `translate(${x + 55} 186)` }, own.node), said(x + 55, 634, String(value), "row-volts"), bar, says) };
  });
  const goal = svg("g", {}, line("goal-line", `M100 ${y(FIRST)}H740`), said(740, y(FIRST) - 12, `${show(FIRST)} V`, "goal-word", "end"));
  let angle = 0;
  return {
    node: [line("ground-line", "M60 186H740"), line("chart-axes", `M100 ${foot}H740`), bars.map((one) => one.node), goal, said(420, 680, names.number, "sheet-name")],
    update(_, { told }, passed) {
      angle += passed * 1.6;
      for (const { bar, says, turn, moves } of bars) {
        if (moves) turn(angle);
        for (const one of [bar, says]) seen(one, told);
      }
      seen(goal, told);
    },
  };
}

export const GRAPHS = { "learn-2": duties, "learn-3": levelled, "learn-6": speeds, "learn-7": eye, "learn-9": ear, "learn-10": (names) => busy(names), "learn-11": numbers, "practice-0": asked, "practice-1": four, "practice-2": (names) => busy(names, 150), "practice-3": stuck };
