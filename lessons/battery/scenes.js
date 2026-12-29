// Cells as blocks, as high as their volts and as wide as their Ah; the resistor that hides in every battery; a guard with a switch; and what a lithium
// cell does when it is hurt. One scene for each screen. The lines on paper are in graphs.js.

import { Fade, Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { glass, tower } from "../drawing/ladder.js";
import { robot } from "../drawing/robot.js";
import { BOX, CELL, CLIMB, FOUR, GUARD, LABEL, PLANE, POUCH, STARTS, TWO, energyOf, loadOhms, pack, show, under, warms } from "./cell.js";
import { HOURS, charging, lasting, pulled, sinking } from "./graphs.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, x, y, width, height) => Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) }).forEach(([name, value]) => node.setAttribute(name, value));
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const seen = (node, on) => (node.style.opacity = on ? 1 : 0);
const round = (volts) => volts.toFixed(1);

/** The first robot: its battery's volts beside it, and what happens to its brain when the motors start. */
function starting(names) {
  const [FOOT, VOLT] = [560, 72];
  const [own, high, says, state, brain] = [robot(), tower({ x: 110, foot: FOOT, volt: VOLT, full: FOUR.old.open }), said("", "start", "sum-word on-stage"), said("", "middle", "sum-word on-stage"), said()];
  const place = svg("g", {}, own.node);
  const least = FOOT - STARTS.least * VOLT;
  let [volts, turned] = [FOUR.old.open, 0];
  return {
    long: 2.6,
    node: [line("floor-line", `M60 ${FOOT}H760`), high.node, line("goal-line danger-line", `M50 ${least}H250`), text(262, least + 9, names.needs, { class: "beside-word", "text-anchor": "start" }), place, says, state, brain],
    update(time, { tried }, passed) {
      const pulls = tried && time > 0.5 && time < 1.5;
      volts = follow(volts, pulls ? under(FOUR.old, STARTS.amps) : FOUR.old.open, passed * 14);
      const down = tried && time > 0.75;
      turned += pulls ? passed * 5 : 0;
      own.turn(turned);
      high.show(volts);
      place.setAttribute("transform", `translate(${530 + (tried ? Math.min(1, Math.max(0, time - 0.5)) * 26 : 0)} ${FOOT}) scale(1.75)`);
      own.node.classList.toggle("asleep", down);
      put(says, 150, FOOT - Math.max(volts, 0.8) * VOLT + 22, `${round(volts)} V`, "start");
      put(state, 530, 190, down ? names.restarts : pulls ? names.motors_on : "");
    },
  };
}

/** Two batteries, first as plain boxes with their labels. Then each is as high as its volts and as wide as its Ah, with boxes to count. */
function compared(names) {
  const [FOOT, AH, V] = [540, 34, 21];
  const both = TWO.map(({ mah, volts }, n) => {
    const fade = new Fade([0, FOOT], [0, FOOT - TWO[1].volts * V]);
    fade.set(0, 1);
    return { mah, volts, middle: n ? 590 : 240, fade, face: rect("pack-face"), cuts: line("pack-cuts"), label: text(n ? 590 : 240, FOOT + 48, `${mah < 10000 ? mah : mah.toLocaleString("en-US")} mAh, ${volts} V`, { class: "beside-word" }), says: said("", "middle", "sum-word on-stage"), counts: said() };
  });
  let share = 0;
  return {
    node: [line("floor-line", `M40 ${FOOT}H770`), both.map(({ fade, face, cuts, label, says, counts }) => [fade.node, svg("g", { style: `--own: ${fade.paint}` }, face), cuts, label, says, counts]), text(400, 660, names.box, { class: "note-word box-word" })],
    update(_, { tried }, passed) {
      share = follow(share, tried ? 1 : 0, passed * 5);
      this.node.at(-1).style.opacity = tried ? 1 : 0;
      for (const { mah, volts, middle, face, cuts, says, counts } of both) {
        const [wide, high] = [[180, (mah / 1000) * AH], [150, volts * V]].map(([a, b]) => a + (b - a) * share);
        lay(face, middle - wide / 2, FOOT - high, wide, high);
        const [across, up] = [mah / 1000 / BOX.hours, volts / BOX.volts];
        cuts.setAttribute("d", share > 0.95 ? [...Array.from({ length: across - 1 }, (_, n) => `M${middle - wide / 2 + ((n + 1) * wide) / across} ${FOOT}v${-high}`), ...Array.from({ length: up - 1 }, (_, n) => `M${middle - wide / 2} ${FOOT - ((n + 1) * high) / up}h${wide}`)].join("") : "");
        put(says, middle, FOOT - high - 56, share > 0.9 ? `${energyOf(mah, volts).toFixed(0)} Wh` : "");
        put(counts, middle, FOOT - high - 20, share > 0.9 ? names.boxes.replace("{n}", String(across * up)) : "");
      }
    },
  };
}

/** A battery as it really is: its cells, and in the same case a resistor. `of(state)` = { open, ohms, amps, quiet }. Height is voltage. */
function inside(names, of, { volt = 66, full = 6 } = {}) {
  const [FOOT, LEFT, OUT, FAR] = [570, 130, 420, 660];
  const y = (volts) => FOOT - volts * volt;
  const [cells, warm, flow] = [tower({ x: LEFT, foot: FOOT, volt, full }), waves({ count: 6 }), new Flow()];
  const [falls, ends, load, wires] = [new Fade([200, 0], [360, 0]), svg("path", { class: "wire" }), new Fade([0, y(full)], [0, FOOT]), [0, 1, 2].map(() => svg("path", { class: "wire" }))];
  load.set(1, 0);
  const [body, motor, case_] = [svg("g", { class: "inner-body" }, glass(-66, -27, 132, 54), line("zigzag-line", "M-44 0l8 -13l15 26l15 -26l15 26l15 -26l12 13")), rect("load-face", FAR - 34), rect("battery-case", 60, 0, 348, 0, 18)];
  const [open, left, lost, inner, pole] = [said("", "middle"), said("", "start", "sum-word on-stage"), said("", "middle"), said("", "middle"), [svg("circle", { class: "pole", r: 12 }), svg("circle", { class: "pole", r: 12, cx: OUT, cy: FOOT })]];
  motor.setAttribute("style", `fill: ${load.paint}`);
  ends.setAttribute("stroke", falls.paint);
  let now = null;
  return {
    node: [case_, falls.node, load.node, wires, ends, cells.node, motor, flow.node, body, warm.node, pole, open, left, lost, inner, text(FAR, FOOT + 46, names.load, { class: "beside-word" }), text(234, FOOT + 72, names.battery, { class: "beside-word" })],
    update(_, state, passed) {
      const goal = of(state);
      now = now ? { ...goal, open: follow(now.open, goal.open, passed * 8), amps: follow(now.amps, goal.amps, passed * 8), ohms: follow(now.ohms, goal.ohms, passed * 8) } : { ...goal };
      const volts = Math.max(0, under(now, now.amps));
      const [top, low] = [y(now.open), y(volts)];
      cells.show(now.open);
      lay(case_, 60, top - 74, 348, FOOT + 28 - top + 74);
      const [from, to] = [now.open / full, volts / full];
      falls.set(from, to);
      ends.setAttribute("d", `M${LEFT} ${top}H200L360 ${low}H${OUT}`);
      ends.style.stroke = falls.paint;
      wires[0].setAttribute("d", `M${OUT} ${low}H${FAR}`);
      wires[0].style.stroke = tint(to);
      wires[1].setAttribute("d", `M${LEFT} ${FOOT}H${FAR}`);
      wires[1].style.stroke = tint(0);
      body.setAttribute("transform", `translate(280 ${(top + low) / 2}) rotate(${(Math.atan2(low - top, 160) * 180) / Math.PI})`);
      lay(motor, FAR - 34, low, 68, FOOT - low);
      pole[0].setAttribute("cx", OUT);
      pole[0].setAttribute("cy", low);
      flow.along(now.amps > 0.02 ? `M${LEFT} ${top.toFixed(0)}H200L360 ${low.toFixed(0)}H${FAR}V${FOOT}H${LEFT}Z` : null);
      flow.move(pace(now.amps) * passed * 0.8);
      warm.node.setAttribute("transform", `translate(280 ${(top + low) / 2 - 42})`);
      warm.move(warms(now.amps, now.ohms) / 1.6, passed);
      put(open, LEFT + 6, top - 34, `${goal.open} V`);
      put(left, OUT + 22, low - 30, goal.quiet ? "? V" : `${show(under(goal, goal.amps), goal.digits ?? 1)} V`, "start");
      const steep = Math.min(1, (low - top) / 240);
      put(inner, 280 - 62 * steep, (top + low) / 2 + 76 - 24 * steep, goal.unknown ? "? Ω" : `${show(goal.ohms)} Ω`);
    },
  };
}

/** How hard a cell is pulled, on a scale of C, and how many minutes it lasts then. */
function rated(names) {
  const [LEFT, RIGHT, MOST] = [110, 740, 15];
  const x = (c) => LEFT + (c / MOST) * (RIGHT - LEFT);
  const minutes = (min) => LEFT + (Math.min(120, min) / 120) * (RIGHT - LEFT);
  const [bar, time, limit, warm] = [rect("pull-bar", LEFT, 330, 0, 54, 6), rect("time-bar", LEFT, 540, 0, 54, 6), line("goal-line"), waves({ count: 6 })];
  const [amps, lasts, most, name] = [said("", "start", "sum-word on-stage"), said("", "start", "sum-word on-stage"), said("", "middle"), text(430, 0, "", { class: "beside-word", "text-anchor": "start" })];
  const kinds = { pouch: pouch(), power: roundCell() };
  const scale = (y, marks, at, unit) => svg("g", {}, line("chart-axes", `M${LEFT} ${y}H${RIGHT}${marks.map((one) => `M${at(one)} ${y}v9`).join("")}`), marks.map((one) => text(at(one), y + 40, `${one}${unit}`, { class: "chart-word" })));
  let now = 0;
  return {
    node: [Object.values(kinds).map((one) => svg("g", { transform: "translate(290 150)" }, one)), svg("g", { transform: "translate(290 78)" }, warm.node), name, scale(390, [0, 5, 10, 15], x, "C"), scale(600, [0, 30, 60, 90, 120], minutes, " min"), bar, time, limit, amps, lasts, most],
    update(_, { cell, pull }, passed) {
      const own = cell === "power" ? { hours: CELL.hours, most: CELL.amps / CELL.hours } : POUCH;
      now = follow(now, pull, passed * 8);
      const over = pull > own.most;
      for (const [kind, node] of Object.entries(kinds)) seen(node, kind === cell);
      this.node[1].classList.toggle("hot", over);
      bar.classList.toggle("over", over);
      warm.move((now / own.most) * 3, passed);
      lay(bar, LEFT, 330, x(now) - LEFT, 54);
      lay(time, LEFT, 540, minutes(60 / Math.max(0.5, now)) - LEFT, 54);
      limit.setAttribute("d", `M${x(own.most)} 312V396`);
      put(most, Math.max(LEFT + 60, x(own.most)), 298, names.maker_most.replace("{n}", show(own.most, 1)), own.most < 5 ? "start" : "middle");
      put(name, 420, 160, names[cell], "start");
      const wide = now < own.most && own.most < 5 ? x(own.most) : x(now); // clear of the line of the limit
      put(amps, wide > 560 ? LEFT + 16 : wide + 16, 370, `${show(pull * own.hours, 1)} A`, "start");
      amps.classList.toggle("on-bar", wide > 560);
      const till = minutes(60 / Math.max(0.5, now));
      put(lasts, till > 560 ? LEFT + 16 : till + 16, 580, `${show(60 / pull, 0)} min`, "start");
      lasts.classList.toggle("on-bar", till > 560);
    },
  };
}
/** A flat cell with its two tabs, 190 × 130 round (0, 0). `swell` is how far its sides stand out. */
function pouch(swell = 0) {
  return svg("g", { class: "pouch" }, rect("tab", -56, -84, 26, 28), rect("tab", 30, -84, 26, 28), svg("path", { class: "pouch-face", d: `M-95 -60Q0 ${-60 - swell} 95 -60Q${95 + swell} 0 95 65Q0 ${65 + swell} -95 65Q${-95 - swell} 0 -95 -60Z` }));
}
/** A round cell that lies, 190 × 62 round (0, 0). */
const roundCell = () => svg("g", { class: "pouch" }, rect("tab", 92, -13, 14, 26, 3), rect("pouch-face", -95, -31, 190, 62, 8), line("pouch-ring", "M74 -31V31"));

/** Cells in a row and side by side, and the label that such a pack has. `of(state)` = { rows, aside, quiet }. */
function stacked(names, of) {
  const [FOOT, HIGH, WIDE, MOST] = [590, 122, 112, { rows: 4, aside: 3 }];
  const all = Array.from({ length: MOST.rows * MOST.aside }, (_, n) => {
    const [row, side] = [Math.floor(n / MOST.aside), n % MOST.aside];
    const [low, x] = [FOOT - row * HIGH, 176 + side * WIDE];
    const fade = new Fade([0, low], [0, low - HIGH]);
    fade.set(row / MOST.rows, (row + 1) / MOST.rows);
    return { row, side, node: svg("g", { class: "lift" }, fade.node, svg("rect", { x: x - 13, y: low - HIGH + 4, width: 26, height: 14, rx: 3, fill: tint((row + 1) / MOST.rows) }), svg("rect", { x: x - 38, y: low - HIGH + 14, width: 76, height: HIGH - 18, rx: 9, fill: fade.paint }), text(x, low - HIGH + 44, "+"), text(x, low - 16, "−")) };
  });
  const bars = Array.from({ length: MOST.rows + 1 }, (_, n) => svg("path", { class: "joining", style: `stroke: ${tint(n / MOST.rows)}` }));
  const rungs = Array.from({ length: MOST.rows + 1 }, (_, n) => text(118, FOOT - n * HIGH + 10, `${show(n * CELL.volts, 1)}`, { class: "rung", "text-anchor": "end", style: `fill:${tint(n / MOST.rows, true)}` }));
  const [card, title, rows] = [rect("label-card", 524, 170, 250, 330, 14), said("", "middle", "sum-word label-name"), [0, 1, 2, 3].map(() => said("", "start", "label-word"))];
  return {
    node: [bars, all.map((one) => one.node), rungs, card, title, rows, text(118, FOOT + 48, names.v, { class: "chart-word", "text-anchor": "end" })],
    update(_, state) {
      const { rows: high, aside, quiet } = of(state);
      for (const { row, side, node } of all) node.classList.toggle("away", row >= high || side >= aside);
      bars.forEach((one, n) => {
        one.setAttribute("d", `M136 ${FOOT - n * HIGH}H${176 + (aside - 1) * WIDE + 40}`);
        seen(one, n <= high);
      });
      rungs.forEach((one, n) => one.classList.toggle("away", n > high));
      const own = pack(high, aside);
      put(title, 649, 226, `${high}S${aside}P`);
      const lines = [`${show(own.volts, 1)} V`, names.full_volts.replace("{n}", quiet ? "?" : show(own.full, 1)), `${show(own.hours, 1)} Ah`, `${show(own.watts, 0)} Wh`];
      rows.forEach((one, n) => put(one, 556, 290 + n * 56, lines[n], "start"));
    },
  };
}

/** Three cells in a row as bars with their two limits, and the guard's switch in their wire. `trouble` says what is going on. */
const TROUBLES = { fine: [3.7, 3.7, 3.7], empty: [3.05, GUARD.low, 3.05], full: [4.12, GUARD.high, 4.12], much: [3.4, 3.4, 3.4], ahead: [3.95, 4.15, 3.95] };
function guarded(names) {
  const [FOOT, TOP, LOW, HIGH] = [560, 250, 2.5, 4.4];
  const y = (volts) => FOOT - ((volts - LOW) / (HIGH - LOW)) * (FOOT - TOP);
  const cells = [0, 1, 2].map((n) => ({ x: 170 + n * 105, face: rect("cell-bar"), says: said() }));
  const [lever, flow, amps, happens, trims] = [line("lever"), new Flow(), said("", "middle", "sum-word on-stage"), said("", "middle", "beside-word"), waves({ count: 2 })];
  const WAY = "M170 222V140H740";
  let [volts, open, mark, time] = [[...TROUBLES.fine], 0, "", 0];
  return {
    node: [rect("battery-case", 112, 222, 326, 394, 18), line("wire guard-wire", "M170 222V140H500"), line("wire guard-wire", "M590 140H740"), rect("guard-box", 470, 84, 150, 112, 14), lever, svg("circle", { class: "pole", cx: 500, cy: 140, r: 9 }), svg("circle", { class: "pole", cx: 590, cy: 140, r: 9 }), text(545, 232, "BMS", { class: "beside-word" }), flow.node, amps, happens,
      cells.map(({ x, face, says }) => [rect("cell-glass", x - 36, TOP, 72, FOOT - TOP, 8), face, says]), [[GUARD.high, names.too_full], [GUARD.low, names.too_empty]].map(([at, words]) => [line("goal-line", `M126 ${y(at)}H470`), text(480, y(at) + 9, words, { class: "beside-word", "text-anchor": "start" })]), svg("g", { transform: `translate(${cells[1].x} ${TOP - 32})` }, trims.node)],
    update(_, { trouble }, passed) {
      if (mark !== trouble) [mark, time] = [trouble, 0];
      time += passed;
      const evens = trouble === "ahead" && time > 0.9;
      const goal = evens ? [4.15, 4.15, 4.15] : TROUBLES[trouble];
      volts = volts.map((one, n) => follow(one, goal[n], passed * (evens ? 1.6 : 6)));
      const cuts = ["empty", "full", "much"].includes(trouble) && time > 0.8;
      open = follow(open, cuts ? 1 : 0, passed * 12);
      lever.setAttribute("d", `M500 140L${(500 + 90 * Math.cos(open * 0.7)).toFixed(1)} ${(140 - 90 * Math.sin(open * 0.7)).toFixed(1)}`);
      cells.forEach(({ x, face, says }, n) => {
        lay(face, x - 36, y(volts[n]), 72, FOOT - y(volts[n]));
        face.classList.toggle("over", (trouble === "empty" || trouble === "full") && n === 1);
        put(says, x, FOOT + 40, `${volts[n].toFixed(2)} V`);
      });
      const [charges, still] = [trouble === "full" || trouble === "ahead", open > 0.3];
      flow.along(still ? null : WAY);
      flow.move((charges ? -1 : 1) * (trouble === "much" ? 420 : 110) * passed);
      put(amps, 690, 108, still ? "0 A" : trouble === "much" ? `${GUARD.amps} A!` : "");
      amps.classList.toggle("over", trouble === "much" && !still);
      trims.move(evens && volts[0] < 4.13 ? 2 : 0, passed);
      put(happens, 400, 660, names[`does_${trouble}`]);
    },
  };
}

/** What a hurt lithium cell does, where it rests, how it travels, and what one does with it. */
function dangers(names) {
  const views = { run: heats(names), plane: travels(names), swollen: rests(names), fire: leaves(names) };
  const groups = Object.fromEntries(Object.entries(views).map(([name, { node }]) => [name, svg("g", {}, node)]));
  return {
    node: Object.values(groups),
    update(_, { danger }, passed) {
      for (const [name, node] of Object.entries(groups)) node.style.display = name === danger ? "" : "none";
      views[danger].update?.(passed);
    },
  };
}
function heats(names) {
  const spots = [[400, 130, names.hotter], [590, 400, names.faster], [210, 400, names.more_heat]];
  const arrows = ["M480 160Q600 210 600 340M582 316L600 342L616 315", "M520 440Q400 500 285 440M314 438L284 439L300 465", "M200 340Q200 210 320 160M291 156L321 160L302 184"];
  const warm = waves({ count: 5 });
  let time = 0;
  return {
    node: [svg("g", { transform: "translate(400 330) scale(1.05)" }, roundCell()), svg("g", { class: "hot", transform: "translate(400 288)" }, warm.node), arrows.map((d) => svg("g", { class: "goes-round" }, line("round-arrow", d))), spots.map(([x, y, words]) => text(x, y, words, { class: "beside-word" })), text(400, 600, names.no_end, { class: "beside-word" })],
    update(passed) {
      time = (time + passed) % 5;
      warm.move(0.6 + time * 1.1, passed);
      [...this.node[2]].forEach((one, n) => one.classList.toggle("lit-arrow", Math.floor(time * (1 + time * 0.5) * 1.3) % 3 === n));
    },
  };
}
function travels(names) {
  const x = (wh) => 100 + (wh / 500) * 640;
  const own = Math.round(pack(3, 2).watts);
  const mark = (wh, words, y, anchor = "middle") => [line("goal-line", `M${x(wh)} ${y + 14}V298`), text(x(wh), y, words, { class: "beside-word", "text-anchor": anchor })];
  return { node: [rect("free-part", x(0), 300, x(PLANE.free) - x(0), 70), rect("asked-part", x(PLANE.free), 300, x(PLANE.asked) - x(PLANE.free), 70), rect("closed-part", x(PLANE.asked), 300, x(500) - x(PLANE.asked), 70), line("chart-axes", `M${x(0)} 370H${x(500)}${[0, 100, 160, 300, 500].map((one) => `M${x(one)} 370v10`).join("")}`), [0, 100, 160, 300, 500].map((one) => text(x(one), 412, String(one), { class: "chart-word" })), text(x(500), 452, "Wh", { class: "chart-word", "text-anchor": "end" }), mark(own, names.ours, 170), mark(480, names.large, 230, "end"), [[x(0), names.comes, 490], [x(0), names.asks, 540], [x(0), names.stays, 590]].map(([at, words, y], n) => [rect(["free-part", "asked-part", "closed-part"][n], at, y - 24, 34, 30, 5), text(at + 50, y, words, { class: "beside-word", "text-anchor": "start" })])] };
}
function rests(names) {
  return { node: [line("floor-line", "M40 560H770"), svg("path", { class: "house", d: "M60 560V400L140 330L220 400V560Z" }), line("house-door", "M118 560V480H162V560"), line("goal-line", "M224 590H500"), text(362, 630, names.far, { class: "beside-word" }), svg("path", { class: "sand-fill", d: "M512 430H728V552H512Z" }), svg("g", { transform: "translate(620 440) scale(0.72)" }, pouch(46), rect("tape", -66, -92, 132, 24, 4)), svg("path", { class: "sand-fill", d: "M512 476H728V552H512Z" }), svg("path", { class: "plastic-box", d: "M500 410L512 558H728L740 410" }), text(620, 340, names.taped, { class: "beside-word" }), text(620, 524, names.sand, { class: "beside-word on-sand" })] };
}
function leaves(names) {
  const warm = waves({ count: 5 });
  let time = 0;
  const walker = svg("g", { class: "walker" }, svg("circle", { cy: -128, r: 20 }), line("", "M0 -106V-52M0 -52L-24 0M0 -52L24 0M0 -94L-28 -64M0 -94L30 -72"));
  return {
    node: [svg("path", { class: "room", d: "M60 560V180H470V330M470 540V560H60" }), line("house-door open-door", "M470 330L560 360V560L470 540"), svg("g", { transform: "translate(190 505) scale(0.8)" }, roundCell()), svg("g", { class: "hot", transform: "translate(190 470)" }, warm.node), line("floor-line", "M40 560H770"), walker, text(265, 150, names.do_not_fight, { class: "beside-word" }), text(655, 300, names.call, { class: "beside-word" })],
    update(passed) {
      time = Math.min(3, time + passed);
      if (time >= 3) time = 0;
      warm.move(5, passed);
      walker.setAttribute("transform", `translate(${340 + Math.min(1, time / 2) * 320} 558)`);
    },
  };
}

/** Practice 4: the robot goes uphill, and the battery on its back has swollen. */
function bulging(names) {
  const own = robot();
  own.node.classList.add("asleep");
  return { node: [svg("path", { class: "slope", d: "M60 600L740 380V600Z" }), svg("g", { transform: "translate(400 490) rotate(-18) scale(1.9)" }, own.node, svg("g", { transform: "translate(-6 -140) scale(0.5)" }, pouch(50))), text(400, 120, names.swollen_pack, { class: "beside-word" })], update() {} };
}

/** `one` as long as `is(state)`, else `other`. */
function either(one, other, is) {
  const groups = [one, other].map(({ node }) => svg("g", {}, [node].flat(Infinity)));
  return {
    long: Math.max(one.long ?? 0, other.long ?? 0) || undefined,
    node: groups,
    update(time, state, passed) {
      const first = is(state);
      [first, !first].forEach((on, n) => (groups[n].style.display = on ? "" : "none"));
      (first ? one : other).update(time, state, passed);
    },
  };
}

export const SCENES = {
  "learn-0": starting,
  "learn-1": (names) => lasting(names, HOURS.learn),
  "learn-2": compared,
  "learn-3": sinking,
  "learn-4": (names) => either(pulled(names), inside(names, ({ age, amps }) => ({ ...FOUR[age], amps })), ({ hard }) => hard),
  "learn-5": rated,
  "learn-6": (names) => stacked(names, ({ rows, aside }) => ({ rows, aside })),
  "learn-7": charging,
  "learn-8": guarded,
  "learn-9": dangers,
  "practice-0": (names) => lasting(names, HOURS.practice),
  "practice-1": (names) => stacked(names, ({ told }) => ({ ...LABEL, quiet: !told })),
  "practice-2": (names) => inside(names, ({ told }) => ({ ...FOUR.fresh, amps: CLIMB.amps, quiet: !told })),
  "practice-3": bulging,
  "build-4": (names) => lasting(names, HOURS.build),
  "build-3": (names) => inside({ ...names, load: names.own_load, battery: names.own_cell }, ({ fell, held }) => ({ open: Number((held + fell / 1000).toFixed(3)), ohms: fell / 1000 / (held / loadOhms), amps: held / loadOhms, unknown: true, digits: 2 }), { volt: 230, full: 1.6 }),
};
