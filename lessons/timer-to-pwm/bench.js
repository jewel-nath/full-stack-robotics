// The table of Build: the learner's own board beside a breadboard, and later a servo with a battery of its own. What is ticked off in the text is done in the picture too, and a yellow spot shows
// where the next thing goes. What lies where stands in table.js, and the programs in programs.js.

import { ceramic, electrolytic } from "../drawing/capacitor.js";
import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { servo } from "../drawing/motors.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { box, line, seen, word } from "./count.js";
import { BESIDE, BOARDS } from "./programs.js";
import { ANGLE, ARM, KIT, LIGHT, POWER, SHARED, STEPS, THINGS, VOLTS, WIRES, table } from "./table.js";
import { ANGLE as DEGREES, WANTED } from "./timer.js";

const [LEFT, TOP, SIZE] = [250, 34, 1.3]; // of the breadboard: its far end lies outside the picture
const PINS = { "pin lamp": 116, "pin servo": 160, "pin GND": 204 }; // y at the right edge of the learner's board
const EDGE = 214;
const PLACES = { meter: [28, 366, 1], holder: [24, 346, 1] };
const [SERVO_AT, MM] = [[590, 610], 5.2]; // where its arm turns, and units for one mm of it
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body
const BENDS = { // how each wire leaves its first end and comes to its second one
  signal: [36, 0, 0, 90], ground: [18, 90, -24, 22], down: [0, 40, 8, -30], order: [36, 0, 0, 90], plus: [44, 0, -30, 14], minus: [40, 0, -10, 40], servoPlus: [26, 90, 74, -40], servoMinus: [8, 80, 48, -46], told: [-14, 330, 90, 96],
};
const LEANS = { red: -40, black: -80 }; // how the probes are held, in degrees
const [ROUND, LOWEST] = [788, 690]; // their cables go round what stands below the board: so far to the right, and so far down

/** The learner's board from above, with the three pins that are used. `call(board, own)` writes its name and numbers on it, `plug(true)` puts the USB cable in. */
function ownBoard() {
  const at = (name, words = "", kind = "") => word(190, PINS[name] + 9, words, `on-dark ${kind}`, "end");
  const [name, lamp, order] = [word(114, 262, "", "strong on-dark"), at("pin lamp"), at("pin servo")];
  const plug = svg("g", { class: "usb" }, line("usb-cable", "M114 -60V8"), box("usb-plug", 96, 2, 36, 40, 5));
  return {
    node: svg("g", {}, box("own-board", 24, 44, EDGE - 32, 250), box("own-chip", 48, 96, 78, 96, 8), Object.values(PINS).map((y) => box("own-leg", EDGE - 20, y - 8, 20, 16, 3)), name, lamp, order, at("pin GND", "GND", "small"), plug),
    call(board, own = board.lamp) {
      say(name, board.name.replace("Arduino ", ""));
      say(lamp, String(own));
      say(order, String(board.servo));
    },
    plug: (on) => plug.setAttribute("transform", `translate(0 ${on ? 14 : -26})`),
  };
}

