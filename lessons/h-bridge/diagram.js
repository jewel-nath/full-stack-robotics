// The circuit as a flat picture, with the robot that it drives below it. The colour of a wire is its voltage.

import { Flow, pace, pressable, say, short, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, SLOW, robot, wheel } from "../drawing/robot.js";
import { PAIRS } from "./circuit.js";

const [CELLS, LEFT, CENTRE, RIGHT] = [120, 320, 500, 680]; // x
const [TOP, MIDDLE, BOTTOM, FLOOR] = [80, 255, 430, 652]; // y
const POLES = [198, 314]; // where the battery's two wires begin
const SWITCHES = [[LEFT, 118, 188, 32], [RIGHT, 118, 188, -32], [LEFT, 322, 392, -32], [RIGHT, 322, 392, 32]]; // x, from, to, angle when open
const TABLE = { start: 110, mark: 330, edge: 480 }; // of the question about the edge of the table
const UP = `M${CELLS} ${POLES[0]}V${TOP}`;
const DOWN = `M${CELLS} ${POLES[1]}V${BOTTOM}`;
const HOME = `V${BOTTOM}H${CELLS}V${POLES[1]}`;

/** The way of the current, or null when it has none. */
function way({ state, on, bridge }) {
  if (state === "forward" || !bridge) return `${UP}H${LEFT}V${MIDDLE}H${RIGHT}${HOME}`;
  if (state === "back") return `${UP}H${RIGHT}V${MIDDLE}H${LEFT}${HOME}`;
  if (state === "short") return `${UP}H${on[0] && on[2] ? LEFT : RIGHT}${HOME}`;
  return state === "brake" ? `M${LEFT} ${MIDDLE}H${RIGHT}V${on[2] ? BOTTOM : TOP}H${LEFT}Z` : null;
}

export class Diagram {
  place = 400; // of the robot
  camera = 0;

