// The first half of Learn, and its last screen: a counter, a compare value, and the pin that follows from the two. Each scene is one screen: papers.js says what it has to have.

import { follow, say, svg, text } from "../drawing/draw.js";
import { inside } from "../drawing/inside.js";
import { jobs } from "../drawing/jobs.js";
import { lane } from "../drawing/lanes.js";
import { papers } from "../drawing/papers.js";
import { led } from "../drawing/parts.js";
import { plate } from "../drawing/sheet.js";
import { CHANGE, CLOCK, beatsFor, changed, isOn, mostBits, rounds, show } from "./timer.js";

export const word = (x, y, words = "", kind = "", anchor = "middle") => text(x, y, words, { class: `timer-word ${kind}`, "text-anchor": anchor });
export const box = (kind, x, y, width, height, rx = 10) => svg("rect", { class: kind, x, y, width, height, rx });
export const seen = (one, is) => one.classList.toggle("away", !is);
export const line = (kind, d = "") => svg("path", { class: kind, d });

const WAITS = 5; // s of the delay
/** Learn 1: the program waits, and the timer goes on switching the pin. */
export function whoSwitches(names) {
  const chip = inside(names, { x: 40, y: 4 });
  const [x, y] = chip.leg;
  const lamp = led();
  const lanes = jobs({ left: 170, top: 546, names: [names.program, names.pin.replace("{n}", 4)], high: 42, gap: 8, to: WAITS, marks: [0, 1, 2, 3, 4, 5], show: (time) => `${time} s` });
  const pulses = Array.from({ length: 74 }, (_, n) => ({ lane: 1, from: (n * WAITS) / 74, to: ((n + 0.42) * WAITS) / 74, kind: "on" }));
  const [asks, mark] = [word(465, 630, "?", "large"), word(x + 200, 494, "?", "large")];
  let [time, glows] = [0, 0];
  return {
    node: [line("timer-wire", `M${x} ${y}V${y + 34}h64`), line("timer-wire low", `M${x + 64} ${y + 78}h-130`), chip.node, svg("g", { transform: `translate(${x + 64} ${y + 34})` }, lamp.node), word(x - 80, y + 87, "0 V", "small", "end"), lanes.node, asks, mark],
    open: () => ([time, glows] = [0, 0]),
    update(_, { tried }, seconds) {
      time = (time + seconds * 1.6) % (WAITS + 1);
      chip.lid(1);
      chip.walk([]);
      chip.light(tried ? ["timer", "pin"] : ["processor"]);
      const waits = { lane: 0, from: 0.12, to: WAITS, kind: "waits", words: names.waits };
      lanes.show([{ lane: 0, from: 0, to: 0.12, kind: "job" }, waits, ...(tried ? pulses : [])], Math.min(WAITS, time));
      glows = follow(glows, tried ? 0.4 : 0, seconds * 8);
      lamp.shine(glows);
      for (const one of [asks, mark]) seen(one, !tried);
    },
  };
}

/**
 * The dashed line that is the compare value has its number at the scale, for the stairs cross every other place.
 */
const legend = (names, y) => svg("g", {}, line("compare-line", `M514 ${y - 9}h52`), word(764, y, names.compareWord, "", "end"));

/**
 * The counter as stairs, two rounds of it, with a yellow band where the pin is on, and the pin itself below. `to(beat)` puts the hand at a beat.
 * `show({ compare, on, until })`: where the dashed line stands, whether the pin is on in each beat, up to which beat that is drawn, and in `was` where the line stood in each beat, if it has moved.
 */