class Table {
  constructor(names) {
    this.names = names;
    Object.assign(this, { own: ownBoard(), board: breadboard({ named: true, press: () => {} }), meter: meter("VΩmA"), holder: cells(), flow: new Flow(), lamp: led(), servo: servo(MM) });
    this.large = Object.fromEntries(Object.entries(PLACES).map(([name, [x, y, size]]) => [name, svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, this[name].node)]));
    this.parts = { ohms: this.lay(THINGS.ohms), filter: this.lay(THINGS.filter), led: this.stand(THINGS.led.legs), tank: this.disc(THINGS.tank.legs), helper: this.can(THINGS.helper.legs) };
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 6 }, () => svg("circle", { class: "next-spot" }));
    this.notes = { [LIGHT]: signs(names), [VOLTS]: signs(names, true), [SHARED]: monitor(names), [ANGLE]: angles() };
    this.driven = place(this.servo.node, ...SERVO_AT);
    this.node = svg("g", {}, svg("g", { class: "thing-far", transform: `translate(${LEFT} ${TOP}) scale(${SIZE})` }, this.board.node), this.own.node, this.large.meter, this.large.holder, Object.values(this.notes).map((one) => one.node),
      Object.values(this.parts), this.driven, Object.values(this.wires).map((one) => one.node), this.flow.node, this.pens, this.spots);
  }

  at(name) {
    if (name in PINS) return [EDGE, PINS[name]];
    const on = ([x, y], [left, top, size]) => [left + size * x, top + size * y];
    if (name.startsWith("battery")) return on(this.holder[name.endsWith("+") ? "plus" : "minus"], PLACES.holder);
    if (name === "cell") return on(this.holder.middles[0], PLACES.holder);
    if (name.startsWith("servo")) return this.servo.ends[["servo −", "servo +", "servo signal"].indexOf(name)].map((one, n) => one + SERVO_AT[n]);
    return on(this.board.at(name), [LEFT, TOP, SIZE]);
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

  /** The large capacitor at the two rails. Its legs come from below, so that its body lies free of the board. */
  can(legs) {
    const [a, b] = legs.map((one) => this.at(one));
    return place(electrolytic({ wide: 58, high: 82, leg: 470 - a[1], apart: a[0] - b[0], shorter: b[1] - a[1] }).node, ...a, 180);
  }

  open(step) {
    Object.assign(this, { step, time: 0, shines: 0, angle: 0 });
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  update({ ticks, board, tried, told, picked, steady }, seconds) {
    this.time += seconds;
    const now = table(this.step, ticks);
    const { lies, runs, usb, cells: fed, full } = now;
    const known = BOARDS[board];
    const uno = board === "uno";
    const moved = this.step === SHARED && uno && ticks.has(0); // the wire at the Uno's pin that shares the timer
    this.own.call(known, moved ? BESIDE : known.lamp);
    this.own.plug(usb);
    const gone = this.step === SHARED && uno && tried && this.time % 7 > 4; // the Uno's library has taken the timer
    const share = gone ? 0 : this.step === LIGHT ? (full ? 1 : known.soft / known.full) : this.step === VOLTS ? (told ? WANTED / steady : 1) : 0.25;
    const lit = usb && runs && this.step <= VOLTS;
    this.colour(lies, { usb, runs, fed, share });
    for (const [name, one] of Object.entries(this.parts)) seen(one, lies.has(name));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.shines = follow(this.shines, lit && lies.has("led") ? share ** 0.45 : 0, seconds * 9);
    this.lamp.shine(this.shines);
    this.flow.along(lit && lies.has("led") ? this.way() : null);
    this.flow.move((full ? 70 : 26) * seconds);
    for (const [step, note] of Object.entries(this.notes)) {
      const is = Number(step) === this.step && !(this.step === SHARED && uno);
      seen(note.node, is);
      if (is) note.update({ now, told, tried, picked });
    }
    const reads = this.step === SHARED;
    seen(this.large.meter, this.step === VOLTS || (reads && uno));
    seen(this.large.holder, this.step >= ARM);
    this.holder.fill(lies.has("plus"));
    this.large.holder.classList.toggle("one-out", !fed);
    seen(this.driven, this.step >= ARM);
    this.angle = follow(this.angle, now.own && told ? DEGREES : 0, seconds * 5);
    this.servo.turn(fed && runs ? this.angle : -34); // anywhere, until its first pulse
    this.measure(now, { away: reads && !uno, reads: reads ? (tried ? share * steady : null) : told ? WANTED : null }, seconds);
    this.point(ticks);
  }

  /** What is there and what is not, and the colour of each wire: that of its volts, as far as one knows them. */
  colour(lies, { usb, runs, fed, share }) {
    const signal = usb && runs ? tint(share) : "var(--loose)";
    const own = { signal, order: this.step >= ARM && usb ? tint(0.05) : "var(--loose)", told: this.step >= ARM && usb ? tint(0.05) : "var(--loose)", plus: tint(1), servoPlus: fed ? tint(1) : "var(--loose)" };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", name === "plus" && !fed ? "var(--loose)" : own[name] ?? tint(0));
    }
  }

  way() {
    const { signal, down, ground } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    return `M${signal.start.join(" ")}${signal.forth}${to("B17", "B12", "D12")}${this.lampWay}${to("A7")}${down.forth}${to("N5")}${ground.back}`;
  }

  /** The meter and its probes. What it shows is for the learner to find: until then it is a ?. */
  measure({ dial, probes }, { away, reads }, seconds) {
    this.meter.dial(dial);
    this.meter.show(dial === "V" && probes ? (reads === null ? "?" : reads.toFixed(2)) : "", "V");
    seen(this.pens, Boolean(probes) && !away);
    if (!probes || away) return;
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const goal = this.at(probes[n]);
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [goal[0] + 40, goal[1] + 60]; // it comes from the side
      const [x, y] = hand.now;
      const lean = LEANS[colour];
      hand.pen.node.setAttribute("transform", `translate(${x} ${y}) rotate(${lean}) scale(0.8)`);
      const angle = (lean * Math.PI) / 180;
      const long = hand.pen.tail[1] * 0.8;
      const tail = [x - long * Math.sin(angle), y + long * Math.cos(angle)];
      const [left, top, size] = PLACES.meter;
      const [fromX, fromY] = this.meter.sockets[colour === "red" ? "VΩmA" : "COM"].map((one, i) => [left, top][i] + one * size);
      hand.lead.setAttribute("d", `M${tail.join(" ")}C${tail[0] - 40 * Math.sin(angle)} ${tail[1] + 44 * Math.cos(angle)} ${ROUND} ${tail[1] + 60} ${ROUND} ${Math.max(600, tail[1] + 20)}S${ROUND - 60} ${LOWEST} ${ROUND - 140} ${LOWEST}H${fromX + 60}Q${fromX} ${LOWEST} ${fromX} ${fromY}`);
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = STEPS[this.step].lines.find((_, n) => !ticks.has(n));
    const holes = next ? [...(next.add ?? next.take ?? []).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)), ...(this.step === VOLTS ? next.probes ?? [] : [])] : [];
    const spots = next?.cells ? [this.at("cell")] : holes.length ? holes.slice(0, this.spots.length).map((one) => this.at(one)) : next && "usb" in next ? [[114, 60]] : [];
    this.spots.forEach((spot, n) => {
      seen(spot, Boolean(spots[n]));
      if (!spots[n]) return;
      spot.setAttribute("cx", spots[n][0]);
      spot.setAttribute("cy", spots[n][1]);
    });
  }
}

