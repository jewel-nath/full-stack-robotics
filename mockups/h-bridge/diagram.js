// The circuit as a clean flat picture, with the robot that it drives below it.
//
// A design chooses how things look:
//   motor     "wheel" (M in the middle of a wheel), "symbol" (M in a circle) or "part" (the yellow gear motor)
//   battery   "symbol" or "part" (a holder with four cells)
//   switches  "lever" or "rocker"
//   flow      "bead", "arrow" or "dash"
//   tags      true writes the voltage at both ends of the motor, for a design whose wires have no colours

import { PAIRS, short } from "./circuit.js";
import { Flow, ROBOT_WHEEL, pace, pressable, robot, svg, text, wheel } from "./draw.js";

const [CELLS, LEFT, CENTRE, RIGHT] = [120, 320, 500, 680];
const [TOP, MIDDLE, BOTTOM, FLOOR] = [80, 255, 430, 652];
const SWITCHES = [[LEFT, 118, 188, 32], [RIGHT, 118, 188, -32], [LEFT, 322, 392, -32], [RIGHT, 322, 392, 32]]; // x, from, to, angle when open
const SLOW = 0.2; // the wheels turn at a fifth of their real speed, so that the eye can follow
const TABLE = { start: 110, mark: 330, edge: 480 };

// How the wires reach the motor: from the left leg, from the right leg, and all the way through in both directions.
const ENDS = {
  wheel: { left: "H466", right: "H534", forth: `H${RIGHT}`, back: `H${LEFT}` },
  symbol: { left: "H450", right: "H550", forth: `H${RIGHT}`, back: `H${LEFT}` },
  part: {
    left: "C390 255 400 384 474 384",
    right: "C610 255 600 384 526 384",
    forth: "C390 255 400 384 474 384H526C600 384 610 255 680 255",
    back: "C610 255 600 384 526 384H474C400 384 390 255 320 255",
  },
};
const POLES = { symbol: [198, 314], part: [146, 364] }; // where the battery's two wires begin

export class Diagram {
  place = 400; // of the robot
  camera = 0;

