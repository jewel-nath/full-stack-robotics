// The screens on which one sees the circuit: the spike, the way of the current through the diode, how high the drain comes, a diode that is in backwards, the MOSFET that has to
// catch the spike itself, long wires, an H-bridge, and the questions of Practice.

import { diodeSign } from "../drawing/diode.js";
import { Flow, pace, svg } from "../drawing/draw.js";
import { ladder } from "../drawing/ladder.js";
import { mosfetSign } from "../drawing/mosfet.js";
import { tag } from "../drawing/notes.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { batterySign } from "../drawing/symbols.js";
import { BESIDE, Circuit, LEFT, TOP, X, paint, said, seen, trace, wire } from "./circuit.js";
import { Pipe } from "./pipe.js";
import { AMPS, ASKED, BREAKS, FULL, LEADS, MOSFET, STEP, TURNS, dies, drain, left, show, shorted, spike } from "./spike.js";

const CYCLE = { opens: 1.5, ends: 5.6 }; // s: when the MOSFET is switched off, and when all begins again
const SLOW = { diode: 110, alone: 900 }; // so many times slower than it is one sees the current end

/** What happens at a moment of the cycle. */
function moment(time, { amps = AMPS, guarded = true, battery = FULL, step = STEP } = {}) {
  if (time < CYCLE.opens) return { on: true, drain: 0, amps, way: "through" };
  const [against, slower] = guarded ? [step, SLOW.diode] : [BREAKS, SLOW.alone];
  const since = (time - CYCLE.opens) / slower;
  if (since > dies(against)) return { on: false, drain: battery, amps: 0, way: null };
  return { on: false, drain: guarded ? drain(0, step, battery) : MOSFET.bears, amps: left(since, against) * (amps / AMPS), way: guarded ? "round" : "through" };
}
const next = (time, passed) => (time + passed) % CYCLE.ends;

/** A stuck motor is switched off, with a diode or without one, and a scope draws the volts at the drain. */
function first(names) {
  const [own, scope] = [new Circuit(names, { load: "motor" }), trace(names)];
  let [time, was] = [0, null];
  return {
    node: [own.node, scope.node, said(322, 128, names.onScope)],
    open: () => (time = 0),
    update(_, { guard }, passed) {
      if (was !== guard) [was, time] = [guard, CYCLE.opens - 0.6];
      time = next(time, passed);
      const now = moment(time, { amps: TURNS.held, guarded: guard });
      own.update({ ...now, guarded: guard, held: true, hot: now.drain > 50 ? 3 : 0 }, passed);
      scope.to(time / CYCLE.ends, now.drain);
    },
  };
}

/** Where the current goes: first the learner guesses. The same in water. */
function round(names) {
  const [own, water] = [new Circuit(names), new Pipe(names)];
  let [time, was] = [0, false];
  return {
    node: [own.node, water.node],
    open: () => (time = 0),
    update(_, { tried, water: wet }, passed) {
      if (was !== wet) [was, time] = [wet, CYCLE.opens - 0.6];
      time = tried ? next(time, passed) : 0;
      seen(own.node, !wet);
      seen(water.node, wet);
      if (wet) return water.update(time >= CYCLE.opens ? { flows: moment(time).amps / AMPS, open: false } : { flows: 1, open: true }, passed);
      const now = moment(time);
      return own.update({ ...now, amps: now.amps * 1.6 }, passed);
    },
  };
}

/** How high the drain comes: the battery's volts, and those of the diode on top. */
function high(names) {
  const own = new Circuit(names);
  const parts = [said(620, TOP - 22, `${FULL} V`, "loop-volts"), said(BESIDE - 24, 216, `+${STEP} V`, "guard-volts", "end")];
  let time = 0;
  return {
    node: [own.node, parts],
    open: () => (time = CYCLE.opens),
    update(_, { tried }, passed) {
      time = CYCLE.opens + ((time - CYCLE.opens + passed) % 1.6); // always just after it was switched off
      own.update({ ...moment(time), asks: !tried }, passed);
      parts.forEach((one) => seen(one, tried));
    },
  };
}

