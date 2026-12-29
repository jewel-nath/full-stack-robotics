// The table of Build: the learner's own board beside a breadboard. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies
// where stands in table.js, and the programs in programs.js.

import { bitRow } from "../drawing/bits.js";
import { button } from "../drawing/button.js";
import { ceramic } from "../drawing/capacitor.js";
import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { lane } from "../drawing/lanes.js";
import { HOLES, breadboard, cable, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { program } from "../drawing/program.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { box, seen, word } from "./chip.js";
import { HOLD, STEP } from "./micro.js";
import { BOARDS, PROGRAMS } from "./programs.js";
import { BUTTON, KIT, LIGHT, RACE, SHARE, STEADY, STEPS, THINGS, WIRES, WRONG, table } from "./table.js";

const [LEFT, TOP, SIZE] = [250, 34, 1.3]; // of the breadboard: its far end lies outside the picture
const PINS = { "pin 4": 116, "pin key": 160, "pin GND": 204 }; // y at the right edge of the learner's board
const EDGE = 214;
const METER = [28, 366, 1];
const MM = 7.68; // units for one millimetre of the button
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body
const WAYS = { // how the wires bend: x1 y1 x2 y2 x y for each curve but the last, which ends in its hole
  signal: [[250, 116, 222, 470, 330, 472], [460, 474, 590, 480]], ground: [[232, 206, 226, 452, 290, 450], [340, 448, 357, 446]], key: [[240, 160, 240, 374, 284, 380], [324, 386, 337, 380]], keyDown: [[284, 372, 284, 392]], down: [[402, 372, 414, 392]],
};
const LEANS = { red: -40, black: -80 }; // how the probes are held, in degrees

const [ROUND, LOWEST] = [788, 690]; // their cables go round what stands below the board: so far to the right, and so far down
const BLINK = 1; // s for on and off together

/** The learner's board from above, with the three pins that are used. `call(board)` writes its name and numbers on it, `plug(true)` puts the USB cable in. */
function ownBoard() {
  const [name, key] = [word(114, 262, "", "strong on-dark"), word(190, PINS["pin key"] + 9, "", "on-dark", "end")];
  const plug = svg("g", { class: "usb" }, svg("path", { class: "usb-cable", d: "M114 -60V8" }), box("usb-plug", 96, 2, 36, 40, 5));
  const pins = Object.values(PINS).map((y) => svg("rect", { class: "leg", x: EDGE - 20, y: y - 8, width: 20, height: 16, rx: 3 }));
  return {
    node: svg("g", {}, box("own-board", 24, 44, EDGE - 32, 250, 10), box("own-chip", 48, 96, 78, 96, 8), pins, name, key, word(190, PINS["pin 4"] + 9, "4", "on-dark", "end"), word(190, PINS["pin GND"] + 9, "GND", "small on-dark", "end"), plug),
    call(board) {
      say(name, board.name.replace("Arduino ", ""));
      say(key, String(board.button));
    },
    plug: (on) => plug.setAttribute("transform", `translate(0 ${on ? 14 : -26})`),
  };
}

class Table {
  time = 0;
  shines = 0;

  constructor(names) {
    this.names = names;
    Object.assign(this, { own: ownBoard(), board: breadboard({ named: true, press: () => {} }), meter: meter("VΩmA"), flow: new Flow(), lamp: led(), key: button(MM) });
    this.parts = {
      ohms: this.lay(THINGS.ohms), filter: this.lay(THINGS.filter), led: this.stand(THINGS.led.legs), button: place(this.key.node, ...this.middle(THINGS.button.legs)), tank: this.disc(THINGS.tank.legs),
    };
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, [from, to]]) => {
      const curves = WAYS[name].map((one, n) => (n === WAYS[name].length - 1 ? [...one, ...this.at(to)] : one));
      const way = cable(this.at(from), ...curves);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.device = svg("g", { transform: `translate(${METER[0]} ${METER[1]}) scale(${METER[2]})` }, this.meter.node);
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.notes = { [LIGHT]: signs(), [STEADY]: signs(true), [BUTTON]: screen(names), [SHARE]: beats(names) };
    this.node = svg("g", {}, svg("g", { class: "thing-far", transform: `translate(${LEFT} ${TOP}) scale(${SIZE})` }, this.board.node), this.own.node, Object.values(this.wires).map((one) => one.node), Object.values(this.parts), this.flow.node, this.device, Object.values(this.notes).map((one) => one.node), this.pens, this.spots);
  }

  at(name) {
    if (name in PINS) return [EDGE, PINS[name]];
    return this.board.at(name).map((one, n) => [LEFT, TOP][n] + SIZE * one);
  }
  middle(holes) {
    const all = holes.map((one) => this.at(one));
    return [0, 1].map((n) => all.reduce((sum, one) => sum + one[n], 0) / all.length);
  }

  lay({ ohms, legs }) {
    const [x1, x2] = legs.map((one) => this.at(one)[0]).sort((a, b) => a - b);
    const long = 56;
    return place(resistor(ohms, long, (x2 - x1 - long) / 2).node, x1, this.at(legs[0])[1]);
  }

  /** An LED that lies on the board, its legs spread to their two holes and its head towards the reader. The current goes in at the right one. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [a, b] = [22, -22].map((aside) => (x1 + x2) / 2 + aside * LAMP.size);
    const top = y + LAMP.down;
    this.lampWay = `L${a} ${top}v${52 * LAMP.size}H${b}V${top}L${x2} ${y}`;
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` }), svg("g", { transform: `translate(${a} ${top}) rotate(90) scale(${LAMP.size})` }, this.lamp.node));
  }

  /** The small capacitor between two holes above each other. */
  disc(legs) {
    const [[x, y1], [, y2]] = legs.map((one) => this.at(one));
    const y = (y1 + y2) / 2;
    return svg("g", {}, svg("path", { class: "can-leg thin", d: `M${x} ${y1}L${x - 24} ${y - 8}M${x} ${y2}L${x - 24} ${y + 8}` }), svg("circle", { class: "ceramic-body", cx: x - 32, cy: y, r: 20 }));
  }

  open(step) {
    Object.assign(this, { step, time: 0, shines: 0 });
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  update({ ticks, board, told, steady, mean }, seconds) {
    this.time += seconds;
    const now = table(this.step, ticks);
    const { lies, runs } = now;
    const known = BOARDS[board];
    this.own.call(known);
    this.own.plug(now.usb);
    const turning = this.step === LIGHT && runs ? this.time % BLINK < BLINK / 2 : false;
    const volts = !runs ? 0 : this.step === STEADY ? steady : this.step === SHARE ? mean ?? 0 : turning ? known.volts : 0;
    const high = now.usb && runs && (told || this.step !== SHARE) ? volts / known.volts : null; // until the learner has foretold it, its colour says nothing
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", lies.has(name));
      const own = { signal: high, key: now.usb && runs ? Number(!now.pressed) : null }[name];
      one.node.style.setProperty("--own", own === undefined ? tint(0) : own === null ? "var(--loose)" : tint(own));
    }
    for (const [name, one] of Object.entries(this.parts)) seen(one, lies.has(name));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.key.press(now.pressed);
    this.shines = follow(this.shines, turning ? 0.8 : 0, seconds * 22);
    this.lamp.shine(this.shines);
    this.flow.along(turning ? this.way() : null);
    this.flow.move(70 * seconds);
    for (const [step, note] of Object.entries(this.notes)) {
      seen(note.node, Number(step) === this.step);
      if (Number(step) === this.step) note.update({ now, told, board, time: this.time });
    }
    seen(this.device, this.step >= STEADY);
    this.measure(now, told ? volts : null, seconds);
    this.point(ticks);
  }

  way() {
    const { signal, down, ground } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    return `M${signal.start.join(" ")}${signal.forth}${to("B17", "B12", "D12")}${this.lampWay}${to("A7")}${down.forth}${to("N5")}${ground.back}`;
  }

  /** The meter and its probes. What it shows is for the learner to find: until then it is a ?. */
  measure({ dial, probes }, volts, seconds) {
    this.meter.dial(dial);
    this.meter.show(dial === "V" && probes ? (volts === null ? "?" : volts.toFixed(2)) : "", "V");
    seen(this.pens, Boolean(probes));
    if (!probes) return;
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const goal = this.at(probes[n]);
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [goal[0] + 40, goal[1] + 60]; // it comes from the side
      const [x, y] = hand.now;
      const lean = LEANS[colour];
      hand.pen.node.setAttribute("transform", `translate(${x} ${y}) rotate(${lean}) scale(0.8)`);
      const angle = (lean * Math.PI) / 180;
      const long = hand.pen.tail[1] * 0.8;
      const tail = [x - long * Math.sin(angle), y + long * Math.cos(angle)];
      const [fromX, fromY] = this.meter.sockets[colour === "red" ? "VΩmA" : "COM"].map((one, i) => METER[i] + one * METER[2]);
      hand.lead.setAttribute("d", `M${tail.join(" ")}C${tail[0] - 40 * Math.sin(angle)} ${tail[1] + 44 * Math.cos(angle)} ${ROUND} ${tail[1] + 60} ${ROUND} ${Math.max(600, tail[1] + 20)}S${ROUND - 60} ${LOWEST} ${ROUND - 140} ${LOWEST}H${fromX + 60}Q${fromX} ${LOWEST} ${fromX} ${fromY}`);
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = STEPS[this.step].lines.find((_, n) => !ticks.has(n));
    const holes = next ? [...(next.add ?? []).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(next.probes ?? [])].slice(0, 4).map((one) => this.at(one)) : [];
    const spots = holes.length ? holes : next?.pressed ? [this.middle(THINGS.button.legs)] : next && "usb" in next ? [[114, 60]] : [];
    this.spots.forEach((spot, n) => {
      seen(spot, Boolean(spots[n]));
      if (!spots[n]) return;
      spot.setAttribute("cx", spots[n][0]);
      spot.setAttribute("cy", spots[n][1]);
    });
  }
}

