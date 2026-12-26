// The circuit as a flat picture, with the robot that it drives below it. The colour of a wire is its voltage.

import { Finger, Flow, pace, pressable, put, say, short, svg, text } from "../drawing/draw.js";
import { ladder, tower } from "../drawing/ladder.js";
import { place } from "../drawing/parts.js";
import { ROBOT_WHEEL, SLOW, robot, shoe, wheel } from "../drawing/robot.js";
import { batterySign } from "../drawing/symbols.js";
import { BATTERY, PAIRS } from "./circuit.js";
import { MotorWindow } from "./window.js";

const [CELLS, LEFT, CENTRE, RIGHT] = [120, 320, 500, 680]; // x
const [TOP, MIDDLE, BOTTOM, FLOOR] = [80, 255, 430, 652]; // y
const LADDER = { x: CELLS, foot: MIDDLE + 144, step: 72, count: 4 }; // the battery, as in every lesson
const POLES = [MIDDLE - 144, MIDDLE + 144]; // where its two wires begin
const SIGN_POLES = [MIDDLE - 14, MIDDLE + 14]; // the same for its sign, in the small copy
const SWITCHES = [[LEFT, 118, 188, 32], [RIGHT, 118, 188, -32], [LEFT, 322, 392, -32], [RIGHT, 322, 392, 32]]; // x, from, to, angle when open
const TABLE = { start: 110, mark: 330, edge: 480 }; // of the question about the edge of the table
const SCENES = { // what the picture has on a screen, on top of battery, switches, motor and robot. A number stands there only where the text needs it
  "learn-3": { finger: true },
  "learn-5": { window: true },
  "learn-6": { window: true, ohms: true, amps: true },
  "learn-7": { window: true, ohms: true, amps: true },
  "learn-8": { amps: true },
  "learn-9": { driver: true },
  "learn-10": { other: true, locked: true, amps: true }, // any battery
  "practice-1": { amps: true },
  "practice-2": { table: true },
  "practice-3": { other: true, locked: true, amps: true },
};

/** The way of the current, or null when it has none. It begins `from` the lower pole of the battery and runs up through the cells, or from the upper one. */
function way({ state, on, bridge }, from = POLES[1]) {
  const [up, home] = [`M${CELLS} ${from}V${TOP}`, `V${BOTTOM}H${CELLS}V${POLES[1]}`];
  if (state === "forward" || !bridge) return `${up}H${LEFT}V${MIDDLE}H${RIGHT}${home}`;
  if (state === "back") return `${up}H${RIGHT}V${MIDDLE}H${LEFT}${home}`;
  if (state === "short") return `${up}H${on[0] && on[2] ? LEFT : RIGHT}${home}`;
  return state === "brake" ? `M${LEFT} ${MIDDLE}H${RIGHT}V${on[2] ? BOTTOM : TOP}H${LEFT}Z` : null;
}

export class Diagram {
  scene = {};
  place = 400; // of the robot
  camera = 0;