/** The diode can be turned round. Backwards it is a short as soon as the MOSFET is on. */
function stripe(names) {
  const own = new Circuit(names);
  const much = tag("too-much");
  much.put(300, TOP, 300, 196, { tall: true, wide: 230 });
  let [time, was] = [0, false];
  return {
    node: [own.node, much.node],
    open: () => (time = 0),
    update(_, { turned }, passed) {
      if (was !== turned) [was, time] = [turned, CYCLE.opens + 2.6]; // it begins switched off
      time = next(time, passed);
      const on = time < CYCLE.opens + (turned ? 0.7 : 0);
      own.update(turned ? { on, drain: on ? 0 : FULL, amps: on ? 3 : 0, way: on ? "short" : null, turned, warm: on ? 3 : 0, shorted: on } : moment(time), passed);
      much.show(turned && on ? `${show(shorted, 0)} A` : on ? `${AMPS} A` : "0 A", names.fromBattery);
    },
  };
}

/** Without a diode the MOSFET breaks through and turns the spike into heat, so many times a second. */
function alone(names) {
  const [own, scope] = [new Circuit(names), trace(names)];
  let time = 0;
  return {
    node: [own.node, scope.node, said(322, 128, names.onScope), said(X + 108, 330, `${show(spike() * 1000, 0)} mJ`, "loop-volts", "start"), said(X + 108, 372, names.eachTime, "loop-word", "start")],
    open: () => (time = 1),
    update(_, state, passed) {
      time = next(time, passed);
      const now = moment(time, { guarded: false });
      own.update({ ...now, guarded: false, hot: now.drain > 50 ? 4 : 0 }, passed);
      scope.to(time / CYCLE.ends, now.drain);
    },
  };
}

/** A motor at the end of long wires. The diode is on the board, at the motor, or in both places. */
function far(names) {
  const [HIGH, DEEP, EDGE, MOTOR, FAR] = [150, 400, 330, 706, 560]; // y of the two wires, x of the board's edge, of the motor and of the diode there
  const [CELL, NEAR] = [88, 246]; // x of the battery and of the column with the MOSFET
  const lines = { high: wire(`M${CELL} 300V${HIGH}H${MOTOR}V225`), drain: wire(`M${MOTOR} 325V${DEEP}H${NEAR}V462`), low: wire(`M${NEAR} 538V600H${CELL}V328`) };
  const guard = (x) => ({ wires: [wire(`M${x} ${HIGH}V247`), wire(`M${x} 303V${DEEP}`)], node: svg("g", {}, svg("g", { transform: `translate(${x} 275) rotate(-90)` }, diodeSign(28)), said(x - 30, 238, names.diode, "loop-word", "end")) });
  const guards = { board: guard(NEAR + 24), motor: guard(FAR) };
  const all = Object.values(guards).map(({ wires, node }) => svg("g", {}, wires, node)); // the one on the board, and the one at the motor
  const [one, flow, ring] = [wheel(50), new Flow(), svg("circle", { class: "loop-spot", cx: NEAR, cy: DEEP, r: 15 })];
  const [reads, field] = [said(NEAR - 24, DEEP + 46, "", "loop-volts", "end"), svg("g", { class: "wire-field" }, [390, 470, 620].map((x) => [HIGH, DEEP].map((y) => svg("ellipse", { cx: x, cy: y, rx: 12, ry: 30 }))))];
  const way = { through: `M${CELL} 328V${HIGH}H${MOTOR}V${DEEP}H${NEAR}V600H${CELL}V328`, board: `M${NEAR + 24} ${HIGH}H${MOTOR}V${DEEP}H${NEAR + 24}V${HIGH}`, motor: `M${FAR} ${HIGH}H${MOTOR}V${DEEP}H${FAR}V${HIGH}` };
  const extra = (TURNS.held * LEADS.henry) / LEADS.seconds;
  let time = 0;
  return {
    node: [svg("rect", { class: "small-board", x: 40, y: 96, width: EDGE - 40, height: 540, rx: 14 }), field, Object.values(lines), svg("g", { class: "small-battery", transform: `translate(${CELL} 314)` }, batterySign({ many: false })), place(mosfetSign(38), NEAR, 500), all, place(one.node, MOTOR, 275), flow.node, ring, reads,
      said(186, 676, names.board), said(MOTOR, 676, names.motor), said(480, 118, names.longWires), said(NEAR - 14, 566, names.mosfet, "loop-word", "end")],
    open: () => (time = 0.6),
    update(_, { sits }, passed) {
      time = next(time, passed);
      const now = moment(time, { amps: TURNS.held });
      const [board, motor] = [sits !== "motor", sits !== "board"];
      [board, motor].forEach((on, n) => seen(all[n], on));
      const jumps = !board && !now.on && time < CYCLE.opens + 0.8; // what the long wires hold has nowhere to go
      const volts = jumps ? now.drain + extra : now.drain;
      paint(lines.high, 1);
      paint(lines.low, 0);
      paint(lines.drain, volts / FULL);
      for (const { wires } of Object.values(guards)) [1, volts / FULL].forEach((part, n) => paint(wires[n], part));
      flow.along(now.way && (now.on ? way.through : board ? way.board : way.motor));
      seen(flow.node, Boolean(now.way) && now.amps > 0.05);
      flow.move(pace(now.amps) * passed);
      field.style.opacity = now.on || (board && now.way) ? now.amps / TURNS.held : 0;
      reads.textContent = `${jumps ? "≈ " : ""}${show(volts, jumps ? 0 : 1)} V`;
      reads.classList.toggle("over", jumps);
    },
  };
}