/** The circuit in signs: pin 4, a resistor, and then the LED, or the capacitor with the meter's place. */
function signs(filters = false) {
  const y = 566;
  const node = svg("g", { class: "signs" }, svg("path", { class: "sign-wire", d: `M330 ${y}H372${zigzag(96, 13)}H${filters ? 600 : 552}${filters ? `V${y + 26}M600 ${y + 42}V${y + 70}M576 ${y + 26}H624M576 ${y + 42}H624M600 ${y}H680` : `M576 ${y}H640V${y + 70}`}` }), word(318, y + 9, "pin 4", "", "end"), word(420, y - 34, filters ? `${HOLD / 1000} kΩ` : "330 Ω", ""),
    filters ? [word(642, y + 62, "0.1 µF", "", "start"), svg("circle", { class: "sign-meter", cx: 706, cy: y, r: 27 }), word(706, y + 10, "V", "strong"), svg("g", { transform: `translate(600 ${y + 70})` }, groundSign())] : [svg("g", { transform: `translate(564 ${y})` }, diodeSign(12, { light: true })), svg("g", { transform: `translate(640 ${y + 70})` }, groundSign())]);
  return { node, update() {} };
}

/** What the Serial Monitor writes, with and without a finger on the button: a ? as long as the learner has not said it. */
function screen(names) {
  const [face, title, row] = [box("monitor-face", 330, 500, 400, 182, 12), text(352, 536, names.monitor, { class: "monitor-name", "text-anchor": "start" }), names.presses.map((words, n) => ({ bit: text(352, 588 + n * 50, "", { class: "monitor-line", "text-anchor": "start" }), says: text(396, 586 + n * 50, words, { class: "monitor-name", "text-anchor": "start" }) }))];
  return { node: svg("g", {}, face, title, row.map((one) => [one.bit, one.says])), update: ({ told }) => row.forEach(({ bit }, n) => say(bit, told ? ["1", "0"][n] : "?")) };
}