  /** `does` holds what a press may do: `press(n)` on a switch, `flip()` on the battery. */
  constructor(look, words, does) {
    this.look = look;
    this.words = words;
    this.ends = ENDS[look.motor];
    const [from, to] = POLES[look.battery];
    const up = `M${CELLS} ${from}V${TOP}`;
    const down = `M${CELLS} ${to}V${BOTTOM}`;
    this.start = up;
    this.finish = `V${BOTTOM}H${CELLS}V${to}`;

    const wire = (name, d) => [svg("path", { class: "casing", d, pathLength: 1 }), svg("path", { class: "wire", "data-wire": name, d, pathLength: 1 })];
    const [s1, , s3] = SWITCHES;
    this.loop = svg("g", { class: "loop" },
      wire("top", `${up}H${LEFT}V${MIDDLE}${this.ends.left}`),
      wire("bottom", `${down}H${RIGHT}V${MIDDLE}${this.ends.right}`));
    this.legs = svg("g", { class: "legs" },
      wire("top", `${up}H${RIGHT}V${s1[1]}M${LEFT} ${TOP}V${s1[1]}`),
      wire("bottom", `${down}H${RIGHT}V${s3[2]}M${LEFT} ${BOTTOM}V${s3[2]}`),
      wire("left", `M${LEFT} ${s1[2]}V${s3[1]}M${LEFT} ${MIDDLE}${this.ends.left}`),
      wire("right", `M${RIGHT} ${s1[2]}V${s3[1]}M${RIGHT} ${MIDDLE}${this.ends.right}`));

    this.route = svg("path", { class: "route" });
    this.hot = svg("path", { class: "hot" });
    this.flow = new Flow(look.flow);
    this.motor = motorDrawing(look.motor);
    this.block = svg("g", { class: "block", transform: `translate(${CENTRE} ${this.motor.y}) rotate(45)` }, brakeShoe(this.motor.reach + 3));
    this.battery = pressable(svg("g", { class: "battery", role: "button" }, batteryDrawing(look.battery)), does.flip);
    this.switches = SWITCHES.map((_, n) => pressable(switchDrawing(look.switches, n), () => does.press(n)));
    this.high = text(236, TOP - 22, "", { class: "volts" });
    this.low = text(236, BOTTOM + 42, "", { class: "volts" });
    this.amps = text(CENTRE, look.motor === "part" ? 124 : 404, "", { class: "amps" });

    this.tags = look.tags ? [text(LEFT + 62, MIDDLE - 16, "", { class: "tag" }), text(RIGHT - 62, MIDDLE - 16, "", { class: "tag" })] : [];
    this.robot = robot();
    this.says = text(0, -140, "", { class: "says" });
    this.rider = svg("g", {}, this.robot.node, this.says);
    this.ticks = svg("path", { class: "marks", d: Array.from({ length: 56 }, (_, n) => `M${n * 40 - 700} ${FLOOR + 2}v11`).join("") });
    this.node = svg("svg", { class: "circuit", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "ground" }, svg("path", { class: "floor", d: `M-700 ${FLOOR}H1500` }), this.ticks),
      svg("g", { class: "table" },
        svg("path", { class: "table-leg", d: `M60 ${FLOOR + 8}V720M${TABLE.edge - 60} ${FLOOR + 8}V720` }),
        svg("rect", { class: "table-top", x: -700, y: FLOOR, width: TABLE.edge + 700, height: 18, rx: 4 }),
        svg("path", { class: "table-mark", d: `M${TABLE.mark} ${FLOOR - 4}V${FLOOR - 74}` })),
      this.rider, this.motor.behind, this.route, this.loop, this.legs, this.hot, this.flow.node, this.motor.front, this.block, this.battery, ...this.switches, ...this.tags, this.high, this.low, this.amps);
  }

  /** The way of the current, or null when it has none. */
  way({ state, on, bridge }) {
    const { start, finish, ends } = this;
    const from = `M${LEFT} ${MIDDLE}${ends.forth}`;
    if (state === "forward" || !bridge) return `${start}H${LEFT}V${MIDDLE}${ends.forth}${finish}`;
    if (state === "back") return `${start}H${RIGHT}V${MIDDLE}${ends.back}${finish}`;
    if (state === "short") return `${start}H${on[0] && on[2] ? LEFT : RIGHT}${finish}`;
    return state === "brake" ? `${from}V${on[2] ? BOTTOM : TOP}H${LEFT}Z` : null;
  }

  /** The robot drives over the table. At the mark the switches change to `on`; `done` is called when it has stopped or falls. */
  race(circuit, on, done) {
    Object.assign(this, { place: TABLE.start, falling: null, told: null, racing: { on, done } });
    circuit.set({ on: PAIRS.forward, speed: 0 });
  }

  /** Puts the robot back where a new screen begins. */
  reset(table) {
    Object.assign(this, { place: table ? TABLE.start : 400, camera: 0, falling: null, racing: null, told: null });
    this.node.classList.toggle("on-table", table);
  }

  update(circuit, seconds, { hidden }) {
    const { state, held } = circuit;
    const wires = circuit.wires;
    const turned = circuit.angle * SLOW;
    this.node.dataset.state = state;
    this.node.classList.toggle("bridge", circuit.bridge);
    this.node.classList.toggle("held", held);
    this.node.classList.toggle("flipped", circuit.flipped);
    for (const one of this.node.querySelectorAll("[data-wire]")) one.dataset.volts = wires[one.dataset.wire];
    this.switches.forEach((one, n) => one.setAttribute("aria-checked", Boolean(circuit.on[n])));

    const way = this.way(circuit);
    const flows = circuit.amps > 0.01;
    this.flow.along(flows ? way : null);
    this.route.setAttribute("d", flows ? way : "");
    this.hot.setAttribute("d", state === "short" ? way : "");
    const facing = state === "brake" ? Math.sign(circuit.current) : circuit.flipped ? -1 : 1;
    this.flow.move(facing * pace(circuit.amps) * seconds);

    const [high, low] = circuit.flipped ? ["0", short(circuit.volts)] : [short(circuit.volts), "0"];
    say(this.high, `${high} V`);
    say(this.low, `${low} V`);
    [wires.left, wires.right].forEach((one, n) => this.tags[n] && say(this.tags[n], { plus: `${short(circuit.volts)} V`, minus: "0 V" }[one] ?? ""));
    say(this.amps, hidden ? "? A" : `${circuit.amps < 0.005 ? "0" : circuit.amps.toFixed(2)} A`);
    this.motor.turn(turned, circuit.speed);
    this.drive(circuit, seconds, turned);
  }

  drive(circuit, seconds, turned) {
    const moved = (turned - (this.turned ?? turned)) * ROBOT_WHEEL;
    this.turned = turned;
    if (this.racing && this.place + moved >= TABLE.mark) {
      const { on, done } = this.racing;
      this.racing = null;
      circuit.set({ on });
      this.told = done;
    }
    if (this.node.classList.contains("on-table")) this.fall(moved, seconds);
    else {
      this.place += moved;
      if (this.place - this.camera > 560) this.camera = this.place - 560;
      if (this.place - this.camera < 330) this.camera = this.place - 330; // its word stays clear of the "0 V"
      this.rider.setAttribute("transform", `translate(${this.place - this.camera} ${FLOOR})`);
      this.ticks.setAttribute("transform", `translate(${-(this.camera % 40)} 0)`);
    }
    this.robot.turn(turned);
    if (this.told && (!circuit.speed || this.falling)) {
      this.told();
      this.told = null;
    }
    const { state, held } = circuit;
    const still = state === "coast" && Math.abs(circuit.speed) < 1;
    say(this.says, this.falling ? "" : this.words.states[held ? "held" : still ? "still" : state]);
  }

  fall(moved, seconds) {
    if (!this.falling) {
      this.place += moved;
      if (this.place + 50 > TABLE.edge) this.falling = { down: 0, speed: 30, tilt: 0 };
    } else {
      this.falling.speed += 900 * seconds;
      this.falling.down += this.falling.speed * seconds;
      this.falling.tilt = Math.min(100, this.falling.tilt + 170 * seconds);
      this.place += 60 * seconds;
    }
    const { down = 0, tilt = 0 } = this.falling ?? {};
    this.rider.setAttribute("transform", `translate(${this.place} ${FLOOR + down}) rotate(${tilt} 50 0)`);
  }
}