  /** `press(n)` hears a switch, `flip()` the battery. */
  constructor(words, { press, flip }) {
    this.words = words;
    const wire = (name, d) => [svg("path", { class: "casing", d, pathLength: 1 }), svg("path", { class: "wire", "data-wire": name, d, pathLength: 1 })];
    const [leftEnd, rightEnd] = [`H${CENTRE - 34}`, `H${CENTRE + 34}`]; // under the motor's face
    const [[, , high], , [, low]] = SWITCHES;
    const loop = svg("g", { class: "loop" }, wire("top", `${UP}H${LEFT}V${MIDDLE}${leftEnd}`), wire("bottom", `${DOWN}H${RIGHT}V${MIDDLE}${rightEnd}`));
    const legs = svg("g", { class: "legs" },
      wire("top", `${UP}H${RIGHT}V118M${LEFT} ${TOP}V118`), wire("bottom", `${DOWN}H${RIGHT}V392M${LEFT} ${BOTTOM}V392`),
      wire("left", `M${LEFT} ${high}V${low}M${LEFT} ${MIDDLE}${leftEnd}`), wire("right", `M${RIGHT} ${high}V${low}M${RIGHT} ${MIDDLE}${rightEnd}`));
    this.short = svg("path", { class: "short" });
    this.flow = new Flow();
    this.wheel = wheel(94);
    this.battery = pressable(battery(), flip);
    this.switches = SWITCHES.map((_, n) => pressable(lever(n), () => press(n)));
    this.high = text(236, TOP - 22, "", { class: "volts" });
    this.low = text(236, BOTTOM + 42, "", { class: "volts" });
    this.amps = text(CENTRE, 404, "", { class: "amps" });
    const middle = `translate(${CENTRE} ${MIDDLE})`;

    this.robot = robot();
    this.says = text(0, -140, "");
    this.rider = svg("g", {}, this.robot.node, this.says);
    this.marks = svg("path", { class: "marks", d: Array.from({ length: 56 }, (_, n) => `M${n * 40 - 700} ${FLOOR + 2}v11`).join("") });
    this.node = svg("svg", { class: "circuit", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "ground" }, svg("path", { class: "floor", d: `M-700 ${FLOOR}H1500` }), this.marks),
      svg("g", { class: "table" },
        svg("path", { class: "table-leg", d: `M60 ${FLOOR + 8}V720M${TABLE.edge - 60} ${FLOOR + 8}V720` }),
        svg("rect", { class: "table-top", x: -700, y: FLOOR, width: TABLE.edge + 700, height: 18, rx: 4 }),
        svg("path", { class: "table-mark", d: `M${TABLE.mark} ${FLOOR - 4}V${FLOOR - 74}` })),
      this.rider, svg("g", { transform: middle }, this.wheel.node), loop, legs, this.short, this.flow.node,
      svg("g", { class: "motor", transform: middle }, svg("circle", { r: 35 }), text(0, 12, "M")), svg("g", { class: "shoe", transform: `${middle} rotate(45)` }, shoe(101)),
      this.battery, this.switches, this.high, this.low, this.amps);
  }

  /** A small copy without the robot, to stand beside the real parts. */
  static mini(words) {
    const one = new Diagram(words, { press() {}, flip() {} });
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

  /** Puts the robot back where a new screen begins. */
  reset(table) {
    Object.assign(this, { place: table ? TABLE.start : 400, camera: 0, falling: null, racing: null });
    this.table = table;
    this.node.classList.toggle("on-table", table);
  }

  update(circuit, seconds, secret = false) {
    const { state, held, wires, amps } = circuit;
    const volts = short(circuit.volts);
    this.node.dataset.state = state;
    for (const [name, on] of Object.entries({ bridge: circuit.bridge, held, flipped: circuit.flipped })) this.node.classList.toggle(name, on);
    for (const one of this.node.querySelectorAll("[data-wire]")) one.dataset.volts = wires[one.dataset.wire];
    this.switches.forEach((one, n) => one.setAttribute("aria-checked", Boolean(circuit.on[n])));

    const along = amps > 0.01 ? way(circuit) : null;
    this.flow.along(along);
    this.flow.move((state === "brake" ? Math.sign(circuit.current) : circuit.flipped ? -1 : 1) * pace(amps) * seconds);
    this.short.setAttribute("d", state === "short" ? along : "");
    [this.high, this.low].forEach((one, n) => {
      const plus = Boolean(n) === circuit.flipped;
      say(one, plus ? `${volts} V` : "0 V");
      one.setAttribute("class", `volts ${plus ? "warm" : "cool"}`);
    });
    say(this.amps, secret ? "? A" : `${amps < 0.005 ? "0" : amps.toFixed(2)} A`);
    this.drive(circuit, seconds);
  }

  drive(circuit, seconds) {
    const angle = circuit.angle * SLOW;
    const moved = (angle - (this.angle ?? angle)) * ROBOT_WHEEL;
    this.angle = angle;
    this.wheel.turn(angle);
    this.robot.turn(angle);
    if (this.table) this.cross(circuit, moved, seconds);
    else {
      this.place += moved;
      this.camera = Math.min(this.place - 330, Math.max(this.place - 560, this.camera)); // the robot stays clear of the "0 V"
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

// ---- the symbols ----

function battery() {
  const plate = (y, half, name) => svg("path", { class: `plate ${name}`, d: `M${CELLS - half} ${y}H${CELLS + half}` });
  return svg("g", { class: "battery", role: "button" }, svg("rect", { class: "hit", x: 44, y: 140, width: 152, height: 230, rx: 12 }),
    plate(205, 44, "long"), plate(231, 22, "thick"), svg("path", { class: "between", d: `M${CELLS} 239V271` }), plate(279, 44, "long"), plate(305, 22, "thick"),
    text(180, 200, "+"), text(180, 328, "−"));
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

/** What holds the wheel: a curved shoe that lies on it. */
function shoe(radius) {
  const at = (r, degrees) => `${r * Math.sin((degrees * Math.PI) / 180)} ${-r * Math.cos((degrees * Math.PI) / 180)}`;
  const neck = (radius + 28) * Math.sin((5 * Math.PI) / 180);
  return svg("path", { d: `M${at(radius, -23)}A${radius} ${radius} 0 0 1 ${at(radius, 23)}L${at(radius + 20, 21)}L${at(radius + 28, 5)}V${-radius - 52}H${-neck}L${at(radius + 28, -5)}L${at(radius + 20, -21)}Z` });
}
