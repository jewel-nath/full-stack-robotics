// The buck converter as a loop: battery, switch, coil and brain in a row, the diode and the capacitor down to 0 V. It is built up in three presses, and then slowed down
// so far that one sees which way the current takes in each half. White beads are the current, and the colour of a wire is its voltage.

import { diodeSign } from "../drawing/diode.js";
import { Fade, Flow, pace, say, svg, text, tint } from "../drawing/draw.js";
import { humps } from "../drawing/inductor.js";
import { tower } from "../drawing/ladder.js";
import { mosfet } from "../drawing/mosfet.js";
import { sheet } from "../drawing/sheet.js";
import { BATTERY, BRAIN, BUCK, bare, coil, duty, show } from "./regulator.js";

const [Y, FOOT] = [152, 372]; // the row, and the wire of 0 V below it
const [LEFT, PART, A, B, SIDE] = [62, 200, 322, 566, 652]; // x of the battery, of the MOSFET, of the two places between which the coil lies, and of the brain
const [COIL, LONG, HALF] = [366, 152, 90]; // where the humps begin and how long they are, and half of the MOSFET
const ROUND = 1e6 / BUCK.hertz; // µs
const ON = duty(BATTERY);
const TURN = 3.2; // s that one round takes in the picture
const RESTS = 0.7; // s at the end of a half that is shown alone
const said = (x, y, words = "", kind = "plain-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const wire = (d) => svg("path", { class: "wire", d });
const seen = (one, on) => (one.style.display = on ? "" : "none");

/** `parts` says how much is built: 0 the switch alone, 1 with coil and diode, 2 with the capacitor too. */
class Buck {
  constructor(names) {
    this.battery = tower({ x: LEFT, foot: FOOT, volt: (FOOT - Y) / BATTERY, full: BATTERY });
    this.battery.show(BATTERY);
    this.fet = mosfet({ lies: true });
    const [fade, tank] = [new Fade([COIL, 0], [COIL + LONG, 0]), svg("path", { class: "plate", d: `M${B - 32} 254H${B + 32}M${B - 32} 276H${B + 32}` })];
    this.fade = fade;
    this.wires = { high: wire(`M${LEFT} ${Y}H${PART - HALF}`), first: wire(`M${PART + HALF} ${Y}H${COIL}`), second: wire(`M${COIL + LONG} ${Y}H${SIDE}`), straight: wire(`M${PART + HALF} ${Y}H${SIDE}`), zero: wire(`M${LEFT} ${FOOT}H${SIDE}`), down: wire(`M${A} ${Y}V240`), up: wire(`M${A} 288V${FOOT}`), full: wire(`M${B} ${Y}V254`), foot: wire(`M${B} 276V${FOOT}`), gate: wire(`M${PART} ${Y + 96}V${Y + 128}H${PART - 56}`) };
    this.turns = svg("path", { class: "wire coil-turns", d: `M${COIL} ${Y}${humps(LONG, { count: 4 })}`, style: `stroke:${fade.paint}` });
    this.guard = svg("g", {}, svg("g", { transform: `translate(${A} 264) rotate(-90)` }, diodeSign(24)));
    this.tank = svg("g", {}, tank);
    this.words = { battery: said(LEFT - 36, Y - 34, "", "level-volts", "start"), coil: said(COIL + LONG / 2, Y - 62, "", "level-volts"), brain: said(SIDE + 56, 268, "", "brain-volts"), state: said(PART, Y + 166, "", "level-volts") };
    this.named = { coil: said(COIL + LONG / 2, Y + 42, names.coil), diode: said(A + 20, 334, names.diode, "plain-word", "start"), tank: said(B - 42, 272, names.tank, "plain-word", "end") };
    [this.through, this.round] = [new Flow(), new Flow()];
    const row = `H${COIL}${humps(LONG, { count: 4 })}H${SIDE + 56}V${FOOT}`;
    this.ways = { straight: `M${LEFT} ${FOOT}V${Y}H${SIDE + 56}V${FOOT}H${LEFT}`, coil: `M${LEFT} ${FOOT}V${Y}${row}H${LEFT}` };
    this.round.along(`M${A} ${FOOT}V${Y}${row}H${A}`);
    this.node = svg("g", { class: "buck" }, fade.node, Object.values(this.wires), this.guard, this.tank, this.turns, this.battery.node, this.through.node, this.round.node,
      svg("rect", { class: "chip-body", x: SIDE, y: Y - 44, width: 112, height: FOOT - Y + 88, rx: 14 }), said(SIDE + 56, FOOT + 26, names.brain, "amp-name"), svg("g", { transform: `translate(${PART} ${Y}) rotate(-90)` }, this.fet.node), Object.values(this.words), Object.values(this.named), said(PART, Y - 90, names.switch));
    this.names = names;
  }

  /** `now` is { parts, on, out, amps }: V on the brain, and A in the coil. */
  show({ parts, on, out, amps }, passed) {
    const { wires, fet, words, named, through, round, names } = this;
    const [part, first] = [out / BATTERY, on ? 1 : 0];
    fet.show({ drain: 1, source: first, gate: on ? 1 : 0, open: first }, passed);
    for (const [name, value] of Object.entries({ high: 1, first, second: part, straight: first, zero: 0, down: first, up: 0, full: part, foot: 0, gate: first })) wires[name].style.stroke = tint(value);
    this.fade.set(first, part);
    seen(wires.straight, !parts);
    for (const one of [wires.first, wires.second, this.turns, wires.down, wires.up, this.guard, named.coil, named.diode, words.coil]) seen(one, parts);
    for (const one of [wires.full, wires.foot, this.tank, named.tank]) seen(one, parts > 1);
    const flows = on ? amps : parts ? amps : 0;
    seen(through.node, on);
    seen(round.node, !on && parts > 0);
    through.along(parts ? this.ways.coil : this.ways.straight);
    for (const one of [through, round]) one.move(pace(flows) * passed);
    say(words.battery, `${show(on ? amps : 0, 1)} A`);
    say(words.coil, `${show(amps, 1)} A`);
    say(words.brain, `${show(out, 1)} V`);
    say(words.state, on ? names.on : names.off);
  }
}

const PAPER = { left: 130, right: 744, top: 482, foot: 600 };
const across = (names, rounds) => ({ name: names.micro, to: rounds * ROUND, marks: Array.from({ length: Math.floor((rounds * ROUND) / 2) + 1 }, (_, n) => 2 * n) });

/** Learn 5: a switch, then a coil with its diode, then a capacitor, and what each makes of the volts on the brain. */
function builds(names) {
  const own = new Buck(names);
  const paper = sheet({ ...PAPER, across: across(names, 2), up: { at: 40, name: names.onBrain, to: BATTERY, marks: [0, 5, 12] } });
  const trembling = bare();
  const once = [[[0, BATTERY], [ON, BATTERY], [ON, 0], [1, 0], [1, BATTERY]], trembling.map((one, n) => [n / (trembling.length - 1), one]), [[0, BRAIN.volts], [1, BRAIN.volts]]];
  const lines = once.map((points) => {
    const fade = new Fade([0, paper.y(0)], [0, paper.y(BATTERY)]);
    fade.set(0, 1);
    const all = [0, 1].flatMap((n) => points.map(([part, volts]) => [(n + part) * ROUND, volts + (points.length === 2 ? n * 0.001 : 0)])); // a line that is quite level has no height to colour
    return svg("g", {}, fade.node, svg("path", { class: "volts-line", d: paper.line(all), stroke: fade.paint }));
  });
  const dot = svg("circle", { class: "chart-dot", r: 11 });
  let time = 0;
  return {
    node: [own.node, paper.node, lines, dot],
    open: () => (time = 0),
    update(_, { parts }, passed) {
      time = (time + passed / TURN) % 2;
      const part = time % 1;
      const on = part < ON;
      const out = [on ? BATTERY : 0, trembling[Math.round(part * (trembling.length - 1))], BRAIN.volts][parts];
      const amps = parts === 2 ? coil(part) : out / (BRAIN.volts / BRAIN.works);
      own.show({ parts, on, out, amps }, passed);
      lines.forEach((one, n) => seen(one, n === parts));
      dot.setAttribute("transform", `translate(${paper.x(time * ROUND).toFixed(1)} ${paper.y(out).toFixed(1)})`);
    },
  };
}

/** Learn 6: one half at a time, or one after the other. The coil's current grows and falls beside it. */
function halves(names) {
  const own = new Buck(names);
  const paper = sheet({ ...PAPER, across: across(names, 1), up: { at: 40, name: names.inCoil, to: 1.5, marks: [0, 0.5, 1, 1.5] } });
  const band = (from, to, words, volts) => svg("g", {}, svg("rect", { x: paper.x(from * ROUND), y: PAPER.top, width: paper.x(to * ROUND) - paper.x(from * ROUND), height: PAPER.foot - PAPER.top, class: "half-band" }), svg("rect", { x: paper.x(from * ROUND), y: PAPER.foot - 12, width: paper.x(to * ROUND) - paper.x(from * ROUND), height: 12, style: `fill:${tint(volts)}` }), said(paper.x(((from + to) / 2) * ROUND), PAPER.foot - 26, words, "goal-word"));
  const bands = [band(0, ON, names.on, 1), band(ON, 1, names.off, 0)];
  const [line, dot] = [svg("path", { class: "drawn of-current" }), svg("circle", { class: "chart-dot", r: 11 })];
  let [time, last] = [0, ""];
  const points = [[0, coil(0)], [ON, coil(ON)], [1, coil(0)]];
  return {
    node: [own.node, paper.node, bands, line, dot],
    open: () => ([time, last] = [0, ""]),
    update(_, { half }, passed) {
      if (half !== last) [time, last] = [half === "off" ? ON : 0, half];
      time += passed / TURN;
      const [from, to] = { on: [0, ON], off: [ON, 1], both: [0, 1] }[half];
      if (time > to + (half === "both" ? 0 : RESTS / TURN)) time = from;
      const part = Math.min(time, to - 1e-6);
      const on = part < ON;
      own.show({ parts: 2, on, out: BRAIN.volts, amps: coil(part) }, time > to ? 0 : passed);
      bands.forEach((one, n) => one.classList.toggle("lit", half === "both" ? on === !n : (half === "off") === Boolean(n)));
      const drawn = [[from, coil(from)], ...points.filter(([at]) => at > from && at < part), [part, coil(part)]];
      line.setAttribute("d", paper.line(drawn.map(([at, amps]) => [at * ROUND, amps])));
      dot.setAttribute("transform", `translate(${paper.x(part * ROUND).toFixed(1)} ${paper.y(coil(part)).toFixed(1)})`);
    },
  };
}

/** Practice 2: the switch has just opened. Which way does the current take? */
function opened(names) {
  const own = new Buck(names);
  return {
    node: svg("g", { transform: "translate(0 90)" }, own.node),
    update(_, { told }, passed) {
      own.show({ parts: 2, on: false, out: BRAIN.volts, amps: BRAIN.works }, passed);
      seen(own.round.node, told);
      if (!told) for (const name of ["battery", "coil"]) say(own.words[name], "? A");
    },
  };
}

export const BUCKS = { "learn-4": builds, "learn-5": halves, "practice-1": opened };