  /** `press(n)` hears a switch, `flip()` the battery. With `sign` the battery is the one of a circuit diagram. */
  constructor(words, { press, flip, sign = false }) {
    this.words = words;
    const poles = sign ? SIGN_POLES : POLES;
    const [up, down] = [`M${CELLS} ${poles[0]}V${TOP}`, `M${CELLS} ${poles[1]}V${BOTTOM}`];
    const wire = (name, d) => [svg("path", { class: "casing", d, pathLength: 1 }), svg("path", { class: "wire", "data-wire": name, d, pathLength: 1 })];
    const [leftEnd, rightEnd] = [`H${CENTRE - 34}`, `H${CENTRE + 34}`]; // under the motor's face
    const [[, , high], , [, low]] = SWITCHES;
    const loop = svg("g", { class: "loop" }, wire("top", `${up}H${LEFT}V${MIDDLE}${leftEnd}`), wire("bottom", `${down}H${RIGHT}V${MIDDLE}${rightEnd}`));
    const legs = svg("g", { class: "legs" },
      wire("top", `${up}H${RIGHT}V118M${LEFT} ${TOP}V118`), wire("bottom", `${down}H${RIGHT}V392M${LEFT} ${BOTTOM}V392`),
      wire("left", `M${LEFT} ${high}V${low}M${LEFT} ${MIDDLE}${leftEnd}`), wire("right", `M${RIGHT} ${high}V${low}M${RIGHT} ${MIDDLE}${rightEnd}`));
    this.short = svg("path", { class: "short" });
    this.flow = new Flow();
    this.finger = new Finger();
    this.wheel = wheel(94);
    this.battery = pressable(battery(sign), flip);
    this.switches = SWITCHES.map((_, n) => pressable(lever(n), () => press(n)));
    [this.high, this.low] = [POLES[0] + 14, POLES[1] + 4].map((y) => text(CELLS - 44, y, "", { "text-anchor": "end" }));
    [this.amps, this.idle] = [text(0, 0, "", { class: "amps" }), text(CENTRE, 404, "", { class: "amps idle" })];
    const middle = `translate(${CENTRE} ${MIDDLE})`;

    this.robot = robot();
    this.says = text(0, -140, "");
    this.rider = svg("g", {}, this.robot.node, this.says);
    this.marks = svg("path", { class: "marks", d: Array.from({ length: 56 }, (_, n) => `M${n * 40 - 700} ${FLOOR + 2}v11`).join("") });
    this.window = new MotorWindow(words.coil, MIDDLE);
    this.driver = driver(words.driver);
    this.flow.bend = (x, y) => (this.scene.window ? this.window.bend(x, y) : [x, y]);
    this.node = svg("svg", { class: "circuit", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "ground" }, svg("path", { class: "floor", d: `M-700 ${FLOOR}H1500` }), this.marks),
      svg("g", { class: "table" },
        svg("path", { class: "table-leg", d: `M60 ${FLOOR + 8}V720M${TABLE.edge - 60} ${FLOOR + 8}V720` }),
        svg("rect", { class: "table-top", x: -700, y: FLOOR, width: TABLE.edge + 700, height: 18, rx: 4 }),
        svg("path", { class: "table-mark", d: `M${TABLE.mark} ${FLOOR - 4}V${FLOOR - 74}` })),
      this.driver.node, this.rider, svg("g", { transform: middle }, this.wheel.node), loop, legs, this.short, this.battery,
      this.window.node, this.flow.node, svg("g", { class: "motor", transform: middle }, svg("circle", { r: 35 }), text(0, 12, "M")), svg("g", { transform: `${middle} rotate(45)` }, shoe(101)),
      this.switches, this.finger.node, this.high, this.low, this.amps, this.idle);
  }

  /** A small copy without the robot, in the signs of a circuit diagram, to stand beside the real parts. */
  static mini(words) {
    const one = new Diagram(words, { press() {}, flip() {}, sign: true });
    one.node.setAttribute("viewBox", "44 44 772 430");
    one.node.setAttribute("aria-hidden", "true");
    one.node.classList.add("mini");
    return one;
  }

  /** The robot drives over the table. At the mark the switches change to `on`. Resolves when it has stopped or falls. */
  race(circuit, on) {
    Object.assign(this, { place: TABLE.start, falling: null });
    circuit.set({ on: PAIRS.forward, speed: 0 });
    return new Promise((done) => (this.racing = { on, done }));
  }

  /** A screen opens: what it needs is there, and the robot is where it begins. */
  open(key) {
    this.scene = SCENES[key] ?? {};
    const { table = false, driver: led = false } = this.scene;
    Object.assign(this, { place: table ? TABLE.start : led ? 520 : 400, camera: 0, falling: null, racing: null, table });
    this.finger.along(null);
    for (const [name, on] of Object.entries({ "on-table": table, "has-window": this.scene.window, "has-ohms": this.scene.ohms, "has-driver": led, "has-other": this.scene.other, "has-amps": this.scene.amps })) this.node.classList.toggle(name, Boolean(on));
  }

  /** `secret` hides the current, `order` is what the driver was told last, and `waits` says that it is in its dead time. */
  update(circuit, seconds, { secret = false, order = null, waits = false } = {}) {
    const { state, held, wires, amps, live } = circuit;
    const volts = short(circuit.volts);
    this.node.dataset.state = state;
    for (const [name, on] of Object.entries({ bridge: circuit.bridge, held, flipped: circuit.flipped })) this.node.classList.toggle(name, on);
    for (const one of this.node.querySelectorAll("[data-wire]")) one.dataset.volts = live ? wires[one.dataset.wire] : "loose";
    this.switches.forEach((one, n) => one.setAttribute("aria-checked", Boolean(circuit.on[n])));

    if (this.scene.window) this.window.show(circuit, !this.scene.ohms);
    this.flow.along(amps > 0.01 ? way(circuit) : null);
    this.flow.hole = this.scene.window ? this.hidden(state) : null;
    this.flow.move((state === "brake" ? Math.sign(circuit.current) : circuit.flipped ? -1 : 1) * pace(amps) * seconds);
    if (this.scene.finger) {
      this.finger.along(["forward", "back"].includes(state) ? way(circuit, POLES[0]) : null);
      this.finger.move(210 * seconds);
    }
    this.short.setAttribute("d", state === "short" ? way(circuit, POLES[0]) : "");
    [this.high, this.low].forEach((one, n) => {
      const plus = Boolean(n) === circuit.flipped;
      say(one, plus ? `${volts} V` : "0 V");
      one.setAttribute("class", `rung ${plus ? "warm" : "cool"}`);
    });
    const shorted = state === "short"; // then the current stands at its own loop, and the motor has none
    put(this.amps, shorted ? 236 : CENTRE, shorted ? 268 : 404, secret ? "? A" : `${short(amps < 0.005 ? 0 : amps)} A`);
    say(this.idle, shorted ? "0 A" : "");
    this.driver.show(order, waits);
    this.drive(circuit, seconds);
  }

  /** From where to where on their way the beads are inside the motor's own cell, where they are not drawn. */
  hidden(state) {
    const [from, to] = this.window.hides;
    if (state === "brake") return [from - LEFT, to - LEFT]; // this way begins at the motor's left side
    const before = POLES[1] - TOP + MIDDLE - TOP - CELLS; // up through the battery and down to the motor. The rest of it is level
    return state === "back" ? [before + 2 * RIGHT - to, before + 2 * RIGHT - from] : [before + from, before + to];
  }

  drive(circuit, seconds) {
    const angle = circuit.angle * SLOW;
    const moved = (angle - (this.angle ?? angle)) * ROBOT_WHEEL;
    this.angle = angle;
    this.wheel.turn(angle);
    this.robot.turn(angle);
    if (this.table) this.cross(circuit, moved, seconds);
    else {
      const [near, far] = this.scene.driver ? [460, 640] : [330, 560]; // the robot stays clear of the "0 V", and of the computer
      this.place += moved;
      this.camera = Math.min(this.place - near, Math.max(this.place - far, this.camera));
      this.rider.setAttribute("transform", `translate(${this.place - this.camera} ${FLOOR})`);
      this.marks.setAttribute("transform", `translate(${-(this.camera % 40)} 0)`);
    }
    const { state, held, speed } = circuit;
    const still = state === "coast" && Math.abs(speed) < 1;
    say(this.says, this.falling ? "" : this.words.states[held ? "held" : still ? "still" : state]);
  }

  /** Over the table, past the mark, and perhaps over its edge. */
  cross(circuit, moved, seconds) {
    const { racing } = this;
    if (racing?.on && this.place + moved >= TABLE.mark) {
      circuit.set({ on: racing.on });
      racing.on = null;
    }
    if (!this.falling) {
      this.place += moved;
      if (this.place + 50 > TABLE.edge) this.falling = { down: 0, speed: 30, tilt: 0 }; // its front wheel has left the table
    } else {
      this.falling.speed += 900 * seconds;
      this.falling.down += this.falling.speed * seconds;
      this.falling.tilt = Math.min(100, this.falling.tilt + 170 * seconds);
      this.place += 60 * seconds;
    }
    const { down = 0, tilt = 0 } = this.falling ?? {};
    this.rider.setAttribute("transform", `translate(${this.place} ${FLOOR + down}) rotate(${tilt} 50 0)`);
    if (racing && !racing.on && (this.falling || !circuit.speed)) {
      this.racing = null;
      racing.done();
    }
  }
}