/** The circuit in signs: the pin, a resistor, and then the LED, or the capacitor with the meter's place. */
function signs(names, filters = false) {
  const y = 566;
  const node = svg("g", { class: "signs" }, line("sign-wire", `M330 ${y}H372${zigzag(96, 13)}H${filters ? 600 : 552}${filters ? `V${y + 26}M600 ${y + 42}V${y + 70}M576 ${y + 26}H624M576 ${y + 42}H624M600 ${y}H680` : `M576 ${y}H640V${y + 70}`}`), word(318, y + 9, names.pinWord, "", "end"), word(420, y - 34, filters ? "10 kΩ" : "330 Ω"),
    filters ? [word(642, y + 62, "0.1 µF", "", "start"), svg("circle", { class: "sign-meter", cx: 706, cy: y, r: 27 }), word(706, y + 10, "V", "strong"), svg("g", { transform: `translate(600 ${y + 70})` }, groundSign())] : [svg("g", { transform: `translate(564 ${y})` }, diodeSign(12, { light: true })), svg("g", { transform: `translate(640 ${y + 70})` }, groundSign())]);
  return { node, update() {} };
}

/** What the Serial Monitor writes: the servo's Hz and the lamp's, in three lines. The last one is as the learner has found it. */
function monitor(names) {
  const [X, Y] = [150, 474];
  const head = names.monitorHead.map((words, n) => word(X + 210 + n * 200, Y + 72, words, "monitor-name", "end"));
  const rows = [0, 1, 2].map((n) => [0, 1, 2].map((k) => word(k ? X + 10 + k * 200 : X + 24, Y + 112 + n * 38, "", "monitor-line", k ? "end" : "start")));
  return {
    node: svg("g", {}, box("monitor-face", X, Y, 540, 214, 12), word(X + 22, Y + 34, "Serial Monitor", "monitor-name", "start"), head, rows),
    update({ tried, picked }) {
      const found = tried && picked < 2 ? [["50", "50"], ["20000", "20000"], [picked ? "20000" : "50", "20000"]] : [["50", "50"], ["?", "?"], ["?", "?"]];
      rows.forEach(([number, ...says], n) => [n + 1, ...found[n]].forEach((words, k) => say([number, ...says][k], String(words))));
    },
  };
}

