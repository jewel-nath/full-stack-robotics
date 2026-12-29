// The op-amp in its surroundings: the shunt in the motor's wire, a follower between a divider and its load, the whole circuit in signs, which gain fits,
// and what a piece of ground wire adds. The colour of a wire is its voltage, white beads are the current.

import { Flow, follow, pace, put, say, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { ladder } from "../drawing/ladder.js";
import { Stream } from "../drawing/middle.js";
import { table } from "../drawing/notes.js";
import { place } from "../drawing/parts.js";
import { shoe, wheel } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { feeler } from "./levels.js";
import { BRAIN, DIVIDER, PIN, SHUNT, WIRE, amplify, amps, drive, middle, milli, show } from "./amp.js";

const wire = (d = "", part = null) => svg("path", { class: "wire", d, style: `stroke:${part === null ? "var(--loose)" : tint(part)}` });
const said = (x, y, words = "", kind = "level-volts", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const lead = (d) => svg("path", { class: "sign-wire", d });
/** A shunt: a small block that bears heat, upright round (x, y). */
const block = (x, y, high = 92) => svg("rect", { class: "ceramic-body", x: x - 23, y: y - high / 2, width: 46, height: high, rx: 6 });
const SPIN = 5; // how fast a wheel turns, in rad a second

/** A wheel that turns while it is free, and has a shoe on it while it is held. */
function driven(radius) {
  const [own, node] = [wheel(radius), svg("g")];
  node.append(own.node, shoe(radius));
  let angle = 0;
  return {
    node,
    run(turns, passed, held = !turns) {
      own.turn((angle += turns ? SPIN * passed : 0));
      node.classList.toggle("held", held);
    },
  };
}

/** Learn 1: a battery, a motor and a small resistor in the wire back. The wheel can be held, and the resistor can be larger. */
function shunt(names) {
  const [LEFT, RIGHT, HIGH, LOW, FOOT] = [120, 500, 76, 640, 590];
  const [cells, own, flow, heat] = [ladder({ x: LEFT, foot: FOOT, step: 120, count: 4 }), driven(78), new Flow(), waves({ count: 3 })];
  cells.show(4, true);
  flow.along(`M${LEFT} ${FOOT}V${HIGH}H${RIGHT}V${LOW}H${LEFT}V${FOOT}`);
  const [plus, minus] = [wire(`M${LEFT} ${FOOT - 480}V${HIGH}H${RIGHT}V230`, 1), wire(`M${RIGHT} 230V${LOW}H${LEFT}V${FOOT}`, 0)];
  const [current, gets, falls, ohms, watts] = [said((LEFT + RIGHT) / 2, HIGH - 24), said(RIGHT + 98, 246, "", "level-volts", "start"), said(RIGHT + 62, 500, "", "big-volts", "start"), said(RIGHT - 42, 500, "", "level-volts", "end"), said(RIGHT + 62, 546, "", "plain-word", "start")];
  const span = svg("path", { class: "span-line", d: `M${RIGHT + 24} 436h22M${RIGHT + 24} 544h22M${RIGHT + 46} 436V544` });
  return {
    node: [plus, minus, cells.node, flow.node, place(own.node, RIGHT, 230), block(RIGHT, 490), svg("g", { transform: `translate(${RIGHT - 64} 420)` }, heat.node), span, said(RIGHT + 98, 204, names.motor, "plain-word", "start"), said(RIGHT - 42, 462, names.shunt, "plain-word", "end"), current, gets, falls, ohms, watts],
    update(_, { held, size }, passed) {
      const now = drive(held, size);
      own.run(!held, passed);
      flow.move(pace(now.amps) * passed);
      heat.move(now.watts * 2, passed);
      say(current, `${show(now.amps)} A`);
      say(gets, `${show(now.left)} V`);
      say(falls, `${milli(now.volts)} mV`);
      say(ohms, `${show(size)} Ω`);
      say(watts, names.heat.replace("{w}", now.watts < 0.1 ? show(now.watts, 3) : show(now.watts, 1)));
    },
  };
}

/** Learn 4: a divider, and a load that hangs straight on it or behind a follower. */
function buffer(names) {
  const [TOP, FOOT, TALL, X, BOX, LOAD] = [110, 590, 480, 170, 390, 662];
  const y = (volts) => FOOT - (volts / DIVIDER.volts) * TALL;
  const [upper, lower, load] = [stretched(0.8), stretched(0.8), stretched(0.8)];
  const [level, after] = [wire(), wire()];
  const box = svg("g", {}, svg("rect", { class: "amp-box", x: BOX, y: TOP - 16, width: 96, height: TALL + 66, rx: 14 }), said(BOX + 48, FOOT + 38, "op-amp", "amp-name"));
  const [first, second, takes, back] = [said(262, 0), said(LOAD + 44, 0, "", "level-volts", "start"), said(LOAD + 44, 0, "", "plain-word", "start"), said(BOX - 14, 0, "", "plain-word", "end")];
  const rail = (at, part) => svg("path", { class: "wire rail", d: `M50 ${at}H770`, style: `stroke:${tint(part)}` });
  const beads = [new Stream(), new Stream(), new Stream()];
  const dot = svg("circle", { class: "contact", cx: X, r: 10 });
  const [plus, joined] = [feeler("+"), [names.out, names.back].map((one) => said(BOX + 168, 0, one, "plain-word"))];
  let high = middle(DIVIDER, false);
  return {
    node: [rail(TOP, 1), rail(FOOT, 0), said(770, TOP - 22, `${DIVIDER.volts} V`, "rail-word warm", "end"), said(770, FOOT + 42, "0 V", "rail-word cool", "end"), upper.node, lower.node, level, box, after, load.node, dot, beads.map((one) => one.node), plus, joined, said(X - 48, 210, "1 kΩ", "plain-word", "end"), said(X - 48, FOOT - 100, "2 kΩ", "plain-word", "end"), first, second, takes, back],
    update(_, { hang }, passed) {
      const [hangs, between] = [hang !== "none", hang === "through"];
      const goal = middle(DIVIDER, hang === "straight");
      high = follow(high, goal, passed * 3.5);
      if (Math.abs(high - goal) < 0.004) high = goal;
      const [own, part] = [y(high), high / DIVIDER.volts];
      const inside = [upper.lay([X, TOP], [X, own], 100), lower.lay([X, own], [X, FOOT], 200)];
      upper.shade(1, part);
      lower.shade(part, 0);
      dot.setAttribute("cy", own);
      level.setAttribute("d", `M${X} ${own}H${between ? BOX : hangs ? LOAD : 330}`);
      after.setAttribute("d", between ? `M${BOX + 96} ${own}H${LOAD}` : "");
      for (const one of [level, after]) one.style.stroke = tint(part);
      box.style.display = between ? "" : "none";
      plus.setAttribute("transform", `translate(${BOX} ${own})`);
      joined.forEach((one, n) => one.setAttribute("y", own - (n ? 20 : 50)));
      for (const one of [plus, ...joined]) one.style.display = between ? "" : "none";
      load.node.style.display = hangs ? "" : "none";
      const way = hangs ? load.lay([LOAD, own], [LOAD, FOOT], 200) : [];
      load.shade(part, 0);
      put(first, 282, own - 24, `${show(high)} V`);
      put(second, LOAD + 44, own + 60, hangs ? `${show(high)} V` : "", "start");
      put(takes, LOAD + 44, own + 98, hangs ? `${show(high / 2)} mA` : "", "start");
      put(back, BOX - 20, own + 54, between ? "0 mA" : "", "end");
      const run = (mA) => mA * 46 * passed;
      beads[0].run(inside[0], run(DIVIDER.volts - high)); // through 1 kΩ, and below through 2
      beads[1].run(inside[1], run(high / 2));
      beads[2].node.style.display = hangs ? "" : "none";
      if (hangs) beads[2].run([...(between ? [[BOX + 48, TOP], [BOX + 48, own]] : [[X, own]]), ...way], run(high / 2));
    },
  };
}

/** The sign of the op-amp with its two resistors, as in a circuit diagram. `shunt` puts the motor and its shunt before it. */
function diagram(names, { motor = false } = {}) {
  const [IN, OUT, HIGH, LOW, NODE, BACK] = [340, 566, 246, 356, 270, 520];
  const own = driven(48);
  const word = (x, y, anchor = "start") => said(x, y, "", "level-volts", anchor);
  const words = { plus: word(motor ? 180 : 60, HIGH - 24), out: word(780, 280, "end"), rf: word(440, BACK - 34, "middle"), rg: word(NODE + 34, 604), shunt: word(150, 336), supply: word(462, 150) };
  const [back, foot, feed] = [lead(`M640 301V${BACK}H612`), lead(`M${NODE} ${BACK}V552`), motor ? lead(`M110 158V${HIGH}`) : svg("g")];
  const before = motor ? [feed, lead(`M110 ${HIGH}V270M110 ${HIGH}H${IN}M110 270${zigzag(110, 15, { down: true })}V410`), svg("g", { transform: "translate(110 410)" }, groundSign()), place(own.node, 110, 110), said(178, 96, names.motor, "plain-word", "start")] : [lead(`M60 ${HIGH}H${IN}`)];
  const sums = said(560, 664, "", "plain-word");
  return {
    node: svg("g", { class: "diagram" }, before, lead(`M${OUT} 301H770M445 220V160M445 382V414`), svg("g", { transform: "translate(445 408) scale(0.8)" }, groundSign()), back, lead(`M612 ${BACK}H520M360 ${BACK}H${NODE}`), svg("path", { class: "sign-wire", d: `M520 ${BACK}${zigzag(-160, 15)}` }), foot, lead(`M${IN} ${LOW}H${NODE}V${BACK}M${NODE} 552${zigzag(80, 15, { down: true })}V640`), svg("g", { transform: `translate(${NODE} 640) scale(0.8)` }, groundSign()),
      [[640, 301], [NODE, BACK], ...(motor ? [[110, HIGH]] : [])].map(([cx, cy]) => svg("circle", { class: "sign-dot", cx, cy, r: 8 })),
      svg("path", { class: "amp-sign", d: `M${IN} 176V426L${OUT} 301Z` }), said(IN + 30, HIGH + 11, "+", "amp-letter"), said(IN + 30, LOW + 11, "−", "amp-letter"), Object.values(words), sums),
    /** What stands beside each part. `turns` lets the wheel turn. */
    show(says, { turns = false, cut = "" } = {}, passed = 0) {
      for (const [name, one] of Object.entries(words)) say(one, says[name] ?? "");
      say(sums, says.sums ?? "");
      back.setAttribute("d", cut === "rf" ? `M640 301V${BACK - 60}M612 ${BACK}h1` : `M640 301V${BACK}H612`);
      foot.style.opacity = cut === "rg" ? 0 : 1;
      feed.style.opacity = cut === "motor" ? 0 : 1;
      own.run(turns, passed, !turns && cut !== "motor");
    },
  };
}

/** Learn 7: the wheel turning and held, times the gain, against what the brain reads well. */
function choose(names) {
  const [TOP, FOOT] = [110, 560];
  const y = (volts) => FOOT - (volts / BRAIN) * (FOOT - TOP);
  const bar = (x) => ({ x, body: svg("rect", { class: "volt-bar", x: x - 48, width: 96 }), words: said(x, 0), small: said(x, FOOT + 80, "", "plain-word") });
  const [free, held] = [bar(230), bar(430)];
  const bars = [free, held];
  const signs = diagram(names, { motor: true });
  const plain = svg("g", {}, svg("rect", { class: "well-band", x: 60, y: y(PIN.most), width: 520, height: y(PIN.least) - y(PIN.most) }), wire(`M60 ${TOP}H580`, 1), wire(`M60 ${FOOT}H580`, 0), bars.map((one) => one.body), svg("path", { class: "band-line", d: `M60 ${y(PIN.most)}H590M60 ${y(PIN.least)}H590` }), bars.map((one) => [one.words, one.small]),
    said(600, TOP + 9, `${BRAIN} V`, "rail-word", "start"), said(600, y(PIN.most) + 9, `${PIN.most} V`, "rail-word", "start"), said(600, y(PIN.least) - 2, `${PIN.least} V`, "rail-word", "start"), names.well.map((one, n) => said(600, y(1.3) + n * 34, one, "plain-word", "start")), said(230, FOOT + 46, names.free), said(430, FOOT + 46, names.held));
  let shown = [0, 0];
  return {
    node: [plain, signs.node],
    update(_, { times, sign }, passed) {
      plain.style.display = sign ? "none" : "";
      signs.node.style.display = sign ? "" : "none";
      const pair = [drive(false), drive(true)];
      if (sign) signs.show({ plus: "16 mV", out: `${show(pair[0].volts * times)} V`, rf: `Rf ${times - 1} kΩ`, rg: "Rg 1 kΩ", shunt: `${SHUNT} Ω`, supply: `${BRAIN} V` }, { turns: true }, passed);
      shown = shown.map((now, n) => follow(now, amplify(pair[n].volts, times, BRAIN).out, passed * 8));
      bars.forEach(({ body, words, small, x }, n) => {
        const { out, asked } = amplify(pair[n].volts, times, BRAIN);
        body.setAttribute("y", y(shown[n]));
        body.setAttribute("height", FOOT - y(shown[n]));
        body.style.fill = tint(shown[n] / BRAIN);
        put(words, x, y(shown[n]) - (n ? 18 : 24), asked > out ? `${show(asked)} V?` : `${show(out)} V`);
        say(small, `${milli(pair[n].volts)} mV × ${times}`);
      });
    },
  };
}

/** Learn 11 and Practice 5: height in mV. The motor's current comes down through the shunt, and then a little more in the ground wire that leads to the battery. */
function ends({ two = false } = {}) {
  return (names) => {
    const most = two ? 100 : 200; // mV
    const [FOOT, X, MINUS, AMP] = [590, 190, 420, 600];
    const y = (volts) => FOOT - ((volts * 1000) / most) * 400;
    const [own, other, body, flow] = [driven(46), driven(46), stretched(0.8), new Flow()];
    const [slope, high, foot, down] = [wire(), wire(), wire(), wire()];
    const span = svg("path", { class: "span-line" });
    const [sees, thinks, truth, wireWord, ohms] = [said(AMP - 16, 0, "", "level-volts", "end"), said(AMP + 28, 0, "", "level-volts", "start"), said(AMP + 28, 0, "", "plain-word", "start"), said(0, 0, "", "plain-word", "end"), said(X - 44, 0, "", "plain-word", "end")];
    const [plusWord, footWord] = [said(AMP + 20, 0, names.plus, "plain-word", "start"), said(AMP + 20, 0, names.foot, "plain-word", "start")];
    const [side, sideFlow] = [wire(), new Flow()];
    const second = svg("g", {}, side, sideFlow.node, place(other.node, 380, 112));
    let [lift, near] = [0, 0];
    return {
      node: [svg("path", { class: "plumb", d: `M40 ${FOOT}H770` }), down, high, foot, slope, body.node, flow.node, place(own.node, X, 112), two ? second : [], svg("circle", { class: "contact", cx: MINUS, cy: FOOT, r: 11 }), said(MINUS, FOOT + 48, names.minus, "plain-word"), span, plusWord, sees, thinks, truth, wireWord, ohms, footWord],
      open: () => ([lift, near] = [0, 0]),
      update(_, { short, both, picked }, passed) {
        const right = two ? picked === 2 : short;
        const flows = two ? 0.5 : drive(true).amps;
        const more = two && both ? 1 : 0;
        lift = follow(lift, (flows + more) * WIRE, passed * 6);
        near = follow(near, right ? 1 : 0, passed * 6);
        const [top, end, zero] = [lift + flows * SHUNT, lift, lift * near];
        const way = body.lay([X, y(top)], [X, y(end)], 200);
        for (const one of [slope, high, foot, down, side]) one.style.stroke = tint(0.02);
        down.setAttribute("d", `M${X} 112V${y(top)}`);
        high.setAttribute("d", `M${X} ${y(top)}H${AMP}`);
        slope.setAttribute("d", `M${X} ${y(end)}L${MINUS} ${FOOT}`);
        foot.setAttribute("d", near > 0.5 ? `M${X} ${y(end)}H${AMP}` : `M${MINUS} ${FOOT}H${AMP}`);
        body.shade(0.04, 0.02);
        flow.along(null);
        flow.along(`M${X} 112V${y(top).toFixed(0)}L${way.map((one) => one.map((n) => n.toFixed(0)).join(" ")).join("L")}L${MINUS} ${FOOT}`);
        flow.move(pace(flows) * passed);
        const seen = top - (near > 0.5 ? end : 0);
        const base = near > 0.5 ? end : 0;
        span.setAttribute("d", `M${AMP - 12} ${y(base)}h24M${AMP - 12} ${y(top)}h24M${AMP} ${y(base)}V${y(top)}`);
        const centre = (y(base) + y(top)) / 2;
        put(sees, AMP - 16, centre + 11, `${milli(seen)} mV`, "end");
        put(thinks, AMP + 28, centre - 4, names.says.replace("{a}", show(amps(seen * 16), 1)), "start");
        put(truth, AMP + 28, centre + 34, names.true.replace("{a}", show(flows, 1)), "start");
        put(wireWord, (X + MINUS) / 2 - 24, FOOT + 30, `${milli(lift)} mV`, "end");
        plusWord.setAttribute("y", y(top) + 10);
        footWord.setAttribute("y", y(base) + 9);
        put(ohms, X - 44, (y(top) + y(end)) / 2 + 9, `${SHUNT} Ω`, "end");
        own.run(two, passed);
        if (!two) return;
        other.run(both, passed, false);
        side.setAttribute("d", `M380 112V330C380 430 330 ${y(end)} ${X + 60} ${y(end * 0.75)}`);
        sideFlow.along(both ? side.getAttribute("d") : null);
        sideFlow.move(pace(1) * passed);
      },
    };
  };
}

/** Learn 12: what one can take, and how many mA it may be wrong with a shunt of 0.1 Ω. */
function ready(names) {
  const own = table({ x: 50, y: 236, wide: 700, columns: [[0, "start"], [430, "end"], [700, "end"]], line: 78, most: 3, head: names.head });
  const chip = svg("g", { transform: "translate(470 60)" }, [22, 96].map((y) => svg("rect", { class: "leg", x: -26, y: y - 7, width: 30, height: 14, rx: 3 })), svg("rect", { class: "leg", x: 166, y: 52, width: 30, height: 14, rx: 3 }), svg("rect", { class: "chip-body", width: 170, height: 118, rx: 14 }), said(85, 70, "INA180", "chip-name"));
  const top = svg("g", {}, wire("M60 82H444M60 156H444M196 156V216", 0.02), block(196, 119, 62), said(154, 128, names.shunt, "plain-word", "end"), chip, wire("M666 119H760", 0.5));
  own.show(names.rows);
  return { node: [top, own.node], update() {} };
}

/** Practice: the circuit in signs with a question at one place. */
const asks = (what) => (names) => {
  const signs = diagram(names, { motor: what !== "volts" });
  const FAULTS = ["rf", "rg", "motor"]; // what the three options cut
  return {
    node: signs.node, long: what === "fault" ? 5 : 0,
    update(time, { told, picked }, passed) {
      if (what === "volts") return signs.show({ plus: "0.2 V", out: told ? "0.8 V" : "? V", rf: "Rf 3 kΩ", rg: "Rg 1 kΩ", supply: "5 V" });
      if (what === "amps") return signs.show({ plus: told ? "50 mV" : "? mV", out: "0.8 V", rf: "Rf 15 kΩ", rg: "Rg 1 kΩ", shunt: `${SHUNT} Ω`, supply: `${BRAIN} V`, sums: told ? names.found : "" }, { turns: true }, passed);
      if (what === "rf") return signs.show({ plus: told ? "0.1 V" : "? V", out: "2.4 V", rf: told ? "Rf 23 kΩ" : "Rf ? kΩ", rg: "Rg 1 kΩ", shunt: "0.05 Ω", supply: `${BRAIN} V` }, { turns: true }, passed);
      const cut = FAULTS[picked] ?? "";
      const turns = time < 2.5 && cut !== "motor";
      const plus = cut === "motor" ? "0 mV" : turns ? "16 mV" : "150 mV";
      return signs.show({ plus, out: cut === "rg" ? plus : cut === "motor" ? "0 V" : `${BRAIN} V`, rf: "Rf 15 kΩ", rg: "Rg 1 kΩ", shunt: `${SHUNT} Ω`, supply: `${BRAIN} V` }, { turns, cut }, passed);
    },
  };
};

export const CIRCUITS = { "learn-0": shunt, "learn-3": buffer, "learn-6": choose, "learn-10": ends(), "learn-11": ready, "practice-0": asks("volts"), "practice-1": asks("amps"), "practice-2": asks("rf"), "practice-3": asks("fault"), "practice-4": ends({ two: true }) };