function stairs({ top, high = 130, foot = 440, pin = 610, named = true }, names) {
  const [LEFT, RIGHT, ROUNDS] = [112, 764, 2];
  const beats = ROUNDS * (top + 1);
  const each = (RIGHT - LEFT) / beats;
  const unit = (foot - high) / (top + 1);
  const [x, y] = [(beat) => LEFT + beat * each, (count) => foot - count * unit];
  const counts = Array.from({ length: beats }, (_, beat) => beat % (top + 1));
  const bands = counts.map((_, beat) => box("beat-on", x(beat), high, each, pin - high, 0));
  const way = counts.map((count, beat) => `${beat ? "V" : `M${LEFT} `}${y(count)}H${x(beat + 1)}`).join("");
  const [below, compared, number, hand] = [counts.map((count, beat) => word(x(beat + 0.5), foot + 30, count, "tiny")), line("compare-line"), plate(), box("beat-now", 0, high, each, pin - high, 0)];
  const marks = [0, top].map((count) => ({ count, node: word(LEFT - 14, y(count) + 9, count, "small", "end") }));
  const [out, low, name] = [line("lane-line"), line("lane-low", `M${LEFT} ${pin}H${RIGHT}`), word(LEFT - 14, pin - 22, names.pinWord, "small", "end")];
  return {
    node: svg("g", {}, bands, line("stairs-floor", `M${LEFT} ${foot}H${RIGHT}`), marks.map((one) => one.node), hand, line("stairs-line", way), compared, below, low, out, name, named ? legend(names, high - 22) : [], number.node),
    beats, counts,
    to: (beat) => hand.setAttribute("x", x(beat)),
    show({ compare, on, until = beats, was = null }) {
      bands.forEach((one, beat) => seen(one, on[beat] && beat < until));
      compared.setAttribute("d", was ? was.map((one, beat) => `${beat ? "V" : `M${LEFT} `}${y(one)}H${x(beat + 1)}`).join("") : `M${LEFT} ${y(compare)}H${RIGHT}`);
      number.to(LEFT - 46, y(compare), String(compare));
      for (const { count, node } of marks) seen(node, Math.abs(y(count) - y(compare)) > 34); // the plate would cover it
      out.setAttribute("d", counts.slice(0, until).map((_, beat) => `${beat ? "V" : `M${LEFT} `}${pin - (on[beat] ? 62 : 0)}H${x(beat + 1)}`).join(""));
    },
  };
}

const BEAT = 0.34; // s for one beat, when it goes on by itself
/** Learn 2: a slow counter, asked in each beat. */
export function comparing(names) {
  const own = stairs({ top: 7 }, names);
  const [question, answer] = [word(112, 62, "", "large", "start"), word(764, 62, "", "large", "end")];
  return {
    node: [own.node, question, answer],
    update(_, { compare, beat }) {
      const now = beat % own.beats;
      const count = own.counts[now];
      const on = isOn(count, compare);
      own.show({ compare, on: own.counts.map((one) => isOn(one, compare)) });
      own.to(now);
      say(question, names.asks.replace("{a}", count).replace("{b}", compare));
      say(answer, on ? names.yes : names.no);
    },
  };
}

/** Learn 3: a round with the top 9. Until the learner has answered, only the counter runs. */
export function ninePlusOne(names) {
  const own = stairs({ top: 9 }, names);
  const [face, digit, called] = [box("counter-face", 300, 200, 200, 190, 14), word(400, 330, "", "huge"), word(400, 170, names.counter, "strong")];
  const bracket = [line("span-line", "M112 96v-22H438v22"), word(275, 58, "", "strong")];
  return {
    node: [own.node, bracket, face, digit, called],
    update(_, { tried, compareTen, beat }) {
      const now = beat % own.beats;
      for (const one of [own.node, ...bracket]) seen(one, tried);
      for (const one of [face, digit, called]) seen(one, !tried);
      say(digit, own.counts[now]);
      say(bracket[1], names.oneRound.replace("{n}", 10));
      own.show({ compare: compareTen, on: own.counts.map((one) => isOn(one, compareTen)) });
      own.to(now);
    },
  };
}
/** Beats go on by themselves so fast, until the learner takes them by hand. */
export const PACE = BEAT;

const WINDOW = 4; // ms on the paper
/** Learn 4: the counter as a slope, for it has too many steps to draw, and the pin below. */
export function threeNumbers(names) {
  const [paper] = papers([{ top: 74, foot: 420 }], { from: 0, to: WINDOW, marks: [0, 1, 2, 3, 4], name: names.milli }, [{ from: 0, to: 2000, marks: [0, 1000, 2000], show: (n) => show(n), name: names.counter }]);
  const [bands, slope, compared, dot] = [line("on-area"), line("stairs-line"), line("compare-line"), svg("circle", { class: "slope-dot", r: 11 })];
  const out = lane({ left: 130, right: 740, foot: 640, high: 66, name: names.pinWord });
  let gone = 0;
  return {
    node: [paper.node, bands, slope, compared, dot, out.node, legend(names, 48)],
    update(_, { prescaler, top, compareMany }, seconds) {
      gone = (gone + seconds * 0.7) % WINDOW;
      const round = 1000 / rounds(CLOCK, prescaler, top); // ms
      const on = (Math.min(compareMany, top + 1) / (top + 1)) * round;
      const all = Array.from({ length: Math.ceil(WINDOW / round) }, (_, n) => n * round);
      const cut = (time) => Math.min(WINDOW, time);
      const high = (time) => ((time % round) / round) * (top + 1);
      slope.setAttribute("d", all.map((from) => paper.line([[from, 0], [cut(from + round), ((cut(from + round) - from) / round) * (top + 1)], ...(from + round < WINDOW ? [[from + round, 0]] : [])])).join(""));
      bands.setAttribute("d", all.filter((from) => on > 0 && from < WINDOW).map((from) => `M${paper.x(from)} 74H${paper.x(cut(from + on))}V420H${paper.x(from)}Z`).join(""));
      compared.setAttribute("d", `M130 ${paper.y(compareMany)}H740`);
      paper.tell([{ value: compareMany, words: String(compareMany) }]);
      dot.setAttribute("cx", paper.x(gone));
      dot.setAttribute("cy", paper.y(high(gone)));
      out.show((at) => at % round < on, 0, WINDOW);
    },
  };
}

