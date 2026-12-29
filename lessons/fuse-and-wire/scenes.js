// A battery, a cable with a coat, a fuse that melts, and what lies between battery and motors in a robot. One scene for each screen. The lines on paper are in graphs.js.

import { arm } from "../drawing/arm.js";
import { blade } from "../drawing/blade.js";
import { Fade, Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { tower } from "../drawing/ladder.js";
import { fuse as glassFuse } from "../drawing/multimeter.js";
import { table } from "../drawing/notes.js";
import { zigzag } from "../drawing/symbols.js";
import { bearing, filling, heatPaper } from "./graphs.js";
import { ARM, BARE, CABLE, FUSED, FULL_OF, HUGE, PACK, PLAIN, ROOM, RUBBED, SIZES, WHEEL, bears, cableOhms, fuseFor, lost, show, wireFor } from "./wire.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, x, y, width, height) => Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) }).forEach(([name, value]) => node.setAttribute(name, value));
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const at = (x, y, words, anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
const stand = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const colour = (node, part) => (node.style.stroke = part === null ? "var(--loose)" : tint(part));

/** An arm whose cable runs past a sharp edge. When the learner has guessed, the edge has cut through the coat, and the fuse ends it. */
function pinched(names) {
  const [HIGH, LOW, FOOT, EDGE] = [280, 328, 470, 400];
  const [source, own, joint, flow] = [tower({ x: 100, foot: FOOT, volt: 24, full: PACK.volts }), blade(5), arm([11, 8, 5]), new Flow()];
  const top = FOOT - PACK.volts * 24;
  const [coats, wires, edge] = [[0, 1, 2].map(() => line("coat")), [0, 1, 2].map(() => line("wire copper-line")), svg("g", {}, svg("path", { class: "sharp-edge", d: "M372 96H428V218L400 256L372 218Z" }))];
  source.show(PACK.volts);
  joint.pose([104, 152, 188]);
  joint.holds(true);
  return {
    long: 2.8,
    node: [coats, wires, source.node, stand(own.node, 210, top), edge, flow.node, stand(joint.node, 668, 304), at(210, top + 42, names.fuse), at(EDGE, 80, names.edge), at(100, FOOT + 44, names.battery)],
    update(time, { tried }, passed) {
      const down = tried ? Math.min(1, time / 0.5) : 0;
      const [touching, over] = [tried && time > 0.5 && time < 1.4, tried && time >= 1.4];
      const y = HIGH + down * (LOW - HIGH - 12);
      const upper = `H270Q286 ${top} 286 ${top + 20}V${HIGH - 16}Q286 ${HIGH} 302 ${HIGH}H350C380 ${HIGH} 380 ${y} 400 ${y}S420 ${HIGH} 450 ${HIGH}H640`;
      const lower = `M100 ${FOOT}H270Q286 ${FOOT} 286 ${FOOT - 16}V${LOW + 16}Q286 ${LOW} 302 ${LOW}H640`;
      wires[0].setAttribute("d", `M100 ${top}H183`);
      wires[1].setAttribute("d", `M237 ${top}${upper}`);
      wires[2].setAttribute("d", lower);
      coats[0].setAttribute("d", `M237 ${top}${upper}`);
      coats[2].setAttribute("d", lower);
      colour(wires[0], 1);
      colour(wires[1], over ? 0 : touching ? 0.5 : 1);
      colour(wires[2], touching ? 0.15 : 0);
      edge.setAttribute("transform", `translate(0 ${down * (LOW - HIGH - 12)})`);
      own.melt(touching ? (time - 0.5) / 0.9 : 0);
      own.blow(over);
      flow.along(over ? null : touching ? `M100 ${top}H270Q286 ${top} 286 ${top + 20}V${HIGH - 16}Q286 ${HIGH} 302 ${HIGH}H350C380 ${HIGH} 380 ${y} 400 ${y}V${LOW}H302Q286 ${LOW} 286 ${LOW + 16}V${FOOT - 16}Q286 ${FOOT} 270 ${FOOT}H100Z` : `M100 ${top}${upper}V${LOW}H302Q286 ${LOW} 286 ${LOW + 16}V${FOOT - 16}Q286 ${FOOT} 270 ${FOOT}H100Z`);
      flow.move((touching ? 620 : pace(ARM.amps) * 0.5) * passed);
    },
  };
}

/** Volts are height: they sink on the way there, and what has come down in the motor sinks further on the way back. `of(state)` = { amps, long, size, quiet, load }. */
function sloped(names, of) {
  const [FOOT, VOLT, STEEP, LEFT] = [590, 36, 8, 110];
  const y = (volts) => FOOT - volts * VOLT;
  const [source, flow, load, warm] = [tower({ x: LEFT, foot: FOOT, volt: VOLT, full: PACK.volts }), new Flow(), new Fade([0, y(PACK.volts)], [0, FOOT]), waves({ count: 4 })];
  const fades = [0, 1].map(() => new Fade([LEFT, 0], [700, 0]));
  const [wires, body] = [[0, 1].map(() => line("wire copper-line")), rect("load-face")];
  const [first, second, left, name, long] = [said("", "middle"), said("", "middle"), said("", "start", "sum-word on-stage"), said(), said()];
  body.setAttribute("style", `fill: ${load.paint}`);
  source.show(PACK.volts);
  let now = null;
  return {
    node: [fades.map((one) => one.node), load.node, wires, source.node, body, flow.node, warm.node, first, second, left, name, long, at(LEFT + 6, y(PACK.volts) - 20, `${PACK.volts} V`), at(400, 676, names.steep, "middle", "note-word")],
    update(_, state, passed) {
      const goal = of(state);
      now = now ? { ...goal, long: follow(now.long, goal.long, passed * 9), size: follow(now.size, goal.size, passed * 9) } : { ...goal };
      const each = (lost(now.amps, now.long, now.size) / 2) * STEEP;
      const [x, high, low] = [250 + now.long * 130, y(PACK.volts - each), y(each)];
      const ways = [[LEFT, y(PACK.volts), x, high, 1, 1 - each / PACK.volts], [LEFT, FOOT, x, low, 0, each / PACK.volts]];
      ways.forEach(([x1, y1, x2, y2, from, to], n) => {
        fades[n].node.setAttribute("x2", x2);
        fades[n].set(from, to);
        wires[n].setAttribute("d", `M${x1} ${y1}L${x2} ${y2 + 0.01}`);
        wires[n].style.stroke = fades[n].paint;
        wires[n].style.strokeWidth = `${8 + now.size * 6}px`;
      });
      load.set(1, 0);
      lay(body, x - 33, high, 66, low - high);
      flow.along(`M${LEFT} ${y(PACK.volts).toFixed(0)}L${x.toFixed(0)} ${high.toFixed(0)}V${low.toFixed(0)}L${LEFT} ${FOOT}Z`);
      flow.move(pace(now.amps) * 0.5 * passed);
      warm.node.setAttribute("transform", `translate(${(LEFT + x) / 2} ${(y(PACK.volts) + high) / 2 - 24})`);
      warm.move(lost(now.amps, now.long, now.size) * now.amps * 1.4, passed);
      const half = lost(goal.amps, goal.long, goal.size) / 2;
      const middle = (LEFT + 40 + x) / 2;
      put(first, middle, (y(PACK.volts) + high) / 2 + 56, goal.quiet ? "−? V" : `−${show(half, 2)} V`);
      put(second, middle, (FOOT + low) / 2 - 32, goal.quiet ? "−? V" : `−${show(half, 2)} V`);
      put(left, x + 50, (high + low) / 2 + 12, goal.quiet ? "? V" : `${show(PACK.volts - 2 * half, 2)} V`, "start");
      put(name, x - 33, low + 44, names[goal.load], "start");
      put(long, middle, FOOT + 44, `${show(goal.long, 2)} m`);
    },
  };
}

/** A cable cut through, alone in the air, in a tube, and with three others; beside it the table of what each size bears there. */
function places(names) {
  const cut = (x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, svg("circle", { class: "sheath", r: 44 }), [-20, 20].map((dx) => [svg("circle", { class: "coat-cut", cx: dx, r: 18 }), svg("circle", { class: "copper-cut", cx: dx, r: 10 })]));
  const tube = () => svg("circle", { class: "tube", cx: 196, cy: 350, r: 118 });
  const views = { free: [cut(196, 350, 1.25)], closed: [tube(), cut(196, 350, 1.1)], bundle: [tube(), [[150, 304], [242, 304], [150, 396], [242, 396]].map(([x, y]) => cut(x, y, 0.95))] };
  const groups = Object.fromEntries(Object.entries(views).map(([name, inside]) => [name, svg("g", {}, inside)]));
  const [warm, name, rows, column] = [waves({ count: 6 }), said(), table({ x: 392, y: 104, wide: 376, columns: [[0, "start"], [126, "end"], [212, "end"], [292, "end"], [372, "end"]], line: 58, most: SIZES.length, head: ["mm²", "AWG", ...names.heads] }), rect("lit-place", 0, 108, 84, 462, 8)];
  const cutOff = (amps) => show(Math.floor(amps * 10) / 10, 1);
  rows.show(SIZES.map((one) => [show(one.size), one.awg, ...Object.keys(views).map((where) => cutOff(bears(one, where)))]));
  return {
    node: [Object.values(groups), stand(warm.node, 196, 216), name, at(196, 560, names.at_most), column, rows.node, at(676, 78, names.bears_a)],
    update(_, { place }, passed) {
      for (const [one, node] of Object.entries(groups)) node.style.display = one === place ? "" : "none";
      warm.move({ free: 5, closed: 3, bundle: 1.5 }[place], passed);
      put(name, 196, 130, names[place]);
      column.setAttribute("x", 392 + { free: 212, closed: 292, bundle: 372 }[place] - 74);
    },
  };
}

/** A pack whose cable ends in a short, above a paper on which its warmth is drawn. */
function shorting(names, { fused }) {
  const [TOP, FOOT, FAR] = [114, 272, 640];
  const [source, own, flow, out] = [tower({ x: 110, foot: FOOT, volt: (FOOT - TOP) / PACK.volts, full: PACK.volts }), blade(5), new Flow(), said("", "middle", "sum-word on-stage")];
  const fades = [0, 1].map(() => new Fade([110, 0], [FAR, 0]));
  const [near, wires, ends] = [line("wire copper-line"), [0, 1].map(() => line("wire copper-line")), svg("circle", { class: "touching", cx: FAR + 24, cy: 193, r: 13 })];
  const paper = heatPaper(names, BARE.points, { until: 1, marks: [0, 0.25, 0.5, 0.75, 1] });
  const cold = fused && heatPaper(names, [[0, ROOM], [FUSED.ended, FUSED.warm], [1, FUSED.warm]], { until: 1, marks: [0, 0.25, 0.5, 0.75, 1], dotted: BARE.points });
  const papers = [svg("g", {}, paper.node), svg("g", {}, cold ? cold.node : [])];
  const slow = said();
  source.show(PACK.volts);
  return {
    long: 2.6,
    node: [fades.map((one) => one.node), wires, near, source.node, ends, fused ? stand(own.node, 240, TOP, 0.82) : [], flow.node, out, slow, at(400, FOOT + 40, names.this_cable), papers],
    update(time, { tried, bare }, passed) {
      const uses = fused && !bare;
      const runs = fused || tried;
      const melting = uses && time < 1.2;
      const over = uses && time >= 1.2;
      const share = uses ? Math.max(0, time - 1.2) / 1.2 : time / 2.6;
      const flows = runs && !over;
      const gap = runs ? 0 : 1;
      wires[0].setAttribute("d", `M${uses ? 262 : 110} ${TOP}H${FAR}L${FAR + 24} ${193 - gap * 24}`);
      wires[1].setAttribute("d", `M110 ${FOOT}H${FAR}L${FAR + 24} ${193 + gap * 24}`);
      near.setAttribute("d", uses ? `M110 ${TOP}H218` : "");
      fades[0].set(...(over ? [0, 0] : flows ? [0.7, 0.35] : [1, 1]));
      fades[1].set(...(flows ? [0, 0.35] : [0, 0]));
      wires.forEach((one, n) => (one.style.stroke = fades[n].paint));
      colour(near, over ? 1 : 0.7);
      ends.style.opacity = runs ? 1 : 0;
      own.node.style.display = uses ? "" : "none";
      own.melt(melting ? time / 1.2 : 0);
      own.blow(over);
      flow.along(flows ? `M110 ${TOP}H${FAR}L${FAR + 24} 193L${FAR} ${FOOT}H110Z` : null);
      flow.move(620 * passed);
      put(out, 420, 196, !runs ? "? A" : over ? "0 A" : uses ? names.now_108 : names.first_126);
      put(slow, 420, 246, melting ? names.slowed.replace("{n}", show((time / 1.2) * FUSED.ended, 4)) : over ? names.ended : "");
      papers.forEach((one, n) => (one.style.display = (n === 1) === uses ? "" : "none"));
      (uses ? cold : paper).to(runs ? Math.min(1, share) : 0);
    },
  };
}

/** Three bars on one scale of A: what flows, the fuse, and what the wire bears. `of(state)` = { takes, fuse, size, bears, quiet }. */
function compared(names, of) {
  const [LEFT, RIGHT] = [70, 745];
  let most = 26; // A at the right end: more as soon as the fuse is huge
  const x = (amps) => LEFT + (amps / most) * (RIGHT - LEFT);
  const [ROWS, TALL] = [[190, 340, 490], 62];
  const bars = ["takes", "fuse", "bears"].map((name, n) => rect(`amp-bar of-${name}`, LEFT, ROWS[n], 0, TALL, 6));
  const [part, over, limit] = [line("goal-line"), rect("beyond", 0, ROWS[1], 0, TALL), line("goal-line danger-line")];
  const words = ROWS.map((y) => at(LEFT, y - 16, "", "start"));
  const values = ROWS.map(() => said("", "start", "sum-word on-stage"));
  const burns = [said("", "start"), said("", "start")];
  const own = blade();
  const [axis, marks] = [line("chart-axes"), [0, 10, 20, 30, 40].map((one) => ({ one, says: said("", "middle", "chart-word") }))];
  let now = null;
  return {
    node: [axis, marks.map(({ says }) => says), bars, over, limit, part, words, values, burns, stand(own.node, 700, 180, 0.95)],
    update(_, state, passed) {
      const goal = of(state);
      const all = [goal.takes, goal.fuse, goal.bears];
      now = now ? now.map((one, n) => follow(one, all[n], passed * 8)) : all;
      const wrong = goal.fuse > goal.bears;
      most = follow(most, wrong ? 45 : 26, passed * 6);
      const seen = marks.filter(({ one }) => one <= most);
      axis.setAttribute("d", `M${LEFT} 600H${RIGHT}${seen.map(({ one }) => `M${x(one)} 600v10`).join("")}`);
      marks.forEach(({ one, says }) => put(says, Math.min(RIGHT, x(one)), 644, one <= most ? `${one} A` : ""));
      all.forEach((_, n) => lay(bars[n], LEFT, ROWS[n], x(now[n]) - LEFT, TALL));
      bars[1].style.opacity = goal.quiet ? 0 : 1;
      part.setAttribute("d", goal.quiet || wrong ? "" : `M${x(now[1] * 0.75)} ${ROWS[0] - 8}v${TALL + 16}M${x(now[1] * 0.75)} ${ROWS[1] - 8}v${TALL + 16}`);
      limit.setAttribute("d", `M${x(now[2])} ${ROWS[1] - 8}v${TALL + 16}M${x(now[2])} ${ROWS[2] - 8}v${TALL + 16}`);
      lay(over, x(now[2]), ROWS[1], wrong ? x(now[1]) - x(now[2]) : 0, TALL);
      put(words[0], LEFT, ROWS[0] - 16, names.flows, "start");
      put(words[1], LEFT, ROWS[1] - 16, goal.quiet || wrong ? names.fuse : names.fuse_quarters, "start");
      put(words[2], LEFT, ROWS[2] - 16, names.wire_bears.replace("{n}", show(goal.size)), "start");
      const ends = [goal.quiet || wrong ? now[0] : Math.max(now[0], now[1] * 0.75), Math.max(goal.quiet || !wrong ? now[1] : 0, now[2] - now[1] < 1.5 ? now[2] : 0), now[2]]; // clear of the dashed lines
      values.forEach((one, n) => put(one, n === 1 && wrong ? x(now[2]) + 20 : x(ends[n]) + 16, ROWS[n] + 43, n === 1 && goal.quiet ? "? A" : `${show(all[n], 1)} A`, "start"));
      values[1].classList.toggle("on-bar", wrong);
      put(burns[0], x(now[2]) + 116, ROWS[2] + 26, wrong ? names.here_burns[0] : "", "start");
      put(burns[1], x(now[2]) + 116, ROWS[2] + 58, wrong ? names.here_burns[1] : "", "start");
      own.says(goal.quiet ? "?" : show(goal.fuse, 1));
    },
  };
}

/** The cable to the arm, one metre long, with a bad place 30 cm from the battery. The fuse can be anywhere on it. */
function anywhere(names) {
  const [LEFT, CM, TOP, FOOT] = [130, 5.6, 300, 480];
  const x = (cm) => LEFT + cm * CM;
  const [source, own, flow, warm] = [tower({ x: 80, foot: FOOT, volt: (FOOT - TOP) / PACK.volts, full: PACK.volts }), blade(5), new Flow(), waves({ count: 6 })];
  const wires = [0, 1, 2, 3].map(() => line("wire copper-line"));
  const [bad, says, rings] = [line("unsafe"), said(), svg("circle", { class: "touching", cx: x(RUBBED), cy: (TOP + FOOT) / 2, r: 12 })];
  const holder = svg("g", {}, own.node);
  source.show(PACK.volts);
  const arm_ = rect("load-face arm-block", x(100) - 4, TOP - 14, 70, FOOT - TOP + 28, 10);
  return {
    long: 2.4,
    node: [bad, wires, source.node, arm_, rings, flow.node, svg("g", { class: "hot" }, warm.node), holder, says, at(x(100) + 30, FOOT + 60, names.arm), at(80, FOOT + 48, names.battery),
      line("chart-axes", `M${x(0)} 580H${x(100)}${[0, 20, 40, 60, 80, 100].map((one) => `M${x(one)} 580v9`).join("")}`), [0, 20, 40, 60, 80, 100].map((one) => at(x(one), 620, String(one), "middle", "chart-word")), at(x(50), 662, names.cm)],
    update(time, { spot }, passed) {
      const saves = spot < RUBBED;
      const [touches, over] = [time > 0.4, time > 1.1 && saves];
      const [f, r] = [x(spot), x(RUBBED)];
      const meet = (TOP + FOOT) / 2;
      wires[0].setAttribute("d", `M80 ${TOP}H${f - 24}`);
      wires[1].setAttribute("d", `M${f + 24} ${TOP}H${x(100)}`);
      wires[2].setAttribute("d", `M80 ${FOOT}H${x(100)}`);
      wires[3].setAttribute("d", touches ? `M${r} ${TOP}V${FOOT}` : "");
      const live = over ? 0 : touches ? 0.35 : 1;
      colour(wires[0], over ? 1 : touches ? 0.6 : 1);
      colour(wires[1], live);
      colour(wires[2], 0);
      colour(wires[3], over ? 0 : 0.3);
      bad.setAttribute("d", `M80 ${TOP}H${f - 24}`);
      holder.setAttribute("transform", `translate(${f} ${TOP}) scale(0.9)`);
      own.melt(touches && !over && saves ? (time - 0.4) / 0.7 : 0);
      own.blow(over);
      rings.style.opacity = touches ? 1 : 0;
      flow.along(over ? null : touches ? `M80 ${TOP}H${r}V${FOOT}H80Z` : `M80 ${TOP}H${x(100)}V${FOOT}H80Z`);
      flow.move((touches ? 620 : 150) * passed);
      warm.node.setAttribute("transform", `translate(${(80 + r) / 2 + 20} ${FOOT - 26})`);
      warm.move(touches && !saves ? 5 : 0, passed);
      put(says, 440, 110, !touches ? "" : saves ? (over ? names.cuts : "") : names.still_whole);
    },
  };
}

/** Four kinds of fuse, each with three lines about it. */
function kinds(names) {
  const disc = svg("g", {}, line("can-leg", "M-26 20V150M26 20V150"), svg("circle", { class: "ptc-body", r: 72 }), text(0, 10, "X10", { class: "ptc-word" }));
  const breaker = svg("g", {}, rect("breaker-body", -80, -110, 160, 200, 14), rect("breaker-slot", -26, -66, 52, 96, 8), rect("breaker-lever", -18, -58, 36, 44, 6), svg("circle", { class: "copper", cx: -44, cy: 112, r: 15 }), svg("circle", { class: "copper", cx: 44, cy: 112, r: 15 }));
  const views = { blade: stand(blade(5).node, 400, 380, 2.3), glass: stand(glassFuse(320, 96), 240, 250), ptc: stand(disc, 400, 210), breaker: stand(breaker, 400, 250, 1.1) };
  const facts = [0, 1, 2].map((n) => at(400, 500 + n * 48, "", "middle", n ? "beside-word fact" : "sum-word on-stage"));
  return {
    node: [Object.values(views), facts],
    update(_, { kind }) {
      for (const [name, node] of Object.entries(views)) node.style.display = name === kind ? "" : "none";
      facts.forEach((one, n) => put(one, 400, 490 + n * 50, names.facts[kind][n]));
    },
  };
}

/** A switch before empty capacitors. Closed at once it lets a huge current through; with a resistor beside it they fill first. */
function snapping(names) {
  const [TOP, FOOT, SWITCH, PLATES] = [150, 310, [300, 400], 520];
  const [source, flow, paper] = [tower({ x: 110, foot: FOOT, volt: (FOOT - TOP) / PACK.volts, full: PACK.volts }), new Flow(), filling(names)];
  const [near, far, below, lever, beside, spark] = [line("wire"), line("wire"), line("wire"), line("contact-arm"), line("wire thin-wire"), line("spark", "M330 112l-10 -26M350 104v-30M370 112l10 -26")];
  const [amps, plates] = [said("", "middle", "sum-word on-stage"), [line("plate thick", `M${PLATES - 48} 214H${PLATES + 48}`), line("plate thick", `M${PLATES - 48} 246H${PLATES + 48}`)]];
  const body = svg("g", {}, stand([rect("resistor-coat-plain", -36, -14, 72, 28, 8), line("zigzag-line", `M-26 0${zigzag(52, 7)}`)], 322, 78), line("wire gap-line", "M380 78H416"));
  const small = line("contact-arm"); // the small switch of the resistor
  body.append(small, ...[380, 416].map((x) => svg("circle", { class: "contact", cx: x, cy: 78, r: 7 })));
  source.show(PACK.volts);
  return {
    long: 3.4,
    node: [beside, near, far, below, source.node, plates, lever, SWITCH.map((x) => svg("circle", { class: "contact", cx: x, cy: TOP, r: 9 })), body, spark, flow.node, amps, at(PLATES + 66, 222, names.capacitors[0], "start"), at(PLATES + 66, 262, names.capacitors[1], "start"), at(350, TOP + 66, names.main_switch), paper.node],
    update(time, { way }, passed) {
      const soft = way === "soft";
      const slow = Math.max(0, time - 0.6);
      const gone = Math.min(0.8, slow * 0.36); // s of the real thing
      const closed = soft ? gone >= 0.6 : time > 0.6;
      const volts = time < 0.6 ? 0 : paper.volts(way, gone);
      const push = !soft && time > 0.6 && time < 1.1;
      near.setAttribute("d", `M110 ${TOP}H${SWITCH[0]}`);
      far.setAttribute("d", `M${SWITCH[1]} ${TOP}H${PLATES}V210`);
      below.setAttribute("d", `M110 ${FOOT}H${PLATES}V250`);
      beside.setAttribute("d", soft ? `M250 ${TOP}V78H286M358 78H444V${TOP}` : "");
      body.style.display = soft ? "" : "none";
      colour(near, 1);
      colour(beside, volts / PACK.volts);
      colour(far, volts / PACK.volts);
      colour(below, 0);
      lever.setAttribute("d", closed ? `M${SWITCH[0]} ${TOP}H${SWITCH[1]}` : `M${SWITCH[0]} ${TOP}L${SWITCH[1] - 12} ${TOP + 34}`);
      small.setAttribute("d", time > 0.6 && !closed ? "M380 78H416" : "M380 78L410 60");
      spark.style.opacity = push ? 1 : 0;
      const runs = push || (soft && time > 0.6 && volts < PACK.volts * 0.97);
      const loop = `${soft ? `M110 ${TOP}H250V78H444V${TOP}` : `M110 ${TOP}`}H${PLATES}V${FOOT}H110Z`;
      flow.along(runs ? loop : null);
      flow.move((push ? 620 : 260 * (1 - volts / PACK.volts)) * passed);
      const first = soft ? PACK.volts / FULL_OF.through : PACK.volts / FULL_OF.ohms;
      put(amps, 330, 278, time < 0.6 ? "0 A" : push || (soft && gone < 0.12) ? names.at_first.replace("{n}", show(first, 3)) : closed && soft ? names.calm : soft ? names.fills : names.over_now);
      paper.to(way, gone);
    },
  };
}

/** All that lies between battery and motors, in the order of the current. `wrong` is the robot of Practice, whose fuse sits too far back. */
function whole(names, wrong = false) {
  const [Y, UP, DOWN, SPLIT] = [330, 160, 500, 440];
  const source = tower({ x: 62, foot: Y + 190, volt: 190 / PACK.volts, full: PACK.volts });
  const lit = rect("lit-place", 0, 0, 0, 0, 14);
  source.show(PACK.volts);
  const wire = (d, part = 1) => svg("path", { class: "wire", d, style: `stroke: ${tint(part)}` });
  const fuseAt = (x, y, size = 0.62) => stand(blade().node, x, y, size);
  const guard = (x, y) => stand([line("wire gap-line", "M-24 0H24"), svg("path", { class: "guard-sign", d: "M-20 -20L14 0L-20 20Z" }), line("guard-bar", "M16 -21V21")], x, y);
  const switchAt = (x, y, more) => svg("g", {}, line("wire gap-line", `M${x - 30} ${y}H${x + 30}`), more ? [svg("path", { class: "wire thin-wire", d: `M${x - 44} ${y}V${y - 58}H${x + 44}V${y}`, style: `stroke: ${tint(1)}` }), rect("resistor-coat-plain", x - 34, y - 69, 40, 22, 7), line("wire gap-line", `M${x + 14} ${y - 58}h20`), line("contact-arm slim", `M${x + 14} ${y - 58}l17 -13`), [x + 14, x + 34].map((cx) => svg("circle", { class: "contact slim", cx, cy: y - 58, r: 5 }))] : [], line("contact-arm", `M${x - 30} ${y}L${x + 24} ${y - 22}`), [x - 30, x + 30].map((cx) => svg("circle", { class: "contact", cx, cy: y, r: 8 })));
  const box = (kind, x, y, wide, words) => svg("g", {}, rect(`part-box ${kind}`, x - wide / 2, y - 38, wide, 76, 10), at(x, y + 9, words, "middle", "in-box"));
  const stop = (x, y) => svg("g", {}, svg("circle", { class: "stop-plate", cx: x, cy: y, r: 34 }), svg("circle", { class: "stop-head", cx: x, cy: y, r: 23 }));
  const spots = { fuse: [96, Y - 100, 132, 162], guard: [199, Y - 78, 86, 108], switch: [264, Y - 92, 156, 154], branch: [456, UP - 92, 76, 150, 456, DOWN - 92, 76, 150], stop: [546, DOWN - 46, 90, 140], spikes: [648, DOWN - 50, 138, 100] };
  const [second, tells] = [rect("lit-place", 0, 0, 0, 0, 14), [0, 1].map((n) => at(400, 638 + n * 36, ""))];
  const early = wrong && line("unsafe", `M62 ${Y}H318`);
  return {
    node: [lit, second, early || [], wire(`M62 ${Y}H${SPLIT}`), wire(`M${SPLIT} ${Y}V${UP}H640`), wire(`M${SPLIT} ${Y}V${DOWN}H660`), source.node,
      wrong ? [switchAt(170, Y, true), fuseAt(348, Y)] : [fuseAt(158, Y), guard(240, Y), switchAt(342, Y, true)],
      fuseAt(494, UP), fuseAt(494, DOWN), stop(591, DOWN), box("brain-box", 696, UP, 132, names.brain), box("motor-box", 717, DOWN, 122, names.motors),
      wrong ? [at(170, Y + 48, names.main_switch), at(348, Y + 48, names.main_fuse), at(246, Y - 92, names.far_away)] : [at(162, Y + 46, names.main_fuse), at(242, Y - 42, names.guard), at(342, Y + 48, names.main_switch)],
      at(494, UP + 42, names.fuse), at(494, DOWN + 42, names.fuse), at(591, DOWN + 78, names.stop), at(62, Y + 232, names.battery), tells],
    update(_, { item, told }) {
      const [x = 0, y = 0, wide = 0, high = 0, ...more] = wrong ? [] : spots[item];
      lay(lit, x, y, wide, high);
      lay(second, ...(more.length ? more : [0, 0, 0, 0]));
      if (early) early.style.opacity = told ? 1 : 0;
      tells.forEach((one, n) => put(one, 400, 640 + n * 36, wrong ? "" : names.tells[item][n]));
    },
  };
}

/** Practice: it blew twice, and now somebody holds a larger one. */
function again(names) {
  const three = [[180, 5, true], [400, 5, true], [620, 15, false]].map(([x, amps, gone]) => {
    const one = blade(amps);
    one.blow(gone);
    return stand(one.node, x, 390, 1.35);
  });
  return { node: [three, [names.yesterday, names.today, names.and_now].map((words, n) => at(180 + n * 220, 446, words)), at(400, 560, names.wire_bears.replace("{n}", "0.5") + ": 5.3 A")], update() {} };
}

/** Build: the Ω of the reader's own ten metres, on a scale with copper and with aluminium that is only coated. */
function mine(names) {
  const [LEFT, RIGHT, MOST, Y] = [90, 730, 2, 400];
  const x = (ohms) => LEFT + (Math.min(MOST, ohms) / MOST) * (RIGHT - LEFT);
  const metres = 2 * CABLE.long;
  const [dot, says] = [svg("path", { class: "own-mark", d: "M0 0L-17 -34H17Z" }), said("", "middle", "sum-word on-stage")];
  return {
    node: [rect("copper-band", x(0.75), Y, x(CABLE.copper * metres) - x(0.75), 70, 4), rect("coated-band", x(1.1), Y, x(CABLE.aluminium * metres) - x(1.1), 70, 4), line("chart-axes", `M${LEFT} ${Y + 70}H${RIGHT}${[0, 0.5, 1, 1.5, 2].map((one) => `M${x(one)} ${Y + 70}v10`).join("")}`), [0, 0.5, 1, 1.5, 2].map((one) => at(x(one), Y + 114, String(one), "middle", "chart-word")),
      at(400, Y + 160, names.ten_metres), at(x(CABLE.copper * metres), Y - 24, names.copper, "end"), at(x(1.06), Y - 24, names.coated, "start"), dot, says],
    update(_, { milli, held, told }) {
      const own = cableOhms(milli, held);
      dot.setAttribute("transform", `translate(${x(own)} ${Y - 66})`);
      dot.style.opacity = told ? 1 : 0;
      put(says, x(own), Y - 114, told ? `${show(own)} Ω` : "");
    },
  };
}

/** The bars of Learn 7: the right fuse for what flows, or one of 40 A in its place. */
const chosen = ({ takes, fit }) => {
  const right = fuseFor(takes);
  const wire = wireFor(right);
  return { takes, fuse: fit === "huge" ? HUGE : right, size: wire.size, bears: wire.closed };
};

export const SCENES = {
  "learn-0": pinched,
  "learn-1": (names) => sloped(names, ({ long, size }) => ({ amps: ARM.amps, long, size, load: "arm" })),
  "learn-2": places,
  "learn-3": (names) => shorting(names, { fused: false }),
  "learn-4": (names) => shorting(names, { fused: true }),
  "learn-5": bearing,
  "learn-6": (names) => compared(names, chosen),
  "learn-7": anywhere,
  "learn-8": kinds,
  "learn-9": snapping,
  "learn-10": (names) => whole(names),
  "practice-0": (names) => sloped(names, ({ told }) => ({ ...WHEEL, quiet: !told, load: "wheel" })),
  "practice-1": (names) => compared(names, ({ told }) => ({ takes: PLAIN.amps, fuse: fuseFor(PLAIN.amps), size: 1, bears: PLAIN.bears, quiet: !told })),
  "practice-2": again,
  "practice-3": (names) => whole(names, true),
  "build-3": mine,
};
