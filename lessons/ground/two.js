// Two things that each have a battery of their own, drawn as heights: two batteries (Learn 5), a motor driver alone (Learn 6), and with the brain that sends it a signal (Learn 7 and 8). What no wire
// joins to the left side has no height of its own: it is grey and drifts up and down.

import { Fade, follow, put, svg, text, tint } from "../drawing/draw.js";
import { tower } from "../drawing/ladder.js";
import { Stream } from "../drawing/middle.js";
import { wheel } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { DRIVER, LEFT, RIGHT, SIGNAL, boards, plain } from "./ground.js";

const [FOOT, UNIT] = [604, 54]; // y of the left side's 0 V, and how high a volt is
const y = (volts) => FOOT - volts * UNIT;
const LONG = LEFT.cells * LEFT.each; // V of the left battery
const STACKED = LONG + RIGHT.cells * RIGHT.each; // V of both on each other
const PAIR = { left: 210, right: 590 }; // x of the two batteries
const BRAIN = { x: 134, out: 236 }; // of its source, and where its wires end
const PIN = 486; // x of the driver's resistor
const PLATE = [444, 776]; // x between which the driver stands
const [WHEEL, CELLS] = [606, 726]; // x
const SLAB = 15; // half of what is left of a resistor in which nothing falls
const PACE = 60; // units a second: so little flows that its true pace would not be seen

/** Cells on each other that can stand anywhere. `show(floor, full)`: how high their foot is, in V, and which voltage is orange. Without `full` they are grey. */
function stack(x, { cells, each }) {
  const step = each * UNIT;
  const all = Array.from({ length: cells }, (_, n) => {
    const fade = new Fade([0, -n * step], [0, -(n + 1) * step]);
    const nub = svg("rect", { x: -13, y: -(n + 1) * step, width: 26, height: 14, rx: 3 });
    return { fade, nub, node: svg("g", { class: "lift" }, fade.node, nub, svg("rect", { x: -30, y: 9 - (n + 1) * step, width: 60, height: step - 9, rx: 9, fill: fade.paint }), text(-16, 33 - (n + 1) * step, "+"), text(-16, -9 - n * step, "−")) };
  });
  const node = svg("g", {}, all.map((one) => one.node));
  return {
    node,
    show(floor, full = null) {
      node.setAttribute("transform", `translate(${x} ${y(floor)})`);
      all.forEach(({ fade, nub }, n) => {
        if (full) fade.set((floor + n * each) / full, (floor + (n + 1) * each) / full);
        else for (const one of fade.stops) one.style.stopColor = "var(--loose)";
        nub.style.fill = full ? tint((floor + (n + 1) * each) / full) : "var(--loose)";
      });
    },
  };
}

const span = () => ({ line: svg("path", { class: "height-span" }), words: text(0, 0, "", { class: "height-words" }) });

export class Two {
  join = null; // of the two batteries: "minus", "stack" or null
  says = 0; // the brain's signal
  ground = false; // whether the ground wire is in
  time = 0;
  floor = 0; // V: how high the right side stands
  signal = 0;

  constructor({ names }) {
    this.names = names;
    this.pair = this.batteries();
    this.boards = this.both(names);
    this.node = svg("svg", { class: "two", viewBox: "0 0 800 700", role: "group" }, this.pair, this.boards);
  }

  batteries() {
    this.left = stack(PAIR.left, LEFT);
    this.left.show(0, STACKED);
    this.right = stack(PAIR.right, RIGHT);
    this.link = svg("path", { class: "wire" });
    this.feet = [svg("path", { class: "floor", d: `M${PAIR.left - 74} ${FOOT + 7}H${PAIR.left + 74}` }), svg("path", { class: "floor" })];
    this.marks = [LONG, 0].map((volts) => text(PAIR.left - 48, y(volts) + (volts ? 20 : -4), `${volts} V`, { class: "height-rung", "text-anchor": "end", style: `fill:${tint(volts / STACKED, true)}` }));
    this.ends = [text(0, 0, "", { class: "height-rung" }), text(0, 0, "", { class: "height-rung" })];
    this.apart = span();
    this.levels = svg("path", { class: "plumb" });
    return svg("g", {}, this.levels, this.link, this.feet, this.left.node, this.right.node, this.marks, this.ends, this.apart.line, this.apart.words);
  }