/** Learn 5, and the same in Practice: how many steps each number of bits has, and the beats that are there. */
export function fineness(names, { clock = CLOCK, fixed = null } = {}) {
  const [LEAST, MOST, LEFT, EACH, HIGH] = [8, 16, 176, 58, 64];
  const long = (bits) => (bits - LEAST + 1.4) * EACH;
  const rows = Array.from({ length: MOST - LEAST + 1 }, (_, n) => {
    const bits = MOST - n;
    const top = 26 + n * HIGH;
    return { bits, node: svg("g", { class: "bits-row" }, word(LEFT - 16, top + 36, names.bits.replace("{n}", bits), "", "end"), box("bits-bar", LEFT, top, long(bits), HIGH - 14, 6), word(LEFT + 12, top + 36, show(2 ** bits), "strong", "start")) };
  });
  const [limit, called] = [line("compare-line"), word(0, 660, "", "strong")];
  let at = null;
  return {
    node: [rows.map((one) => one.node), limit, called],
    open: () => (at = null),
    update(_, { tried, khz }, seconds) {
      const hertz = fixed ?? khz * 1000;
      const beats = beatsFor(hertz, clock);
      const goal = LEFT + long(Math.log2(beats));
      at = at === null || !tried ? goal : follow(at, goal, seconds * 9);
      const most = mostBits(hertz, clock);
      for (const { bits, node } of rows) {
        node.classList.toggle("lit", tried && bits === most);
        node.classList.toggle("over", tried && bits > most);
      }
      for (const one of [limit, called]) seen(one, tried);
      limit.setAttribute("d", `M${at} 14V626`);
      called.setAttribute("x", Math.max(230, Math.min(620, at)));
      say(called, names.beatsIn.replace("{n}", show(beats, 0)));
    },
  };
}

/** Learn 10: a new compare value is written while the counter is on its way. */
export function midRound(names) {
  const { top, from, to, at } = CHANGE;
  const own = stairs({ top, high: 210, foot: 470, pin: 640, named: false }, names);
  const boxes = [names.compareWord, names.secondBox].map((words, n) => ({ says: word(152 + n * 330, 100, "", "large"), node: svg("g", {}, word(112 + n * 330, 40, words, "strong", "start"), box("value-face", 112 + n * 330, 56, 80, 62, 8)) }));
  const [writes, tells] = [line("write-arrow", "M259 134V180M250 178h18l-9 20Z"), word(280, 172, names.writes.replace("{n}", to), "small", "start")];
  const [first, second] = [0, 1].map((n) => word(112 + 326 * (n + 0.5), 684, "", "strong"));
  return {
    node: [own.node, boxes.map((one) => [one.node, one.says]), writes, tells, first, second],
    update(_, { beat, shadow }) {
      const now = Math.min(beat, own.beats - 1);
      const all = changed(shadow);
      const { active, waiting } = all[now];
      own.show({ compare: active, on: all.map((one) => one.on), until: now + 1, was: all.map((one, n) => (n > now ? active : one.active)) });
      own.to(now);
      say(boxes[0].says, active);
      say(boxes[1].says, waiting);
      for (const one of Object.values(boxes[1])) seen(one, shadow);
      for (const one of [writes, tells]) seen(one, now >= at);
      boxes.forEach(({ node }, n) => node.classList.toggle("lit", now === at && n === Number(shadow)));
      const long = (n) => all.slice(n * (top + 1), (n + 1) * (top + 1)).filter((one) => one.on).length;
      [first, second].forEach((one, n) => {
        say(one, now >= (n + 1) * (top + 1) - 1 ? names.beatsOn.replace("{n}", long(n)) : "");
        one.classList.toggle("danger", long(n) > from);
      });
    },
  };
}
