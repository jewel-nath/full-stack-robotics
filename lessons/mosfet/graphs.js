// The screens with numbers: from which volts on the way opens, where the heat is largest, how small its resistance is, and what a data sheet promises.

import { chart } from "../drawing/chart.js";
import { Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { powerArea, thermometer, waves } from "../drawing/heat.js";
import { lamp } from "../drawing/lamp.js";
import { mosfet, to220 } from "../drawing/mosfet.js";
import { span } from "../drawing/papers.js";
import { place } from "../drawing/parts.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { ASKED, FULL, HOTTEST, LAMP, PARTS, PIN, ROOM, WARMS, meet, needs, promised, resists, show } from "./mosfet.js";

const said = (x, y, words = "", kind = "loop-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const wire = (d = "") => svg("path", { class: "wire", d });
const line = (kind, d = "") => svg("path", { class: kind, d });
const at = (one, x, y) => one.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const half = needs(PARTS.logic, LAMP.amps / 2); // V at the gate

/** A lamp and a MOSFET in one short upright wire, from 6 V above to 0 V below: `x` is where it stands, `size` how large the MOSFET is, and `long` how long the wire at its gate. */
function short(x, top, foot, size, long = 110) {
  const [bulb, part, flow] = [lamp(), mosfet(), new Flow()];
  const middle = foot - 26 - 90 * size;
  const [high, between, low, gate] = [wire(`M${x} ${top}V${top + 26}`), wire(`M${x} ${top + 70}V${middle - 90 * size}`), wire(`M${x} ${middle + 90 * size}V${foot}`), wire(`M${x - 96 * size - long} ${middle}H${x - 96 * size}`)];
  flow.along(`M${x} ${top}V${top + 26}${bulb.way}V${foot}`);
  high.style.stroke = tint(1);
  low.style.stroke = tint(0);
  return {
    middle, gate: x - 96 * size - long,
    node: svg("g", { class: "short" }, high, between, low, gate, place(bulb.node, x, top + 26), svg("g", { transform: `translate(${x} ${middle}) scale(${size})` }, part.node), flow.node),
    show(volts, { amps, on, open }, passed) {
      between.style.stroke = tint(on / FULL);
      gate.style.stroke = tint(volts / FULL);
      bulb.shine((amps / LAMP.amps) ** 1.4);
      part.show({ drain: on / FULL, source: 0, gate: volts / FULL, open }, passed);
      flow.node.style.display = amps > 0.002 ? "" : "none";
      flow.move(pace(amps) * passed);
    },
  };
}

/** The learner turns up the gate's volts, and a pencil draws the lamp's current. */
function starts(names) {
  const paper = sheet({ left: 130, right: 720, top: 372, foot: 596, across: { name: names.gateVolts, to: 5, marks: [0, 1, 2, 3, 4, 5] }, up: { name: names.current, at: 40, to: 0.6, marks: [0, 0.2, 0.4, 0.6] } });
  const [from, to] = PARTS.logic.starts;
  const own = short(430, 14, 300, 0.76);
  const [drawn, mark, pen, here, says] = [line("drawn"), svg("circle", { class: "chart-dot", r: 11 }), pencil(0.7), said(0, 0, "", "loop-volts", "end"), said(0, 0, "", "sum-word")];
  let [volts, most] = [0, 0];
  return {
    node: [paper.node, svg("rect", { class: "starts-band", x: paper.x(from), y: 372, width: paper.x(to) - paper.x(from), height: 224 }), said((paper.x(from) + paper.x(to)) / 2, 404, names.threshold, "goal-word"), drawn, mark, pen.node, says, own.node, here],
    open: () => ([volts, most] = [0, 0]),
    update(_, { gate }, passed) {
      volts = Math.abs(gate - volts) < 0.004 ? gate : follow(volts, gate, passed * 6);
      most = Math.max(most, volts);
      const now = meet(PARTS.logic, volts);
      own.show(volts, now, passed);
      drawn.setAttribute("d", paper.line(span(0, Math.max(0.01, most), 400).map((one) => [one, meet(PARTS.logic, one).amps])));
      const [x, y] = [paper.x(volts), paper.y(now.amps)];
      at(mark, x, y);
      pen.to(x, y);
      put(here, own.gate + 10, own.middle - 22, `${show(gate)} V`, "start");
      const { amps } = meet(PARTS.logic, gate);
      put(says, x + (x > 560 ? -20 : 64), x > 560 ? y + 48 : Math.max(404, y - 24), gate > 2 ? `${show(amps)} A` : "", x > 560 ? "end" : "start");
    },
  };
}

const WAYS = { off: 0, half, on: PIN.volts };

/** Its heat as an area: volts that stand on it, times the lamp's amperes. The corner of the area runs along a straight line while the way opens. */
function hot(names) {
  const [X_, BASE, VOLT, AMP] = [150, 560, 66, 640];
  const own = chart({ left: X_, right: X_ + 0.6 * AMP, top: BASE - FULL * VOLT, foot: BASE, across: { name: names.current, to: 0.6, marks: [0, 0.25, 0.5] }, up: { name: names.onPart, to: FULL, marks: [0, 3, 6] } });
  const [area, mark, steam, part, bulb] = [powerArea({ x: X_, foot: BASE, volt: VOLT, amp: AMP }), svg("circle", { class: "chart-dot", r: 11 }), waves({ count: 5, gap: 28 }), to220(9, "", 6), lamp()];
  const [watts, warmer, state] = [said(0, 0, "", "watts-word"), said(650, 628, "", "watts-word"), said(650, 74, "", "loop-word")];
  let amps = 0;
  return {
    node: [svg("g", { class: "chart" }, own.node), area.node, line("goal-line", `M${X_} ${BASE - FULL * VOLT}L${X_ + LAMP.amps * AMP} ${BASE}`), mark, watts, place(svg("g", { transform: "scale(0.86)" }, bulb.node), 566, 130), place(part.node, 650, 560), place(steam.node, 650, 352), warmer, state],
    open: () => (amps = 0),
    update(_, { tried, way }, passed) {
      const goal = meet(PARTS.logic, WAYS[way]);
      amps = follow(amps, goal.amps, passed * 2.4);
      const volts = FULL - amps * LAMP.ohms;
      area.set(volts, amps, 1, passed);
      at(mark, X_ + amps * AMP, BASE - volts * VOLT);
      bulb.shine((amps / LAMP.amps) ** 1.4);
      steam.move((volts * amps) / 0.15, passed);
      state.textContent = names.ways[way];
      put(watts, X_ + 90, BASE - 90, way === "half" && amps > 0.15 ? (tried ? `${show(goal.watts)} W` : "? W") : "");
      warmer.textContent = tried ? `+${show(goal.watts * WARMS, 0)} °C` : "? °C";
    },
  };
}

/** Fully on, with the learner's current through it: volts, watts, and how hot it gets. */
function resistor(names) {
  const [part, flow, steam, glass] = [mosfet(), new Flow(), waves({ count: 6, gap: 30 }), thermometer({ x: 640, foot: 600, tall: 440, low: 0, high: 200, limit: HOTTEST })];
  const [x, y, size] = [200, 350, 1.62];
  const wires = [wire(`M${x} 50V${y - 90 * size}`), wire(`M${x} ${y + 90 * size}V650`)];
  const [ohm] = PARTS.logic.rows.filter(([row]) => row === PIN.volts).map(([, value]) => value);
  const says = [said(x + 150, y - 40, `${ohm} Ω`, "watts-word", "start"), said(x + 150, y + 14, "", "loop-volts", "start"), said(x + 150, y + 66, "", "loop-volts", "start")];
  flow.along(`M${x} 50V650`);
  let warm = 0;
  return {
    node: [wires, svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, part.node), flow.node, says, glass.node],
    open: () => (warm = 0),
    update(_, { amps }, passed) {
      const { volts, watts, warmer } = resists(ohm, amps);
      warm = follow(warm, warmer, passed * 3);
      wires[0].style.stroke = tint(volts / FULL);
      wires[1].style.stroke = tint(0);
      part.show({ drain: volts / FULL, source: 0, gate: PIN.volts / FULL, open: 1 }, passed);
      flow.move(pace(Math.min(amps, 5)) * passed * 0.7);
      says[1].textContent = `${show(volts, 4)} V`;
      says[2].textContent = `${show(watts, watts < 0.1 ? 3 : 2)} W`;
      glass.show(ROOM + warm);
      steam.move(0, passed);
    },
  };
}

/** The rows of a data sheet as they stand there, with three places marked. Yellow is what holds for the brain's volts. */
function rows(names) {
  const [L, R] = [36, 764];
  const heads = [said(L + 18, 176, "Parameter", "sheet-head", "start"), said(270, 176, "Min.", "sheet-head"), said(430, 176, "Max.", "sheet-head"), said(560, 176, "Conditions", "sheet-head", "start")];
  const mark = (n, x, y) => svg("g", {}, svg("circle", { class: "place-mark", cx: x, cy: y - 9, r: 17 }), said(x, y, String(n), "place-number"));
  const papers = Object.fromEntries(Object.entries(PARTS).map(([key, part]) => {
    const lit = [];
    const list = part.rows.map(([volts, ohms], n) => {
      const y = 232 + n * 52;
      const face = svg("rect", { class: "row-lit", x: 356, y: y - 34, width: R - 362, height: 46, rx: 8 });
      lit.push({ volts, face });
      return svg("g", {}, face, said(430, y, `${ohms} Ω`, "sheet-cell"), said(560, y, `VGS = ${volts} V`, "sheet-cell", "start"));
    });
    const [last, down] = [232 + (part.rows.length - 1) * 52, 232 + 3 * 52];
    const [least, most] = part.starts;
    return [key, { lit, node: svg("g", {}, said(L + 18, 122, part.name, "sheet-title", "start"), said(L + 18, 232, "RDS(on)", "sheet-cell", "start"), list, line("sheet-rule", `M${L} ${last + 24}H${R}`),
      said(L + 18, down + 24, "VGS(th)", "sheet-cell", "start"), said(270, down + 24, `${least} V`, "sheet-cell"), said(430, down + 24, `${most} V`, "sheet-cell"), said(560, down + 24, "ID = 250 µA", "sheet-cell", "start"), said(L + 18, down + 88, "VGS", "sheet-cell", "start"), said(430, down + 88, `±${part.gate} V`, "sheet-cell"), mark(1, 738, 232), mark(2, 338, 232), mark(3, 338, down + 88)) }];
  }));
  const down = 232 + 3 * 52;
  const [verdict, more] = [said(400, 596, "", "watts-word"), said(400, 640, "", "loop-word")];
  return {
    node: [svg("rect", { class: "paper-sheet", x: L, y: 70, width: R - L, height: 450 }), heads, line("sheet-rule", `M${L} 194H${R}M${L} ${down + 48}H${R}`), Object.values(papers).map((one) => one.node), verdict, more],
    update(_, { which, brain }) {
      for (const [key, { node }] of Object.entries(papers)) node.style.display = key === which ? "" : "none";
      const part = PARTS[which];
      const ohms = promised(part, brain);
      const row = part.rows.find(([volts]) => volts <= brain)?.[0];
      for (const { volts, face } of papers[which].lit) face.style.opacity = volts === row ? 1 : 0;
      verdict.textContent = ohms ? names.promise.replace("{ohms}", ohms) : names.none;
      verdict.classList.toggle("no", !ohms);
      more.textContent = names.brains.replace("{volts}", brain);
    },
  };
}

/** Practice 2: three parts with one name on one signal, and three different lamps. Why, is shown with the right answer. */
function three(names) {
  const { starts: [least, most] } = PARTS.plain;
  const from = [3.6, PIN.small - (half - PARTS.logic.opens), least + 0.5]; // V at which each of them begins, assumed
  const [left, right, y] = [150, 720, 580];
  const x = (volts) => left + ((volts - 1) / 4) * (right - left);
  const all = from.map((opens, n) => ({ opens, part: { ...PARTS.plain, opens, grows: PARTS.logic.grows }, own: short(150 + n * 236, 30, 370, 0.7, 54) }));
  const scale = svg("g", {}, svg("rect", { class: "starts-band", x: x(least), y: y - 80, width: x(most) - x(least), height: 80 }), line("chart-axes", `M${left} ${y}H${right}${[1, 2, 3, 4, 5].map((volts) => `M${x(volts)} ${y}v10`).join("")}`), [1, 2, 3, 4, 5].map((volts) => said(x(volts), y + 42, `${volts} V`, "chart-word")), said((x(least) + x(most)) / 2, y - 98, names.begins, "loop-word"),
    from.map((opens, n) => [svg("circle", { class: "chart-dot", cx: x(opens), cy: y - 24, r: 11 }), said(x(opens), y - 46, String(n + 1), "scale-number")]), line("signal-line", `M${x(PIN.small)} ${y - 80}V${y + 10}`), said(x(PIN.small), y + 84, `${PIN.small} V`, "loop-volts"));
  return {
    node: [all.map((one) => one.own.node), all.map((one, n) => said(150 + n * 236, 412, String(n + 1), "loop-volts")), scale],
    update(_, { told }, passed) {
      for (const { part, own } of all) own.show(PIN.small, meet(part, PIN.small), passed);
      scale.style.display = told ? "" : "none";
    },
  };
}

/** Practice 3: the last sum. */
function sum(names) {
  const [part, steam, flow] = [to220(17, PARTS.logic.name, 8), waves({ count: 5, gap: 34 }), new Flow()];
  const [x, y] = [400, 560];
  const [asks, given] = [said(x, 652, "", "watts-word"), said(660, 330, `${ASKED.ohms} Ω`, "watts-word")];
  const [into, out] = [wire(`M${x} ${y - 10}V612H140`), wire(`M${x + part.legs[2][0]} ${y - 10}H660V612`)];
  into.setAttribute("d", `M60 ${y + 30}H${x}V${y - 8}`);
  out.setAttribute("d", `M${x + part.legs[2][0]} ${y - 8}V${y + 30}H740`);
  into.style.stroke = out.style.stroke = tint(0);
  flow.along(`M60 ${y + 30}H${x}V${y - 100}H${x + part.legs[2][0]}V${y + 30}H740`);
  return {
    node: [into, out, flow.node, place(part.node, x, y), place(steam.node, x, y + part.top - 14), asks, given, said(150, 560, `${ASKED.amps} A`, "watts-word")],
    update(_, { told }, passed) {
      flow.move(pace(ASKED.amps) * passed * 0.6);
      steam.move(3, passed);
      asks.textContent = told ? `${show(resists(ASKED.ohms, ASKED.amps).watts)} W` : "? W";
    },
  };
}

export const GRAPHS = { "learn-3": starts, "learn-4": hot, "learn-5": resistor, "learn-6": rows, "practice-1": three, "practice-2": sum };
