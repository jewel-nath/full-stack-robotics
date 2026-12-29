// Build: an LED with a button, first on paper and then on the breadboard, and a meter that beeps along the net list. What is ticked off in the text is done in the picture too.
// What lies where stands in table.js.

import { button } from "../drawing/button.js";
import { Flow, say, svg, text, tint } from "../drawing/draw.js";
import { finger } from "../drawing/hand.js";
import { beepSign, multimeter } from "../drawing/multimeter.js";
import { HOLES, breadboard, cable, cells, held, led, place, resistor } from "../drawing/parts.js";
import { netsOf, schematic } from "../drawing/schematic.js";
import { line, rect, said, see } from "./signs.js";
import { BEEP, BUILD, LIGHT, OWN, PAIRS, PAPER, PARTS, PRINTS, STEPS, THINGS, WIRES, beeps, milli, pieces, table } from "./table.js";

const [BOARD, SIZE] = [[300, 30], 1.3]; // the breadboard's corner, and how large it is drawn
const HOLDER = [36, 60];
const METER = [40, 336];
const TOGETHER = [390, 540]; // where the two tips meet
const MM = 7.68; // units on the table for one millimetre
const BENDS = { plus: [30, 10, -20, -60], minus: [24, 30, -40, 30], feed: [10, -16, 10, 20], out: [-10, 20, 10, -20] };
const PACE = 5200; // units a second for 1 A

/** Squared paper of 5 mm, `mm` units for each. */
const squared = (x, y, wide, high, mm) => svg("g", {}, rect("paper-sheet", x, y, wide, high), line("paper-squares", [...Array.from({ length: Math.floor(wide / (5 * mm)) }, (_, n) => `M${x + (n + 1) * 5 * mm} ${y}v${high}`), ...Array.from({ length: Math.floor(high / (5 * mm)) }, (_, n) => `M${x} ${y + (n + 1) * 5 * mm}h${wide}`)].join("")));

// ---- the schematic on paper, and its net list ----

function drawing(names) {
  const [bare, wired, own] = [{ ...OWN, wires: [], labels: [] }, { ...OWN, labels: [] }, OWN].map((sheet) => schematic(sheet)); // its signs alone, with lines, and with the names of its nets
  const all = OWN.parts.map((one) => one.name);
  const rows = netsOf(OWN).map(({ name, pins }, n) => [said(name, 110, 526 + n * 42, "start", "panel-row"), said(pins.join("   "), 300, 526 + n * 42, "start", "panel-row")]);
  const list = svg("g", {}, line("legend-line", "M110 492H620"), said(names.netList, 110, 480, "start", "tile-head"), rows);
  return {
    node: [squared(40, 24, 720, 660, 7.2), bare.node, wired.node, own.node, list],
    update({ ticks, tried }) {
      const now = tried ? own : ticks > 1 ? wired : bare;
      for (const one of [bare, wired, own]) {
        see(one.node, one === now);
        one.show({ numbers: tried || ticks > 2 ? all : [] });
      }
      see(list, tried);
    },
  };
}

// ---- footprints 1:1 on squared paper ----

function printing(names) {
  const [LARGE, X, Y] = [19, 60, 40]; // units for a mm, and the paper's corner
  const pad = (x, y, n) => [svg("circle", { class: "copper-pad", cx: x * LARGE, cy: y * LARGE, r: 1 * LARGE }), svg("circle", { class: "leg-end", cx: x * LARGE, cy: y * LARGE, r: 0.4 * LARGE }), said(n, x * LARGE + 26, y * LARGE - 16, "start", "sign-word number")];
  const prints = [
    svg("g", { transform: "translate(95 95)" }, rect("print-body", 5, -14, 114, 114, 8), pad(0, 0, "1"), pad(6.5, 0, "1"), pad(0, 4.5, "2"), pad(6.5, 4.5, "2"), said(names.button, 190, 58, "start", "panel-row")),
    svg("g", { transform: "translate(95 285)" }, rect("print-body", 1.9 * LARGE, -24, 6.2 * LARGE, 48, 8), line("print-line", `M0 0H${1.9 * LARGE}M${8.1 * LARGE} 0H${10 * LARGE}`), pad(0, 0, "1"), pad(10, 0, "2"), said("330 Ω", 250, 10, "start", "panel-row")),
    svg("g", { transform: "translate(120 460)" }, line("print-body", `M-26 -36A${2.9 * LARGE} ${2.9 * LARGE} 0 1 1 -26 36Z`), pad(0, 0, ""), pad(2.5, 0, "2"), said("1", -34, 10, "end", "sign-word number"), said(names.lamp, 150, 10, "start", "panel-row")),
  ];
  const sheet = svg("g", {}, squared(0, 0, 665, 570, LARGE), prints);
  const side = said("", 400, 660, "middle", "panel-row");
  const behind = svg("g", {}, squared(0, 0, 665, 570, LARGE), [[570, 95], [570 - 6.5 * LARGE, 95], [570, 95 + 4.5 * LARGE], [570 - 6.5 * LARGE, 95 + 4.5 * LARGE], [570, 285], [570 - 10 * LARGE, 285], [545, 460], [545 - 2.5 * LARGE, 460]].map(([cx, cy]) => svg("circle", { class: "leg-end", cx, cy, r: 8 })), said("1", 566, 446, "start", "sign-word number"), said("2", 545 - 2.5 * LARGE - 24, 446, "end", "sign-word number"));
  return {
    node: [svg("g", { transform: `translate(${X} ${Y})` }, sheet, behind), side],
    update({ ticks, tried }) {
      const turned = tried;
      prints.forEach((one, n) => (one.style.opacity = tried || ticks > n ? 1 : 0));
      see(sheet, !turned);
      see(behind, turned);
      say(side, turned ? names.fromBehind : names.fromFront);
    },
  };
}