function say(node, words) {
  if (node.textContent !== words) node.textContent = words;
}

// ---- the parts ----

function motorDrawing(kind) {
  if (kind === "symbol") {
    const arrow = svg("path", { class: "motor-arrow", d: "M-46 -54A71 71 0 0 1 46 -54M46 -54L41 -76M46 -54L24 -52" });
    const spin = svg("g", {}, arrow);
    return {
      y: MIDDLE,
      reach: 82,
      behind: svg("g"),
      front: svg("g", { class: "motor", transform: `translate(${CENTRE} ${MIDDLE})` }, spin, svg("circle", { class: "motor-face", r: 50 }), text(0, 14, "M", { class: "motor-name" })),
      turn(angle, speed) {
        spin.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})${speed < 0 ? " scale(-1 1)" : ""}`);
        spin.setAttribute("opacity", Math.min(1, Math.abs(speed) / 60));
      },
    };
  }
  if (kind === "part") {
    const one = wheel(84);
    one.node.setAttribute("transform", `translate(${CENTRE} 232)`);
    return {
      y: 232,
      reach: 88,
      behind: svg("g"),
      front: svg("g", { class: "gear-motor" },
        svg("rect", { class: "copper", x: 472, y: 370, width: 10, height: 20, rx: 2 }), svg("rect", { class: "copper", x: 518, y: 370, width: 10, height: 20, rx: 2 }),
        svg("rect", { class: "steel", x: 472, y: 296, width: 56, height: 78, rx: 7 }),
        svg("rect", { class: "gearbox", x: 464, y: 168, width: 72, height: 152, rx: 12 }),
        svg("rect", { class: "strap", x: 460, y: 338, width: 80, height: 14, rx: 4 }),
        one.node),
      turn: one.turn,
    };
  }
  const one = wheel(94);
  one.node.setAttribute("transform", `translate(${CENTRE} ${MIDDLE})`);
  return {
    y: MIDDLE,
    reach: 98,
    behind: one.node,
    front: svg("g", { class: "motor", transform: `translate(${CENTRE} ${MIDDLE})` }, svg("circle", { class: "motor-face", r: 35 }), text(0, 12, "M", { class: "motor-name" })),
    turn: one.turn,
  };
}

/** What holds the wheel: a curved shoe that lies on it. */
function brakeShoe(radius) {
  const at = (r, degrees) => `${r * Math.sin((degrees * Math.PI) / 180)} ${-r * Math.cos((degrees * Math.PI) / 180)}`;
  return svg("path", { d: `M${at(radius, -23)}A${radius} ${radius} 0 0 1 ${at(radius, 23)}L${at(radius + 20, 21)}L${at(radius + 28, 5)}V${-radius - 52}H${-(radius + 28) * Math.sin((5 * Math.PI) / 180)}L${at(radius + 28, -5)}L${at(radius + 20, -21)}Z` });
}

function batteryDrawing(kind) {
  const hit = svg("rect", { class: "hit", x: 44, y: 140, width: 152, height: 230, rx: 12 });
  if (kind === "symbol") {
    const plate = (y, half, name) => svg("path", { class: `plate ${name}`, d: `M${CELLS - half} ${y}H${CELLS + half}` });
    return [hit, plate(205, 44, "long"), plate(231, 22, "thick"), svg("path", { class: "between", d: `M${CELLS} 239V271` }), plate(279, 44, "long"), plate(305, 22, "thick"), text(180, 200, "+", { class: "pole" }), text(180, 328, "−", { class: "pole" })];
  }
  const cell = (n) => svg("g", { class: "cell", transform: `translate(120 ${183 + n * 48})${n % 2 ? " rotate(180)" : ""}` },
    svg("rect", { class: "cell-tip", x: 40, y: -8, width: 10, height: 16, rx: 3 }),
    svg("rect", { class: "cell-body", x: -44, y: -19, width: 86, height: 38, rx: 6 }),
    svg("path", { class: "cell-band", d: "M16 -19H36Q42 -19 42 -13V13Q42 19 36 19H16Z" }));
  return [hit, svg("rect", { class: "holder", x: 60, y: 150, width: 120, height: 210, rx: 12 }), ...[0, 1, 2, 3].map(cell), text(148, 140, "+", { class: "pole" }), text(148, 386, "−", { class: "pole" })];
}

function switchDrawing(kind, n) {
  const [x, from, to, angle] = SWITCHES[n];
  const middle = (from + to) / 2;
  const side = x === LEFT ? -1 : 1;
  const inside = [
    svg("rect", { class: "hit", x: side < 0 ? x - 100 : x - 56, y: from - 20, width: 156, height: to - from + 40, rx: 14 }),
    text(x + side * 62, middle + 10, `S${n + 1}`, { class: "switch-name" }),
  ];
  if (kind === "rocker") {
    inside.push(
      svg("rect", { class: "rocker", x: x - 26, y: from - 6, width: 52, height: to - from + 12, rx: 8 }),
      svg("rect", { class: "rocker-half on-half", x: x - 19, y: from + 1, width: 38, height: 33, rx: 4 }),
      svg("rect", { class: "rocker-half off-half", x: x - 19, y: middle + 1, width: 38, height: 33, rx: 4 }),
      svg("path", { class: "rocker-sign on-sign", d: `M${x} ${from + 10}V${from + 25}` }),
      svg("circle", { class: "rocker-sign off-sign", cx: x, cy: to - 17, r: 7 }));
  } else {
    const [hinge, tip] = n < 2 ? [to, from] : [from, to]; // the lever hangs on the motor's side
    inside.push(
      svg("path", { class: "lever", d: `M${x} ${hinge}V${tip}`, style: `transform-origin:${x}px ${hinge}px;--open:${angle}deg` }),
      svg("circle", { class: "contact", cx: x, cy: from, r: 9 }), svg("circle", { class: "contact", cx: x, cy: to, r: 9 }));
  }
  return svg("g", { class: "switch", role: "switch", "aria-checked": "false", "aria-label": `S${n + 1}` }, inside);
}
