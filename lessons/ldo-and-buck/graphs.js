// The screens with numbers: heat as an area, the output that sinks with the battery, the duty that follows it, what still trembles, what the battery gives, and which one to take.

import { Fade, follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { powerArea, thermometer, waves } from "../drawing/heat.js";
import { drum } from "../drawing/inductor.js";
import { table } from "../drawing/notes.js";
import { scope } from "../drawing/scope.js";
import { sheet } from "../drawing/sheet.js";
import { BATTERY, BRAIN, BUCK, DROPOUT, LITTLE, ROOM, SMALL, TASKS, changing, coil, duty, heat, regulated, ripple, show, swing, taken } from "./regulator.js";

const said = (x, y, words = "", kind = "plain-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const line = (kind, d = "") => svg("path", { class: kind, d });
const seen = (one, on) => (one.style.display = on ? "" : "none");
const inWatts = (watts) => `${show(watts, watts < 0.1 ? 3 : watts < 9.95 ? 2 : 1)} W`;

// ---- 3: heat ----

const HEAT = { left: 130, right: 460, top: 112, foot: 596 }; // the paper: 1 A wide, 15 V high

/** The battery's power as an area. Its lower part is the brain's, all above it is heat. Beside it, how hot that makes a small chip. */
function heats(names) {
  const paper = sheet({ ...HEAT, across: { name: names.ampere, to: 1, marks: [0, 0.5, 1] }, up: { at: 40, name: names.volts, to: 15, marks: [0, 5, 10, 15] } });
  const [volt, amp] = [(HEAT.foot - HEAT.top) / 15, HEAT.right - HEAT.left];
  const [brain, lost] = [powerArea({ x: HEAT.left, foot: HEAT.foot, volt, amp }), powerArea({ x: HEAT.left, foot: paper.y(BRAIN.volts), volt, amp })];
  const area = svg("g", {}, lost.node);
  const [forBrain, forHeat] = [said(0, 0, "", "area-word"), said(0, 0, "", "watts within")];
  const glass = thermometer({ x: 610, foot: 562, tall: 310, low: 0, high: 160, limit: SMALL.hottest });
  const [asks, would] = [said(610, 120, "? °C", "watts"), said(790, 648, "", "plain-word", "end")];
  let warm = ROOM;
  return {
    node: [paper.node, brain.node, area, forBrain, forHeat, glass.node, asks, would],
    open: () => (warm = ROOM),
    update(_, { battery, amps, told }, passed) {
      const watts = heat(battery, BRAIN.volts, amps);
      const degrees = ROOM + watts * SMALL.warms;
      warm = Math.abs(warm - (told ? degrees : ROOM)) < 1 ? (told ? degrees : ROOM) : follow(warm, told ? degrees : ROOM, passed * 3);
      brain.set(BRAIN.volts, amps, 0, passed);
      lost.set(battery - BRAIN.volts, amps, 1, passed);
      const over = told && degrees > SMALL.hottest;
      area.classList.toggle("hot", over);
      const middle = HEAT.left + (amps * amp) / 2;
      const wide = amps > 0.42;
      put(forBrain, wide ? middle : HEAT.left + amps * amp + 12, paper.y(2.5) + 9, names.forBrain, wide ? "middle" : "start");
      put(forHeat, wide ? middle : HEAT.left + amps * amp + 12, paper.y((BRAIN.volts + battery) / 2) + 14, inWatts(watts), wide ? "middle" : "start");
      glass.show(warm);
      seen(glass.node, told);
      seen(asks, !told);
      say(would, over ? names.would : "");
    },
  };
}

// ---- 4: dropout ----

function drops(names) {
  const paper = sheet({ left: 130, right: 740, top: 96, foot: 590, across: { name: names.fourCells, from: LITTLE.restarts, to: 6, marks: [3, 3.5, 4, 4.5, 5, 5.5, 6] }, up: { at: 40, name: names.volts, to: 6, marks: [0, 1, 2, 3, 4, 5, 6] } });
  const [own, gap, foot] = [line("drawn"), line("span-line"), line("goal-line", `M130 ${paper.y(LITTLE.restarts)}H740`)];
  const [here, low, high] = [line("level-with"), svg("circle", { class: "chart-dot", r: 11 }), svg("circle", { class: "chart-dot", r: 8 })];
  const [says, falls] = [said(0, 0, "", "on-paper"), said(0, 0, "", "goal-word", "start")];
  return {
    node: [paper.node, foot, said(734, paper.y(LITTLE.restarts) + 34, names.restarts, "goal-word", "end"), line("drawn supposed", paper.line([[3, 3], [6, 6]])), said(paper.x(5.3), paper.y(5.3) - 22, names.battery, "goal-word", "end"), own, here, gap, high, low, says, falls],
    update(_, { chip, low: battery }) {
      const keeps = DROPOUT[chip];
      const out = regulated(battery, keeps);
      const bend = Math.max(3, LITTLE.volts + keeps);
      own.setAttribute("d", paper.line([[3, regulated(3, keeps)], [bend, LITTLE.volts], [6, LITTLE.volts]]));
      const [x, top, y] = [paper.x(battery), paper.y(battery), paper.y(out)];
      here.setAttribute("d", `M${x} ${y}V590`);
      gap.setAttribute("d", `M${x} ${top + 8}V${y - 11}`);
      high.setAttribute("transform", `translate(${x} ${top})`);
      low.setAttribute("transform", `translate(${x} ${y})`);
      const left = battery > 5.2;
      put(says, x + (left ? -16 : 18), left ? y - 16 : y + 78, `${show(out)} V`, left ? "end" : "start");
      put(falls, x + (left ? -16 : 18), (top + y) / 2 + 9, battery - out > 0.5 ? names.keptNow.replace("{v}", show(battery - out)) : "", left ? "end" : "start");
      own.classList.toggle("too-low", out < LITTLE.restarts - 0.005);
    },
  };
}

// ---- 7: the duty ----

const ROUND = 1e6 / BUCK.hertz; // µs

/** What the switch lets through, in blocks, and as high as they are when they are levelled out. The feedback lags a little behind the battery, so that one sees it follow. */
function follows(names) {
  const paper = sheet({ left: 130, right: 740, top: 112, foot: 570, across: { name: names.micro, to: 2 * ROUND, marks: [0, 2, 4, 6, 8, 10, 12] }, up: { at: 40, name: names.behindSwitch, to: 15, marks: [0, 5, 10, 15] } });
  const fade = new Fade([0, paper.y(0)], [0, paper.y(BATTERY)]);
  fade.set(0, 1);
  const blocks = [0, 1].map(() => svg("rect", { class: "volt-block", fill: fade.paint }));
  const [level, says, share] = [line("goal-line"), said(734, 0, "", "on-paper", "end"), said(0, 0, "", "share-word")];
  let on = duty(BATTERY);
  return {
    node: [paper.node, fade.node, blocks, level, says, share],
    open: () => (on = duty(BATTERY)),
    update(_, { battery, told }, passed) {
      const goal = duty(told ? battery : BATTERY);
      on = Math.abs(on - goal) < 0.0015 ? goal : follow(on, goal, passed * 3);
      const mean = battery * on;
      blocks.forEach((one, n) => {
        for (const [name, value] of Object.entries({ x: paper.x(n * ROUND), y: paper.y(battery), width: paper.x(on * ROUND) - paper.x(0), height: paper.y(0) - paper.y(battery) })) one.setAttribute(name, value);
      });
      const y = paper.y(mean);
      level.setAttribute("d", `M130 ${y}H740`);
      put(says, 734, y - 14, `${names.mean} ${show(mean, 1)} V`, "end");
      put(share, paper.x((on * ROUND) / 2), paper.y(battery) + 40, `${show(on * 100, 0)} %`);
    },
  };
}

// ---- 8: ripple ----

const SCREEN = { volts: 0.05, seconds: 2e-6, level: 0, rising: true, single: false, zero: 4 };

/** What trembles at the output, on the scope, and what one pays for less of it: a larger coil, or a hotter switch. */
function trembles(names) {
  const own = scope();
  const [part, steam] = [svg("g"), waves({ count: 3, gap: 22 })];
  part.append(drum({ wide: 110, high: 80, leg: 16, apart: 58 }));
  const [size, warm, all] = [said(150, 620, "", "level-volts", "start"), said(772, 620, "", "level-volts", "end"), said(430, 620, "", "level-volts")];
  let [time, last] = [0, ""];
  return {
    node: [svg("g", { transform: "translate(26 8) scale(0.97)" }, own.node), said(430, 656, names.ripple), part, svg("g", { transform: "translate(590 676)" }, steam.node), size, said(150, 656, names.coil, "plain-word", "start"), warm, said(772, 656, names.inSwitch, "plain-word", "end"), all],
    open: () => own.arm((time = 0)),
    update(_, { micro, khz }, passed) {
      time += passed;
      const set = { henry: micro * 1e-6, hertz: khz * 1000 };
      const mark = `${micro} ${khz}`;
      if (mark !== last) own.arm(time);
      last = mark;
      own.look([{ at: (now) => ripple(coil(now * set.hertz, BATTERY, set) - BRAIN.works) }], time, SCREEN);
      part.setAttribute("transform", `translate(${80 - 29 * grown(micro)} 678) scale(${grown(micro).toFixed(3)})`);
      steam.move(changing(set.hertz) * 3, passed);
      say(size, `${micro} µH`);
      say(warm, inWatts(changing(set.hertz)));
      say(all, `${show(ripple(swing(BATTERY, set)) * 1000, 0)} mV`);
    },
  };
}
const grown = (micro) => 0.45 + micro / 220; // how large the coil is drawn: not to scale

// ---- 9: what the battery gives ----

const [VOLT, AMP, STANDS] = [30, 270, 556]; // units for a volt and for an ampere, and y where the areas stand

/** Two batteries with the same task. What each gives is an area, volts times amperes; the part with waves is lost. */
function gives(names) {
  const [ldo, buck] = [112, 470];
  const all = { brain: powerArea({ x: ldo, foot: STANDS, volt: VOLT, amp: AMP }), lost: powerArea({ x: ldo, foot: STANDS - BRAIN.volts * VOLT, volt: VOLT, amp: AMP }), useful: powerArea({ x: buck, foot: STANDS, volt: VOLT, amp: AMP }) };
  const wasted = svg("g");
  const strip = powerArea({ x: 0, foot: STANDS, volt: VOLT, amp: AMP });
  wasted.append(strip.node);
  const [first, second, heatOne, heatTwo] = [said(ldo + AMP / 2, STANDS + 62, "", "level-volts"), said(buck + AMP / 2, STANDS + 62, "", "level-volts"), said(ldo + AMP / 2, 0, "", "watts within"), said(0, 0, "", "level-volts")];
  const [wideOne, wideTwo] = [line("span-line"), line("span-line")]; // the width is the current
  const across = (from, wide) => `M${from + 2} ${STANDS + 12}v14M${from + 2} ${STANDS + 19}h${wide - 4}m0 -7v14`;
  const axis = line("chart-axes", `M90 96V${STANDS}H${buck + AMP + 20}${[5, 10, 15].map((one) => `M90 ${STANDS - one * VOLT}h-11`).join("")}`);
  return {
    node: [said(40, 62, names.volts, "sheet-name", "start"), axis, [0, 5, 10, 15].map((one) => said(70, STANDS - one * VOLT + 9, one, "chart-word", "end")), Object.values(all).map((one) => one.node), wasted, said(ldo + AMP / 2, STANDS - 2.5 * VOLT + 9, names.forBrain, "area-word"), first, second, heatOne, heatTwo, wideOne, wideTwo,
      said(ldo + AMP / 2, STANDS + 98, "LDO", "sheet-name"), said(buck + AMP / 2, STANDS + 98, names.buck, "sheet-name")],
    update(_, { battery, tried }, passed) {
      const [amps, useful] = [taken(battery), (BRAIN.volts * BRAIN.works) / battery];
      all.brain.set(BRAIN.volts, BRAIN.works, 0, passed);
      all.lost.set(battery - BRAIN.volts, BRAIN.works, 1, passed);
      all.useful.set(battery, useful, 0, passed);
      strip.set(battery, amps - useful, 1, passed);
      wasted.setAttribute("transform", `translate(${buck + useful * AMP} 0)`);
      for (const one of [all.useful.node, wasted, heatTwo]) seen(one, tried);
      put(heatOne, ldo + AMP / 2, STANDS - ((battery + BRAIN.volts) / 2) * VOLT + 14, inWatts(heat(battery, BRAIN.volts, BRAIN.works)));
      put(heatTwo, buck + ((useful + amps) / 2) * AMP, STANDS - battery * VOLT - 16, inWatts(battery * (amps - useful)));
      wideOne.setAttribute("d", across(ldo, AMP));
      wideTwo.setAttribute("d", tried ? across(buck, amps * AMP) : "");
      say(first, `${show(BRAIN.works)} A`);
      say(second, tried ? `${show(amps)} A` : "? A");
    },
  };
}

// ---- 10: which one when ----

const STEPS = { // what stands in the row for each task: the kind of box and the V behind it
  sensor: [["ldo", 3.3]], computer: [["buck", 5]], quiet: [["buck", 5], ["ldo", 3.3]], up: [["boost", 3.3]],
};
const [HIGH, LOW] = [92, 372]; // y of 12 V and of 0 V

/** The volts step down, or up, from the battery to what is fed, and below it what each choice would cost. */
function chooses(names) {
  const y = (volts) => LOW - (volts / BATTERY) * (LOW - HIGH);
  const steps = svg("g");
  const facts = table({ x: 60, y: 420, wide: 680, columns: [[0, "start"], [286, "end"], [320, "start"]], line: 58, most: 3, head: ["", names.lost, ""] });
  let last = "";
  const draw = (task, known) => {
    const [from, , amps] = TASKS[task];
    const [begins, way] = STEPS[task].length > 1 ? [40, 150] : [170, 190];
    let [x, volts] = [begins, from];
    const made = [said(x, y(from) - 22, `${show(from)} V`, "level-volts", "start")];
    for (const [kind, to] of STEPS[task]) {
      const middle = x + way;
      const [top, foot] = [Math.min(y(volts), y(to)), Math.max(y(volts), y(to))];
      made.push(svg("path", { class: "wire", d: `M${x} ${y(volts)}H${middle}`, style: `stroke:${tint(volts / BATTERY)}` }), svg("path", { class: "wire", d: `M${middle} ${y(to)}H${middle + 150}`, style: `stroke:${tint(to / BATTERY)}` }),
        svg("rect", { class: "amp-box", x: middle - 62, y: (top + foot) / 2 - Math.max(48, (foot - top) / 2 + 22), width: 124, height: Math.max(96, foot - top + 44), rx: 12 }), said(middle, (top + foot) / 2 + 9, known ? names.boxes[kind] : "?", "amp-name"), said(middle + 78, y(to) - 22, `${show(to)} V`, "level-volts", "start"));
      [x, volts] = [middle + 62, to];
    }
    const end = x + 88;
    made.push(svg("path", { class: "wire", d: `M${end - 10} ${y(volts)}H${end + 10}`, style: `stroke:${tint(volts / BATTERY)}` }), svg("rect", { class: "chip-body", x: end, y: y(volts) - 48, width: 150, height: 96, rx: 14 }), said(end + 75, y(volts) - 6, names.tasks[task], "amp-name"), said(end + 75, y(volts) + 28, amps < 0.05 ? `${show(amps * 1000)} mA` : `${show(amps)} A`, "amp-name"), line("chart-axes", `M60 ${LOW + 14}H760`), said(760, LOW + 4, "0 V", "chart-word", "end"));
    steps.replaceChildren(...made);
  };
  return {
    node: [steps, facts.node],
    open: () => (last = ""),
    update(_, { task }) { // none before the first press, so that one guesses
      if (task === last) return;
      last = task;
      draw(task ?? "sensor", task !== null);
      const { rows, best } = names.choices[task] ?? { rows: [], best: -1 };
      facts.node.style.display = task ? "" : "none";
      facts.show(rows, best);
      facts.node.firstChild.style.display = rows.some(([, watts]) => watts) ? "" : "none";
    },
  };
}

export const GRAPHS = { "learn-2": heats, "learn-3": drops, "learn-6": follows, "learn-7": trembles, "learn-8": gives, "learn-9": chooses };