  both(names) {
    const wire = () => svg("path", { class: "wire" });
    this.source = tower({ x: BRAIN.x, foot: FOOT, volt: UNIT, full: this.full });
    this.source.show(SIGNAL);
    this.cells = stack(CELLS, { cells: 4, each: DRIVER.volts / 4 });
    Object.assign(this, { signalWire: wire(), groundWire: wire(), part: stretched(0.86), wheel: wheel(46), beads: new Stream(), plate: svg("path", { class: "floor" }) });
    this.ohms = [text(0, 0, names.resistor, { class: "floor-name" }), text(0, 0, "150 kΩ", { class: "part-ohms" })];
    this.feels = [text(0, 0, names.feels, { class: "feels-word" }), text(0, 0, "", { class: "feels-volts" })];
    this.name = text(0, 0, names.driver, { class: "side-name" });
    this.own = text(0, 0, names.floor, { class: "floor-name" });
    this.pin = svg("g", {}, svg("circle", { class: "contact", r: 9 }), text(0, -24, "Pin", { class: "floor-name" }));
    this.lifted = span();
    this.turning = svg("g", {}, this.wheel.node);
    this.mark = text(0, 0, "", { class: "signal-says" });
    const top = y(SIGNAL);
    const rails = [svg("path", { class: "wire", d: `M${BRAIN.x} ${top}H${BRAIN.out}`, style: `stroke:${tint(SIGNAL / this.full)}` }), svg("path", { class: "wire", d: `M${BRAIN.x} ${FOOT}H${BRAIN.out}`, style: `stroke:${tint(0)}` })];
    this.brain = svg("g", {}, svg("path", { class: "plumb", d: `M${BRAIN.out} ${FOOT}H${PLATE[1]}` }), rails, this.groundWire, this.source.node, [top, FOOT].map((cy) => svg("circle", { class: "contact", cx: BRAIN.out, cy, r: 9 })),
      [SIGNAL, 0].map((volts) => text(BRAIN.x - 42, y(volts) + (volts ? 20 : 4), `${volts} V`, { class: "height-rung", "text-anchor": "end", style: `fill:${tint(volts / this.full, true)}` })), text(BRAIN.x + 24, FOOT + 48, names.brain, { class: "side-name" }), this.mark);
    return svg("g", {}, this.brain, this.signalWire, this.plate, this.lifted.line, this.lifted.words, this.part.node, this.cells.node, this.turning, this.ohms, this.feels, this.name, this.own, this.beads.node, this.pin);
  }

  /** The voltage that is orange beside the boards: the top of the driver's battery when it has risen. */
  get full() {
    return SIGNAL + DRIVER.volts;
  }

  open(key) {
    Object.assign(this, { key, join: null, says: 0, ground: key === "learn-5", signal: 0, floor: key === "learn-4" ? 3 : 0, time: 0 });
    if (key === "learn-7") Object.assign(this, { says: 1, signal: SIGNAL, floor: SIGNAL }); // as the screen before has left it: the ground wire will pull it down
  }

  update(seconds) {
    this.time += seconds;
    const pair = this.key === "learn-4";
    this.pair.classList.toggle("away", !pair);
    this.boards.classList.toggle("away", pair);
    if (pair) this.showPair(seconds);
    else this.showBoards(seconds);
  }

  showPair(seconds) {
    const { join } = this;
    const goal = join === "minus" ? 0 : join === "stack" ? LONG : 2.6 + 1.7 * Math.sin(this.time * 0.8);
    this.floor = follow(this.floor, goal, seconds * (join ? 5 : 2));
    const there = join && Math.abs(this.floor - goal) < 0.05;
    if (there) this.floor = goal;
    const { floor } = this;
    const [foot, top] = [y(floor), y(floor + RIGHT.cells * RIGHT.each)];
    this.right.show(floor, there ? STACKED : null);
    this.feet[1].setAttribute("d", `M${PAIR.right - 74} ${foot + 7}H${PAIR.right + 74}`);
    this.link.classList.toggle("away", !join);
    this.link.setAttribute("d", `M${PAIR.left} ${y(join === "stack" ? LONG : 0)}L${PAIR.right} ${foot}`);
    this.link.style.stroke = tint(join === "stack" ? LONG / STACKED : 0);
    this.ends.forEach((one, n) => {
      const volts = floor + (n ? 0 : RIGHT.cells * RIGHT.each);
      put(one, PAIR.right + 48, n ? foot - 4 : top + 20, there ? `${plain(volts)} V` : "? V", "start");
      one.style.fill = there ? tint(volts / STACKED, true) : "";
    });
    const [middle, high] = [(PAIR.left + PAIR.right) / 2, y(LONG)]; // how much higher the left + is than the right −
    const gap = foot - high;
    this.levels.setAttribute("d", gap > 30 ? `M${PAIR.left + 40} ${high}H${middle + 12}M${middle - 12} ${foot}H${PAIR.right - 82}` : "");
    this.apart.line.setAttribute("d", gap > 30 ? `M${middle - 10} ${high}h20M${middle - 10} ${foot}h20M${middle} ${high}V${foot}` : "");
    put(this.apart.words, gap > 30 ? middle + 16 : middle, gap > 30 ? (high + foot) / 2 + 12 : high - 26, gap > 30 ? (there ? `${plain(LONG - floor)} V` : "? V") : this.names.same, gap > 30 ? "start" : "middle");
  }