/** An H-bridge with a diode inside each MOSFET. When all four are off, the current goes on through two of them, back into the battery. */
function bridge(names) {
  const [L, R, HIGH, DEEP, MID] = [292, 640, 92, 630, 361]; // x of the two columns, y of the two rails and of the motor
  const at = [[L, 226], [R, 226], [L, 496], [R, 496]]; // S1 to S4
  const SIZE = 38;
  const rails = { high: wire(`M${LEFT} 137V${HIGH}H${R}V${226 - SIZE}M${L} ${HIGH}V${226 - SIZE}`), low: wire(`M${L} ${496 + SIZE}V${DEEP}M${R} ${496 + SIZE}V${DEEP}H${LEFT}V585`), left: wire(`M${L} ${226 + SIZE}V${496 - SIZE}M${L} ${MID}H${(L + R) / 2}`), right: wire(`M${R} ${226 + SIZE}V${496 - SIZE}M${R} ${MID}H${(L + R) / 2}`) };
  const cells = ladder({ x: LEFT, foot: 585, step: 112, count: 4 });
  cells.show(4, true);
  const inner = at.map(([x, y]) => svg("g", { class: "bridge-diode" }, svg("path", { class: "diode-wire", d: `M${x} ${y - 52}H${x + 56}V${y + 52}H${x}` }), svg("g", { transform: `translate(${x + 56} ${y}) rotate(-90)` }, diodeSign(15))));
  const lit = at.map(([x, y]) => svg("rect", { class: "switch-on", x: x - 50, y: y - 46, width: 72, height: 92, rx: 10 }));
  const [one, flow] = [wheel(54), new Flow()];
  const ways = {
    on: `M${LEFT} 585V${HIGH}H${L}V${MID}H${R}V${DEEP}H${LEFT}V585`,
    off: `M${LEFT} 137V585V${DEEP}H${L}V548h56v-104h-56V${MID}H${R}V278h56v-104h-56V${HIGH}H${LEFT}V137`,
  };
  let [time, angle] = [0, 0];
  return {
    node: [Object.values(rails), cells.node, lit, inner, at.map(([x, y], n) => [place(mosfetSign(SIZE), x, y), said(x - 64, y + 8, `S${n + 1}`, "small-name", "end")]), place(one.node, (L + R) / 2, MID), flow.node, said((L + R) / 2, 690, names.slowly)],
    open: () => (time = 0),
    update(_, { bridge: state }, passed) {
      time = state === "off" ? time + passed : 0;
      const on = state === "on";
      const long = 2.6; // s of the picture until the field is empty
      const share = on ? 1 : Math.max(0, 1 - (time % (long + 2)) / long);
      const flows = share > 0.02;
      paint(rails.high, 1);
      paint(rails.low, 0);
      paint(rails.left, on ? 1 : 0);
      paint(rails.right, on ? 0 : 1);
      if (!on && !flows) for (const name of ["left", "right"]) paint(rails[name], null);
      lit.forEach((one, n) => (one.style.opacity = on && (n === 0 || n === 3) ? 1 : 0));
      inner.forEach((one, n) => one.classList.toggle("leads", !on && flows && (n === 1 || n === 2)));
      flow.along(ways[on ? "on" : "off"]);
      seen(flow.node, flows);
      flow.move(150 * share * passed);
      one.turn((angle += passed * (on ? 3 : 2.4)));
    },
  };
}