// ---- the table ----

class Table {
  constructor(names) {
    this.names = names;
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: multimeter(), lamp: led(), key: button(MM), flow: new Flow() });
    this.waves = svg("g", { class: "loud" }, beepSign(METER[0] + 100, METER[1] - 26, 1.8));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    const [[x1, y1], [x2]] = THINGS.saver.legs.map((one) => this.at(one));
    const middle = ["E2", "F4"].map((one) => this.at(one));
    this.parts = { saver: place(resistor(THINGS.saver.ohms, 62, (x2 - x1 - 62) / 2).node, x1, y1), key: place(this.key.node, (middle[0][0] + middle[1][0]) / 2, (middle[0][1] + middle[1][1]) / 2), led: this.stand() };
    this.probes = svg("g");
    this.tip = svg("g", {}, svg("g", { transform: `translate(${(middle[0][0] + middle[1][0]) / 2} ${(middle[0][1] + middle[1][1]) / 2}) rotate(180) scale(0.62)` }, finger()));
    this.rows = PAIRS.map((_, n) => [said(`${n + 1}. ${names.pairs[n]}`, 480, 484 + n * 40, "start", "panel-row"), said("", 730, 484 + n * 40, "end", "panel-row")]);
    this.list = svg("g", {}, this.rows);
    this.count = said("", 500, 560, "start", "panel-row");
    this.node = svg("g", {}, svg("g", { transform: `translate(${HOLDER.join(" ")})` }, this.holder.node), svg("g", { transform: `translate(${BOARD.join(" ")}) scale(${SIZE})` }, this.board.node), svg("g", { transform: `translate(${METER.join(" ")})` }, this.meter.node), this.parts.key, this.parts.saver, Object.values(this.wires).map((one) => one.node), this.parts.led, this.flow.node, this.waves, this.list, this.count, this.tip, this.probes);
  }

  at(name) {
    if (name.startsWith("battery")) return this.holder[name.endsWith("+") ? "plus" : "minus"].map((one, n) => one + HOLDER[n]);
    return this.board.at(name).map((one, n) => BOARD[n] + SIZE * one);
  }
  /** The LED lies on the board, its long leg at the left, its head towards the reader. */
  stand() {
    const [[x1, y], [x2]] = THINGS.led.legs.map((one) => this.at(one));
    const [a, b, top] = [(x1 + x2) / 2 - 18, (x1 + x2) / 2 + 18, y + 24];
    this.lampWay = `L${a} ${top}v44H${b}V${top}L${x2} ${y}`;
    return svg("g", {}, line("led-leg", `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}`), svg("g", { transform: `translate(${b} ${top}) rotate(90) scale(0.82)` }, this.lamp.node));
  }

  update({ step, ticked, tried }, seconds) {
    const now = table(step, ticked);
    const amps = milli(now) / 1000;
    this.holder.fill(now.cells > 0);
    this.key.press(now.pressed);
    see(this.tip, now.pressed);
    const joined = pieces(now);
    const high = (hole) => (now.cells < 4 ? null : joined.some((one) => one.has(hole) && one.has("P")) ? 1 : joined.some((one) => one.has(hole) && one.has("N")) ? 0 : null);
    for (const [name, one] of Object.entries(this.wires)) {
      const volts = high(name === "plus" || name === "feed" ? "P" : "N");
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", volts === null ? "var(--loose)" : tint(volts));
    }
    for (const [name, one] of Object.entries(this.parts)) see(one, now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.lamp.shine(amps ? 0.75 : 0);
    this.flow.along(amps ? this.way() : null);
    this.flow.move(amps * PACE * seconds);
    const beeping = now.probes && (now.probes === "together" || beeps(now, now.probes));
    this.touch(now.probes, beeping);
    see(this.list, step === BEEP);
    const at = PAIRS.indexOf(now.probes);
    const reached = Math.max(...[...ticked].map((n) => PAIRS.indexOf(STEPS[step].lines[n].probes)), -1);
    this.rows.forEach(([name, says], n) => {
      name.classList.toggle("now", n === at);
      say(says, n > reached ? "?" : this.names[beeps({ ...now, pressed: now.pressed && n === at }, PAIRS[n]) ? "beeps" : "silent"]);
    });
    say(this.count, step === LIGHT && tried ? this.names.fallen : "");
  }

  way() {
    const { plus, minus, feed, out } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    return `M${plus.start.join(" ")}${plus.forth}${to("P3")}${feed.forth}${to("E2", "E4", "B4", "B9", "D9")}${this.lampWay}${to("A14")}${out.forth}${to("N2")}${minus.back}`;
  }

  /** The two probes, and what the meter says. */
  touch(where, beeping) {
    this.meter.show({ dial: "beep", hole: "VΩmA", reading: beeping ? { text: "000" } : { text: "1", over: true } });
    see(this.waves, Boolean(beeping));
    const mark = String(where);
    if (this.where === mark) return;
    this.where = mark;
    const pens = !where ? [] : ["red", "black"].map((colour, n) => {
      const tip = where === "together" ? [TOGETHER[0] + n * 8, TOGETHER[1]] : this.at(where[n]);
      const pen = held(colour, tip, n ? 22 : 50, 0.8);
      const [x, y] = [METER[0] + this.meter.holes[n ? "COM" : "VΩmA"][0], METER[1] + 318];
      const way = cable(pen.tail, [pen.tail[0] - 20, pen.tail[1] + 70, x + 70, y + 80, x, y]);
      return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), pen.node];
    });
    this.probes.replaceChildren(...pens.flat());
  }
}