  showBoards(seconds) {
    const { ground } = this;
    const goal = boards(this.says, ground);
    this.signal = follow(this.signal, goal.signal, seconds * 5);
    this.floor = follow(this.floor, ground ? 0 : this.signal, ground ? seconds * 5 : 1);
    const { signal, floor, full } = this;
    const [pin, foot] = [y(signal), y(floor)];
    const flat = foot - pin < 2 * SLAB;
    const colour = (volts) => tint(volts / full);
    const alone = this.key === "learn-5"; // the driver without the brain
    for (const one of [this.brain, this.beads.node]) one.classList.toggle("away", alone);
    this.signalWire.setAttribute("d", `M${alone ? PIN - 110 : BRAIN.out} ${pin}H${PIN}`);
    this.signalWire.style.stroke = colour(signal);
    this.groundWire.classList.toggle("away", !ground);
    this.groundWire.setAttribute("d", `M${BRAIN.out} ${FOOT}L${PIN} ${foot}`);
    this.groundWire.style.stroke = colour(0);
    this.plate.setAttribute("d", `M${PLATE[0]} ${foot + 7}H${PLATE[1]}`);
    const inside = this.part.lay([PIN, flat ? foot - SLAB : pin], [PIN, flat ? foot + SLAB : foot], 800);
    this.part.shade(signal / full, floor / full);
    this.cells.show(floor, full);
    this.ohms.forEach((one, n) => put(one, PIN - 50, (flat ? foot + 44 : (pin + foot) / 2 - 8) + n * 40, one.textContent, "end"));
    put(this.name, 556, foot + 46, this.name.textContent);
    put(this.own, 556, foot + 80, this.own.textContent);
    this.pin.setAttribute("transform", `translate(${PIN - 56} ${pin})`);
    put(this.feels[0], WHEEL, foot - 162, this.feels[0].textContent);
    const settled = Math.abs(signal - goal.signal) < 0.03 && Math.abs(floor - goal.floor) < 0.03;
    put(this.feels[1], WHEEL, foot - 118, `${plain(settled ? goal.feels : signal - floor)} V`);
    this.turning.setAttribute("transform", `translate(${WHEEL} ${foot - 52})`);
    if (signal - floor >= DRIVER.sure) this.turned = (this.turned ?? 0) + seconds * 3;
    this.wheel.turn(this.turned ?? 0);
    const [from, to, x] = alone ? [pin, foot, PIN - 218] : [foot + 18, FOOT, CELLS]; // how high the pin is above its ground, or how far the driver has risen
    const seen = to - from > 40;
    this.lifted.line.setAttribute("d", seen ? `M${x - 10} ${from}h20M${x - 10} ${to}h20M${x} ${from}V${to}` : "");
    put(this.lifted.words, x - 16, (from + to) / 2 + (alone ? 12 : 45), seen ? `${plain(alone ? signal : floor)} V` : "", "end");
    put(this.mark, (BRAIN.out + PIN - 56) / 2, pin - 20, this.says ? "1" : "0");
    const flows = ground && signal > 0.4;
    this.beads.run(flows ? [[BRAIN.x, FOOT], [BRAIN.x, pin], ...inside, [PIN, FOOT], [BRAIN.x, FOOT]] : [[BRAIN.out + 18, pin], [PIN - 64, pin]], flows ? PACE * seconds : 0);
  }
}