// ---- the driver, the battery and the switches ----

/** A motor driver: a chip with the four switches in it, as a frame round the motor. A computer tells it what to do. */
function driver(words) {
  const frame = "M228 10H770A22 22 0 0 1 792 32V440A22 22 0 0 1 770 462H228A22 22 0 0 1 206 440V32A22 22 0 0 1 228 10Z M380 112A18 18 0 0 0 362 130V400A18 18 0 0 0 380 418H620A18 18 0 0 0 638 400V130A18 18 0 0 0 620 112Z";
  const [order, waits] = [text(262, 540, "", { class: "order", "text-anchor": "start" }), text(724, 50, words.waits, { class: "waits", "text-anchor": "end" })];
  return {
    node: svg("g", { class: "driver" }, svg("path", { class: "driver-chip", d: frame, "fill-rule": "evenodd" }), text(226, 50, words.name, { "text-anchor": "start" }), waits,
      svg("path", { class: "order-line", d: "M212 584H238V484" }), svg("path", { class: "order-tip", d: "M238 466L226 488H250Z" }),
      svg("rect", { class: "computer", x: 36, y: 548, width: 176, height: 72, rx: 10 }), text(124, 593, words.computer, { class: "computer-name" }), order),
    show: (what, waiting) => {
      say(order, words.orders[what] ?? "");
      waits.classList.toggle("on", waiting);
    },
  };
}