/** Four small circuits in signs. Only in one of them the diode catches the spike. The one that was picked shows what it does. */
function four(names) {
  const all = ["turned", "across", "right", "behind"].map((kind, n) => {
    const [x, y] = [58 + (n % 2) * 380, 38 + (n > 1) * 336];
    const [col, low] = [x + 160, y + 250];
    const beside = col + 78;
    const sign = (at, up) => svg("g", { transform: `translate(${kind === "behind" ? col : beside} ${at}) rotate(${up ? -90 : 90})` }, diodeSign(17));
    const spool = (top, long) => svg("path", { class: "sign-wire", d: `M${col} ${top}${"a9 9 0 0 1 0 18".repeat(long)}` });
    const [upper, lower] = [y + 26, y + 98]; // the ends of the coil
    const loop = (from, to, middle) => `M${col} ${from}H${beside}V${middle - 17}M${beside} ${middle + 17}V${to}H${col}`;
    const extra = { turned: loop(y + 10, y + 114, y + 62), right: loop(y + 10, y + 114, y + 62), across: loop(y + 122, y + 226, y + 174), behind: "" }[kind];
    const [from, to] = kind === "behind" ? [y + 70, y + 142] : [upper, lower];
    const node = svg("g", {}, svg("path", { class: "sign-wire", d: `M${x} ${y + 111}V${y}H${col}V${kind === "behind" ? y + 17 : from}${kind === "behind" ? `M${col} ${y + 51}V${from}` : ""}M${col} ${to}V${y + 146}M${col} ${y + 202}V${low}H${x}V${y + 139}M${col - 28} ${y + 188}h-26${extra}` }), spool(from, 4),
      svg("g", { class: "small-battery", transform: `translate(${x} ${y + 125})` }, batterySign({ many: false })), place(mosfetSign(28), col, y + 174), sign({ turned: y + 62, right: y + 62, across: y + 174, behind: y + 34 }[kind], kind === "right" || kind === "across"), said(col + 128, y + 34, "ABCD"[n], "small-name", "start"));
    const says = said(x + 130, low + 40, "", "loop-says");
    return { kind, says, node: svg("g", {}, node, says) };
  });
  return {
    node: all.map((one) => one.node),
    update: (_, { picked }) => all.forEach(({ kind, says }, n) => {
      says.textContent = picked === n ? names.does[kind] : "";
      says.classList.toggle("danger", kind !== "right");
    }),
  };
}

/** A relay on another battery: how many volts are at the drain? */
function asked(names) {
  const own = new Circuit(names, { volts: ASKED.battery, count: 6 });
  let time = CYCLE.opens;
  return {
    node: [own.node, said(BESIDE - 24, 216, `${ASKED.step} V`, "guard-volts", "end"), said(LEFT + 48, 250, `${ASKED.battery} V`, "loop-volts", "start"), said(X - 60, 212, names.relay, "loop-word", "end")],
    open: () => (time = CYCLE.opens),
    update(_, { told }, passed) {
      time = CYCLE.opens + ((time - CYCLE.opens + passed) % 1.8);
      own.update({ ...moment(time, { battery: ASKED.battery, step: ASKED.step }), asks: !told }, passed);
    },
  };
}

/** The brain says on, the motor stands still, and the diode gets hot. After the right answer it is turned round. */
function still(names) {
  const own = new Circuit(names, { load: "motor" });
  return {
    node: [own.node],
    update(_, { told }, passed) {
      own.update(told ? { on: true, drain: 0, amps: TURNS.free * 2, way: "through" } : { on: true, drain: 0, amps: 3, way: null, turned: true, warm: 3 }, passed);
      own.diode.classList.toggle("hides", !told);
    },
  };
}

export const LOOPS = { "learn-0": first, "learn-1": round, "learn-2": high, "learn-3": stripe, "learn-8": far, "learn-9": alone, "learn-10": bridge, "practice-0": four, "practice-1": asked, "practice-3": still };
