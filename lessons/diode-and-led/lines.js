// The screens on which the diode is a line: mA against the volts on it. And those on which its step stands beside what is left for the resistor.

import { chart } from "../drawing/chart.js";
import { diode } from "../drawing/diode.js";
import { Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { powerArea } from "../drawing/heat.js";
import { span } from "../drawing/papers.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { stretched } from "../drawing/stretch.js";
import { CELL, COMPARE, FULL, LEDS, LIMIT, SAVER, SOLD, choose, flows, guard, keeps, mA, settle, show } from "./diode.js";

const said = (x, y, words = "", kind = "loop-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const line = (kind, d = "") => svg("path", { class: kind, d });
const dot = () => svg("circle", { class: "chart-dot", r: 12 });
const at = (one, x, y) => one.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const curve = (part, from, to) => span(from, to, 80).map((volts) => [volts, flows(part, volts)]);

/** The diode on a source that the learner turns up, and below it the line that this draws. */
function step(names) {
  const paper = sheet({ left: 130, right: 720, top: 230, foot: 580, across: { name: names.onDiode, to: 1, marks: [0, 0.2, 0.4, 0.6, 0.8, 1] }, up: { name: names.current, at: 40, to: 20, marks: [0, 5, 10, 15, 20] } });
  const [drawn, straight, mark, pen, flow, own] = [line("drawn"), line("drawn of-thing"), dot(), pencil(0.8), new Flow(), diode(130, 30)];
  const beside = said(0, 0, `${COMPARE} Ω`, "goal-word", "start");
  const wires = [line("wire", "M130 100H400"), line("wire", "M400 100H670")];
  const [here, there, says] = [said(214, 66), said(588, 66, "0 V"), said(0, 0, "", "sum-word", "end")];
  flow.along("M130 100H670");
  straight.setAttribute("d", paper.line([[0, 0], [1, 1000 / COMPARE]]));
  put(beside, paper.x(0.86), paper.y(13.6), `${COMPARE} Ω`, "start");
  let [volts, most] = [0, 0];
  return {
    node: [wires, svg("g", { transform: "translate(305 100)" }, own.node), flow.node, here, there, paper.node, straight, beside, drawn, mark, pen.node, says],
    open: () => ([volts, most] = [0, 0]),
    update(_, { push, beside: compare }, passed) {
      volts = follow(volts, push, passed * 6);
      most = Math.max(most, volts);
      const milli = flows("rect", volts);
      wires[0].style.stroke = tint(push);
      wires[1].style.stroke = tint(0);
      put(here, 214, 66, `${show(push)} V`);
      flow.node.style.opacity = milli > 0.09 ? 1 : 0;
      flow.move(pace(milli / 20) * passed);
      drawn.setAttribute("d", paper.line(curve("rect", 0, Math.max(0.001, most))));
      const [x, y] = [paper.x(volts), paper.y(milli)];
      at(mark, x, y);
      pen.to(x, y);
      put(says, x - 24, Math.max(262, y - 8), push ? `${mA(flows("rect", push))} mA` : "", "end");
      for (const one of [straight, beside]) one.style.display = compare ? "" : "none";
    },
  };
}

/** Steps of three colours, all on 0 V, and over each what is left for its resistor. With one cell none of them is reached. */
function colours(names) {
  const [BASE, VOLT] = [520, 66];
  const y = (volts) => BASE - volts * VOLT;
  const top = line("goal-line");
  const high = said(96, 0, "", "rung", "end");
  const all = Object.entries(LEDS).map(([name, { step: volts }], n) => {
    const x = 220 + n * 200;
    const rest = stretched(0.8);
    const [label, left] = [said(x, 0, `${show(volts)} V`, "step-volts"), said(x + 48, 0, "", "loop-word", "start")];
    const lamp = svg("g", { class: `lamp of-${name}`, transform: `translate(${x} 616)` }, svg("circle", { class: "lamp-glow", r: 60 }), svg("path", { class: "lamp-dome", d: "M-22 24V-8A22 22 0 0 1 22 -8V24Z" }), svg("path", { class: "lamp-rim", d: "M-28 26H28" }));
    const block = svg("rect", { class: `step-colour of-${name}`, x: x - 52, y: y(volts), width: 104, height: volts * VOLT, rx: 6 });
    put(label, x, y(volts / 2) + 11, `${show(volts)} V`);
    return { x, name, volts, rest, label, left, lamp, block, node: svg("g", {}, lamp, block, rest.node, label, left) };
  });
  let supply = FULL;
  return {
    node: [line("zero-line", `M110 ${BASE}H720`), said(96, BASE + 9, "0 V", "rung", "end"), top, high, all.map((one) => one.node)],
    update(_, { cells: count, colour }, passed) {
      supply = follow(supply, count * CELL, passed * 6);
      top.setAttribute("d", `M110 ${y(supply)}H720`);
      put(high, 96, y(supply) + 9, `${show(count * CELL)} V`, "end");
      for (const { x, name, volts, rest, left, lamp, node } of all) {
        const over = supply - volts;
        const lights = over > 0.1;
        rest.node.style.display = lights ? "" : "none";
        if (lights) {
          rest.lay([x, y(supply)], [x, y(volts)], SAVER);
          rest.shade();
        }
        put(left, x + 46, y(volts + over / 2) + 9, lights ? `${show(count * CELL - volts)} V` : "", "start");
        lamp.classList.toggle("on", lights);
        node.classList.toggle("aside", colour !== "all" && colour !== name);
      }
    },
  };
}

/** What a tenth more volts does to an LED without a resistor. */
function more(names) {
  const paper = sheet({ left: 130, right: 720, top: 90, foot: 580, across: { name: names.onLed, from: 1.6, to: 2.4, marks: [1.6, 1.8, 2, 2.2, 2.4] }, up: { name: names.current, at: 40, to: 50, marks: [0, 10, 20, 30, 40, 50] } });
  const [mark, first] = [dot(), dot()];
  const [guide, asked] = [line("goal-line"), line("goal-line")];
  const [says, limit] = [said(0, 0, "", "sum-word"), said(142, paper.y(LIMIT) + 34, names.limit, "goal-word limit-words", "start")];
  const own = line("drawn");
  let volts = 2;
  return {
    node: [paper.node, line("limit-line", `M130 ${paper.y(LIMIT)}H720`), limit, guide, asked, own, first, mark, says],
    open: () => (volts = 2),
    update(_, { tried }, passed) {
      volts = follow(volts, tried ? 2.2 : 2, passed * 2.5);
      const milli = flows("red", volts);
      const [x, y] = [paper.x(volts), paper.y(milli)];
      own.setAttribute("d", paper.line(curve("red", 1.6, volts))); // how it goes on is the question
      at(first, paper.x(2), paper.y(flows("red", 2)));
      at(mark, x, y);
      first.style.opacity = 0.4;
      guide.setAttribute("d", tried ? `M130 ${y}H${x}V580` : "");
      asked.setAttribute("d", tried ? "" : `M${paper.x(2.2)} 580V110`);
      put(says, tried ? x - 24 : paper.x(2.2) - 14, tried ? y - 20 : 150, tried ? `${show(milli, 0)} mA` : "? mA", "end");
    },
  };
}

/** The dot on the LED's line where both agree, and at its height the volts of both: those of the LED and those of the resistor. */
function decides(names) {
  const RIGHT = 668;
  const paper = sheet({ left: 130, right: RIGHT, top: 90, foot: 580, across: { name: names.volts, to: 7, marks: [0, 1, 2, 3, 4, 5, 6, 7] }, up: { name: names.current, at: 40, to: 30, marks: [0, 10, 20, 30] } });
  const [mark, ledShare, restShare, supply] = [dot(), line("share-led"), line("share-rest"), line("goal-line")];
  const [ledSays, restSays, high] = [said(0, 0, "", "goal-word"), said(0, 0, "", "goal-word"), said(0, 0, "", "goal-word")];
  let [ohms, volts] = [SAVER, FULL];
  return {
    node: [paper.node, line("limit-line", `M130 ${paper.y(LIMIT)}H${RIGHT}`), names.edge.map((words, n) => said(RIGHT + 12, paper.y(LIMIT) + 2 + n * 36, words, "goal-word limit-words on-stage", "start")), supply, line("drawn", paper.line(curve("red", 0, 2.12))), ledShare, restShare, mark, ledSays, restSays, high],
    update(_, state, passed) {
      ohms = follow(ohms, state.ohms, passed * 7);
      volts = follow(volts, state.battery, passed * 7);
      const { milli, each: [own] } = settle(volts, ohms, "red");
      const [x, y, end] = [paper.x(own), paper.y(milli), paper.x(volts)];
      at(mark, x, y);
      ledShare.setAttribute("d", `M130 ${y}H${x}`);
      restShare.setAttribute("d", `M${x} ${y}H${end}`);
      supply.setAttribute("d", `M${end} 580V90`);
      put(ledSays, (130 + x) / 2, y - 18, `${show(own, 1)} V`);
      put(restSays, (x + end) / 2, y - 18, `${show(volts - own, 1)} V`);
      put(high, end, 72, names.battery);
    },
  };
}

/** The battery's volts shared by an LED and its resistor, and beside it the resistors that a shop has. */
function which(names) {
  const [X, BASE, VOLT] = [220, 600, 82];
  const y = (volts) => BASE - volts * VOLT;
  const [block, rest] = [svg("rect", { x: X - 60, width: 120, rx: 6 }), stretched(1.15)];
  const [own, left] = [said(X, 0, "", "step-volts"), said(X + 66, 0, "", "beside-volts", "start")];
  const shop = SOLD.map((ohms, n) => {
    const [x, down] = [520 + Math.floor(n / 7) * 140, 170 + (n % 7) * 62];
    return { ohms, node: svg("g", { class: "sold" }, svg("rect", { x: x - 60, y: down - 34, width: 120, height: 50, rx: 8 }), said(x, down, `${ohms} Ω`)) };
  });
  let step = LEDS.red.step;
  return {
    node: [line("zero-line", `M110 ${BASE}H330`), line("goal-line", `M110 ${y(FULL)}H330`), said(98, BASE + 9, "0 V", "rung", "end"), said(98, y(FULL) + 9, `${FULL} V`, "rung", "end"), block, rest.node, own, left, said(590, 92, names.shop, "sheet-name"), shop.map((one) => one.node)],
    update(_, { colour, want }, passed) {
      const name = LEDS[colour] ? colour : "red";
      const { step: goal } = LEDS[name];
      step = follow(step, goal, passed * 7);
      block.setAttribute("class", `step-colour of-${name}`);
      block.setAttribute("y", y(step));
      block.setAttribute("height", step * VOLT);
      rest.lay([X, y(FULL)], [X, y(step)], SAVER);
      rest.shade();
      put(own, X, y(step / 2) + 11, `${show(goal)} V`);
      put(left, X + 66, y((FULL + step) / 2) + 11, `${show(FULL - goal)} V`, "start");
      const { sold } = choose(FULL, goal, want);
      for (const one of shop) one.node.classList.toggle("lit", one.ohms === sold);
    },
  };
}

/** The maker's own graph, first with an even scale and then with one on which each step is ten times as much. */
function tens(names) {
  const [LEFT, RIGHT, UP, FOOT, FROM, TO, MOST, LEAST] = [150, 720, 90, 580, 1.4, 2.8, 100, 0.1];
  const x = (volts) => LEFT + ((volts - FROM) / (TO - FROM)) * (RIGHT - LEFT);
  const flat = (milli) => FOOT - (milli / MOST) * (FOOT - UP);
  const long = (milli) => FOOT - ((Math.log10(milli) - Math.log10(LEAST)) / (Math.log10(MOST) - Math.log10(LEAST))) * (FOOT - UP);
  let mix = 0;
  const y = (milli) => flat(milli) + (long(milli) - flat(milli)) * mix;
  const marks = [LEAST, 1, 10, MOST].map((milli) => ({ milli, words: said(LEFT - 18, 0, String(milli), "tens-mark", "end") }));
  const small = [2, 5, 20, 50].map((milli) => ({ milli, words: said(LEFT - 18, 0, String(milli), "tens-small", "end") }));
  const [thin, thick, own, guide, mark] = [line("tens-thin"), line("tens-thick"), line("drawn"), line("goal-line"), dot()];
  const [reads, below] = [said(0, 0, "", "sum-word", "start"), [1.5, 2, 2.5].map((volts) => said(x(volts), FOOT + 40, String(volts), "chart-word"))];
  const level = (all) => all.map((milli) => `M${LEFT} ${y(milli).toFixed(1)}H${RIGHT}`).join("");
  const [from, to] = [1.577, 2.654];
  return {
    node: [svg("rect", { class: "sheet-paper", x: LEFT, y: UP, width: RIGHT - LEFT, height: FOOT - UP }), thin, line("tens-thin", [1.5, 2, 2.5].map((volts) => `M${x(volts)} ${FOOT}V${UP}`).join("")), thick, line("chart-axes tens-axes", `M${LEFT} ${UP - 16}V${FOOT}H${RIGHT + 16}`), marks.map((one) => one.words), small.map((one) => one.words), below, said((LEFT + RIGHT) / 2, FOOT + 84, names.onLed, "sheet-name"), said(40, 52, names.current, "sheet-name", "start"), guide, own, mark, reads],
    update(_, { scale, read }, passed) {
      mix = follow(mix, scale === "tens" ? 1 : 0, passed * 3.4);
      thin.setAttribute("d", level([...Array.from({ length: 8 }, (_, n) => (n + 2) / 10), ...Array.from({ length: 8 }, (_, n) => n + 2), ...Array.from({ length: 8 }, (_, n) => (n + 2) * 10)]));
      thick.setAttribute("d", level([1, 10, 100]));
      own.setAttribute("d", `M${span(from, to, 90).map((volts) => `${x(volts).toFixed(1)} ${y(flows("red", volts)).toFixed(1)}`).join("L")}`);
      marks.forEach(({ milli, words }, n) => {
        const next = marks[n + 1];
        put(words, LEFT - 18, y(milli) + 9, String(milli), "end");
        words.style.opacity = next ? Math.max(0, Math.min(1, (y(milli) - y(next.milli) - 34) / 20)) : 1;
      });
      for (const { milli, words } of small) {
        put(words, LEFT - 18, y(milli) + 9, String(milli), "end");
        words.style.opacity = read === milli ? 1 : milli > 10 ? 0.75 : 0;
      }
      const volts = read ? keeps("red", read) : null;
      for (const one of [guide, mark, reads]) one.style.display = read ? "" : "none";
      if (!read) return;
      const [px, py] = [x(volts), y(read)];
      guide.setAttribute("d", `M${LEFT} ${py}H${px}V${FOOT}`);
      at(mark, px, py);
      put(reads, px + 14, FOOT - 18, `${show(volts, 1)} V`, "start");
    },
  };
}

/** Power as an area: the battery's volts high and the robot's amperes wide. The strip above is the guard's, and it all becomes heat. */
function costs(names) {
  const [X, BASE, VOLT, AMP] = [190, 560, 72, 330];
  const own = chart({ left: X, right: X + 370, top: BASE - FULL * VOLT, foot: BASE, across: { name: names.amps, to: 370 / AMP, marks: [0, 0.5, 1] }, up: { name: names.volts, to: FULL, marks: [0, 2, 4, 6] } });
  const [robot, lost] = [powerArea({ x: X, foot: BASE, volt: VOLT, amp: AMP }), svg("g", {})];
  const strip = powerArea({ x: X, foot: 0, volt: VOLT, amp: AMP });
  lost.append(strip.node);
  const [heat, volts, rest, step] = [said(0, 0, "", "watts-word", "start"), said(0, 0, "", "loop-word", "start"), said(0, 0, "", "watts-word", "start"), said(0, 0, names.robot, "loop-word", "start")];
  let now = null;
  return {
    node: [svg("g", { class: "chart" }, own.node), robot.node, lost, heat, volts, rest, step],
    update(_, { amps, which: part }, passed) {
      const goal = guard(part, amps);
      now = now ? { step: follow(now.step, goal.step, passed * 7), amps: follow(now.amps, amps, passed * 7) } : { step: goal.step, amps };
      const high = FULL - now.step;
      robot.set(high, now.amps, 0, passed);
      strip.set(now.step, now.amps, 1, passed);
      const top = BASE - high * VOLT;
      lost.setAttribute("transform", `translate(0 ${top})`);
      const right = X + now.amps * AMP + 22;
      put(heat, right, top - 32, `${show(goal.watts)} W`, "start");
      put(volts, right, top + 12, `${names.guard}: ${show(goal.step)} V`, "start");
      put(rest, right, BASE - high * VOLT * 0.42, `${show(goal.left)} V`, "start");
      put(step, right, BASE - high * VOLT * 0.42 + 38, names.robot, "start");
    },
  };
}

/** The last sum: blue in the place of red. Its current is shown when it has been worked out. */
function instead(names) {
  const [BASE, VOLT] = [560, 72];
  const y = (volts) => BASE - volts * VOLT;
  const all = ["red", "blue"].map((name, n) => {
    const [x, { step: volts }] = [240 + n * 290, LEDS[name]];
    const rest = stretched(1);
    rest.lay([x, y(FULL)], [x, y(volts)], SAVER);
    rest.shade();
    return { name, says: said(x, BASE + 62, "", "sum-word on-stage"), node: svg("g", {}, svg("rect", { class: `step-colour of-${name}`, x: x - 58, y: y(volts), width: 116, height: volts * VOLT, rx: 6 }), rest.node, said(x, y(volts / 2) + 11, `${show(volts)} V`, "step-volts"), said(x + 56, y((FULL + volts) / 2) + 9, `${SAVER} Ω`, "loop-word", "start")), milli: ((FULL - volts) / SAVER) * 1000 };
  });
  return {
    node: [line("zero-line", `M110 ${BASE}H720`), line("goal-line", `M110 ${y(FULL)}H720`), said(98, BASE + 9, "0 V", "rung", "end"), said(98, y(FULL) + 9, `${FULL} V`, "rung", "end"), all.map((one) => [one.node, one.says])],
    update(_, { told }) {
      for (const { name, says, milli } of all) says.textContent = name === "red" || told ? `${mA(milli)} mA` : "? mA";
    },
  };
}

export const LINES = { "learn-3": step, "learn-4": colours, "learn-5": more, "learn-6": decides, "learn-7": which, "learn-8": tens, "learn-9": costs, "practice-2": instead };