function battery(sign) {
  const other = tower({ x: CELLS, foot: LADDER.foot, volt: (LADDER.step * LADDER.count) / BATTERY, full: BATTERY }); // one of any other voltage
  other.show(BATTERY);
  return svg("g", { class: "source", role: "button" }, sign ? place(batterySign({ many: false }), CELLS, MIDDLE) : [svg("g", { class: "the-cells" }, ladder(LADDER).node), svg("g", { class: "the-other" }, other.node)],
    svg("rect", { class: "hit", x: CELLS - 38, y: POLES[0] - 14, width: 76, height: POLES[1] - POLES[0] + 28, rx: 12 }));
}

function lever(n) {
  const [x, from, to, angle] = SWITCHES[n];
  const [hinge, tip] = n < 2 ? [to, from] : [from, to]; // it hangs on the motor's side
  const side = x === LEFT ? -1 : 1;
  return svg("g", { class: "switch", role: "switch", "aria-checked": "false", "aria-label": `S${n + 1}` },
    svg("rect", { class: "hit", x: side < 0 ? x - 100 : x - 56, y: from - 20, width: 156, height: to - from + 40, rx: 14 }),
    text(x + side * 62, (from + to) / 2 + 10, `S${n + 1}`),
    svg("path", { class: "lever", d: `M${x} ${hinge}V${tip}`, style: `transform-origin:${x}px ${hinge}px;--open:${angle}deg` }),
    svg("circle", { class: "contact", cx: x, cy: from, r: 9 }), svg("circle", { class: "contact", cx: x, cy: to, r: 9 }));
}