// ---- what one needs ----

function kit(words) {
  const small = multimeter();
  small.show({ dial: "OFF", hole: null, reading: { text: "" } });
  const lamp = led();
  const things = {
    paper: svg("g", { transform: "translate(-66 -70)" }, squared(0, 0, 132, 140, 4.4)),
    card: svg("g", {}, rect("card", -72, -58, 144, 116, 4)),
    led: svg("g", { transform: "translate(-22 40) rotate(-90) scale(0.9)" }, lamp.node),
    saver: place(resistor(330, 84, 30).node, -72, 0),
    key: button(17).node,
    board: svg("g", { transform: "translate(-94 -62) scale(0.39)", "aria-hidden": "true" }, breadboard().node),
    battery: svg("g", { transform: "translate(-62 -72) scale(0.65)", "aria-hidden": "true" }, cells().node),
    wires: [0, 1].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M-70 ${n * 26 - 10}C-30 ${n * 26 - 50} 20 ${n * 26 + 40} 70 ${n * 26 - 12}` }))),
    meter: svg("g", { transform: "translate(-44 -78) scale(0.44)", "aria-hidden": "true" }, small.node),
  };
  return { node: svg("g", { class: "kit" }, Object.entries(words).map(([name, [what, job]], n) => svg("g", { transform: `translate(${134 + (n % 3) * 266} ${88 + Math.floor(n / 3) * 232})` }, things[name], text(0, 104, what, { class: "kit-name" }), text(0, 137, job, { class: "kit-job" })))), update() {} };
}

export class Bench {
  constructor({ names, kit: words }, state) {
    this.state = state;
    const onTable = new Table(names);
    this.pictures = { [PARTS]: kit(words), [PAPER]: drawing(names), [PRINTS]: printing(names), [BUILD]: onTable, [BEEP]: onTable, [LIGHT]: onTable };
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" });
  }

  open(step) {
    this.picture = this.pictures[step];
    this.node.replaceChildren(...[this.picture.node].flat(Infinity));
  }

  update = (seconds) => this.picture.update(this.state, seconds);
}