/** Lines behind the servo's arm: its middle, and the place that the learner wants. */
function angles() {
  const [x, y] = SERVO_AT;
  const ray = (kind, degrees, from, to) => { const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)]; return line(kind, `M${x + from * sin} ${y - from * cos}L${x + to * sin} ${y - to * cos}`); };
  return { node: svg("g", {}, ray("wish-line", 0, 94, 140), ray("wish-line", DEGREES, 94, 140), word(x + 96, y - 134, `${DEGREES}°`, "strong", "end")), update() {} };
}

/** Everything that one needs, by name. */
function kit(words) {
  const own = ownBoard();
  const at = (n) => [112 + (n % 4) * 194, [206, 420, 640][Math.floor(n / 4)]];
  const small = (node, n, wide, high, size) => svg("g", { transform: `translate(${at(n)[0] - (wide * size) / 2} ${at(n)[1] - 100 - (high * size) / 2}) scale(${size})` }, node);
  const lying = (ohms, n) => place(resistor(ohms, 76, 20).node, at(n)[0] - 58, at(n)[1] - 78);
  const spare = [0, 1, 2].map((n) => line("kit-wire", `M${at(10)[0] - 52 + n * 9} ${at(10)[1] - 96 + n * 14}c40 -26 66 18 104 -8`));
  own.plug(true);
  const names = ["board", "bread", "meter", "servo", "led", "ohms", "filter", "tank", "battery", "can", "wires", "card"];
  const [cardX, cardY] = at(11);
  const node = svg("g", { class: "kit" }, small(own.node, 0, 228, 320, 0.48), small(breadboard().node, 1, 480, 318, 0.36), small(meter("VΩmA").node, 2, 188, 322, 0.46), place(servo(3.8).node, at(3)[0] - 20, at(3)[1] - 82),
    svg("g", { transform: `translate(${at(4)[0] - 10} ${at(4)[1] - 62}) scale(0.5)` }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node)), lying(330, 5), lying(10000, 6), svg("g", { transform: `translate(${at(7)[0]} ${at(7)[1] - 48}) scale(0.62)` }, ceramic("")),
    small(cells().node, 8, 190, 220, 0.6), place(electrolytic({ wide: 56, high: 84, leg: 24, apart: 24, shorter: 8 }).node, at(9)[0] - 12, at(9)[1] - 34), spare, box("kit-card", cardX - 46, cardY - 130, 92, 84, 4), line("wish-line", `M${cardX} ${cardY - 60}v-56M${cardX} ${cardY - 60}l28 -48`),
    names.map((name, n) => [text(at(n)[0], at(n)[1], words[name][0], { class: "kit-word" }), text(at(n)[0], at(n)[1] + 30, words[name][1], { class: "kit-for" })]));
  return { node, update: ({ board }) => own.call(BOARDS[board]) };
}

/** The pictures of Build, one for each of its steps. */
export class Bench {
  constructor({ names, kit: words }) {
    const stands = new Table(names);
    this.scenes = { [KIT]: kit(words), ...Object.fromEntries([LIGHT, VOLTS, SHARED, ARM, POWER, ANGLE].map((step) => [step, stands])) };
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