/** Six beats of the Uno, and below them the pin, as soon as it is known. */
function beats(names) {
  const [X, Y, EACH] = [276, 526, 82];
  const all = ["set", "clear", "jump"].flatMap((name, n) => Array.from({ length: STEP[name] }, () => n));
  const cells = all.map((n, k) => box(`beat-cell ${n % 2 ? "odd" : ""}`, X + k * EACH, Y, EACH, 48, 0));
  const pin = lane({ left: X, right: X + all.length * EACH, foot: Y + 146, high: 62 });
  const now = svg("path", { class: "beat-hand" });
  const node = svg("g", {}, cells, names.beats.map((words, n) => word(X + (2 * n + 1) * EACH, Y + 33, words, "strong")), word(X, Y - 18, `Uno, 16 MHz: ${names.oneBeat.replace("{ns}", "62.5")}`, "small", "start"), pin.node, now);
  pin.show((at) => at >= STEP.set && at < STEP.set + STEP.clear, 0, all.length);
  return {
    node,
    update({ told, board, time }) {
      seen(node, board === "uno");
      seen(pin.node, told);
      now.setAttribute("d", `M${X + ((time / 0.5) % all.length) * EACH} ${Y}V${Y + (told ? 158 : 48)}`);
    },
  };
}

/** Everything that one needs, by name. */
function kit(names, words) {
  const own = ownBoard();
  const at = { board: [118, 330], bread: [500, 312], meter: [680, 630], led: [66, 486], ohms: [206, 486], button: [352, 486], filter: [206, 630], tank: [66, 630], wires: [400, 630] };
  const spare = [0, 1, 2].map((n) => svg("path", { class: "kit-wire", d: `M${346 + n * 9} ${558 + n * 12}c40 -26 66 18 104 -8` }));
  own.plug(true);
  const node = svg("g", { class: "kit" }, own.node, svg("g", { transform: "translate(280 44) scale(0.75)" }, breadboard().node), svg("g", { transform: "translate(602 336) scale(0.82)" }, meter("VΩmA").node), spare,
    svg("g", { transform: "translate(56 440) scale(0.46)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node)), place(resistor(330, 76, 20).node, 148, 428), place(button(6).node, 352, 424), place(resistor(10000, 76, 20).node, 148, 576), svg("g", { transform: "translate(66 598) scale(0.5)" }, ceramic("")),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0], { class: "kit-word" }), text(x, y + 32, words[name][1], { class: "kit-for" })]));
  return { node, update: ({ board }) => own.call(BOARDS[board]) };
}

/** A program on a card, and below it what comes of it. */
function written({ make, from = 0, to, foot }) {
  const cut = (board) => make(BOARDS[board]).trimEnd().split("\n").slice(from, to).map((line) => (from ? line.slice(2) : line)).join("\n");
  const all = Object.keys(BOARDS).map(cut);
  const card = program({ x: 10, y: 24, wide: 780, source: all[0], first: from + 1, count: Math.max(...all.map((one) => one.split("\n").length)), longest: Math.max(...all.flatMap((one) => one.split("\n")).map((one) => one.length)) });
  let was = "";
  const below = foot(card.foot + 24);
  return {
    node: svg("g", {}, card.node, below.node),
    update(state, seconds) {
      if (state.board !== was) card.write(cut((was = state.board)));
      below.update(state, seconds);
    },
  };
}

/** Build 3: the bits that are written now, and an LED that stays dark. */
function wrong(names) {
  return written({
    make: PROGRAMS.wrong,
    foot(y) {
      const row = bitRow({ x: 40, y: y + 46, each: 44, high: 54, gap: 4, split: 12 });
      const lamp = led();
      const [says, own] = [word(600, y + 170, "", "large"), place(lamp.node, 560, y + 60)];
      return {
        node: svg("g", {}, row.node, own, word(540, y + 92, names.pin.replace("{n}", 4), "", "end"), says),
        update({ told }) {
          row.show(told ? [0, 0, 1, 0, 0, 0, 0, 0] : [], { above: [7, 6, 5, 4, 3, 2, 1, 0], lit: told ? [2] : [] });
          lamp.shine(0);
          say(says, told ? "" : "?");
        },
      };
    },
  });
}

/** Build 5: the two loops of the race, and the two numbers that they write. */
function race(names) {
  return written({
    make: PROGRAMS.race, from: 4, to: 15,
    foot(y) {
      const rows = [names.ticksOf, names.ticksIn].map((words, n) => [text(48, y + 80 + n * 44, "?", { class: "monitor-line", "text-anchor": "start" }), text(120, y + 80 + n * 44, words, { class: "monitor-name", "text-anchor": "start" })]);
      return { node: svg("g", {}, box("monitor-face", 10, y, 780, 140, 12), text(48, y + 34, names.monitor, { class: "monitor-name", "text-anchor": "start" }), rows), update() {} };
    },
  });
}

/** The pictures of Build, one for each of its steps. */
export class Bench {
  constructor(words) {
    const { names } = words;
    const stands = new Table(names);
    this.scenes = { [KIT]: kit(names, words.kit), [WRONG]: wrong(names), [RACE]: race(names), ...Object.fromEntries([LIGHT, BUTTON, STEADY, SHARE].map((step) => [step, stands])) };
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" });
  }
  open(step) {
    this.scene = this.scenes[step];
    this.scene.open?.(step);
    this.node.replaceChildren(this.scene.node);
  }
  update(state, seconds) {
    this.scene.update(state, seconds);
  }
}
