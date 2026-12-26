// A battery on the left, something that takes its current on the right, and between them the power as an area: as high as the voltage, as
// wide as the current. With these scales the heat in the motor's 4 Ω is always a square, and its side is the current: I² in the picture.

import { Fade, Flow, follow, plain, put, say, svg, text, tint } from "../drawing/draw.js";
import { powerArea, waves } from "../drawing/heat.js";
import { glass, ladder, tower } from "../drawing/ladder.js";
import { gearMotor, place } from "../drawing/parts.js";
import { SLOW, shoe } from "../drawing/robot.js";
import { zigzag } from "../drawing/symbols.js";
import { BATTERY, Circuit, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { LAMP, heat, power } from "./heat.js";

const [LEFT, TOP, BOTTOM, FOOT] = [96, 92, 654, 612]; // the loop, and where 0 V is
export const [VOLT, AMP] = [60, 240]; // units for 1 V and for 1 A
const SIDE = 172; // x where the area begins
const CELL = { count: 4, each: BATTERY / 4 };
const TILE = { volts: 2, amps: 0.5 }; // 1 W
const PACE = 480; // units a second that the beads run at 1 A
const NEARLY = 0.012; // A: so close to its full speed the motor counts as there
const MOTOR = { x: 773.5, y: 236, size: 0.75, wheel: [298, 106] }; // it hangs with its two ends on top
const COIL = 664; // x of a resistor
const BODY = [COIL - 50, 300, 100, 262]; // its x, y, width and height
const INNER = [336, 526]; // y where its zigzag begins and ends
const THINGS = { // where the wire goes in and comes out, how it runs home, and the way of the beads between
  lamp: { into: [612, 330], out: `M612 374`, inside: "h84v44h-84" },
  motor: { into: [708, 240], out: "M680 240V208H590", inside: "h-28", home: "V208H590", hidden: true },
  coil: { into: [COIL, INNER[0]], out: `M${COIL} ${INNER[1]}`, inside: zigzag(INNER[1] - INNER[0], 27, { down: true, teeth: 7 }) },
};
const SCENES = {
  "learn-3": {}, // a lamp or a heater
  "learn-5": { thing: "motor", split: true }, // how much of the power is heat
  "learn-6": { thing: "motor", split: true },
  "learn-7": { thing: "coil", tiles: true }, // the motor's bare wire, and squares of 1 W to count
  "learn-8": { thing: "coil", tiles: true, letters: true }, // and what V, I and R are
  "practice-0": { thing: "coil", tiles: true },
};

export class Power {
  now = { volts: BATTERY, amps: 0 };
  motor = Object.assign(new Circuit(), { bridge: false });

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.battery = ladder({ x: LEFT, foot: FOOT, step: (BATTERY * VOLT) / CELL.count, ...CELL });
    this.tower = source();
    this.wires = [0, 1].map(() => svg("path", { class: "wire" }));
    this.area = powerArea({ x: SIDE, foot: FOOT, volt: VOLT, amp: AMP });
    this.tiles = tiles();
    this.labels = { amps: text(0, 0, "", { class: "side" }), watts: text(0, 0, "", { class: "watts" }), heat: text(0, 0, "", { class: "watts" }), volts: text(0, 0, "", { class: "side letter" }) };
    this.names = [0, 1].map(() => text(0, 0, "", { class: "thing-name" }));
    this.fade = new Fade([0, INNER[0]], [0, INNER[1]]);
    this.inner = svg("path", { class: "inner", stroke: this.fade.paint, d: `M${COIL} ${INNER[0]}${THINGS.coil.inside}` });
    this.bulb = bulb();
    this.gears = hangingMotor();
    this.warm = waves({ count: 9, gap: 27 });
    this.flow = new Flow();
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "power-picture", viewBox: "0 0 800 700", role: "group" }, this.fade.node,
      only("tiles", this.tiles.ghost), this.area.node, only("tiles", this.tiles.node), this.wires,
      only("cells", this.battery.node), only("tiles", this.tower.node),
      only("coil", glass(...BODY), this.inner), only("lamp", place(this.bulb.node, 612, 330)), only("motor", this.gears.node), this.flow.node,
      (this.steam = svg("g", {}, this.warm.node)), this.names, Object.values(this.labels));
    this.battery.show(CELL.count, false);
  }

  open(key) {
    this.scene = SCENES[key];
    const held = Boolean(this.scene.split && this.state.blocked);
    this.motor.set(held ? { held, speed: 0, current: BATTERY / MOTOR_OHMS } : { held, speed: FREE_SPEED, current: FREE_CURRENT });
    this.laid = null; // the names differ from screen to screen
    Object.assign(this.now, this.goal);
  }

  get thing() {
    return this.scene.thing ?? this.state.thing;
  }

  /** The volts and amps that the picture has to show. */
  get goal() {
    if (this.scene.tiles) return { volts: this.state.amps * MOTOR_OHMS, amps: this.state.amps };
    const amps = Math.abs(this.motor.amps - FREE_CURRENT) < NEARLY ? FREE_CURRENT : this.motor.amps; // the text counts with the end of it
    return { volts: BATTERY, amps: { lamp: LAMP, motor: amps, coil: BATTERY / MOTOR_OHMS }[this.thing] };
  }

  /** The watts that become heat. */
  get heat() {
    return this.thing === "lamp" ? 0 : heat(this.goal.amps, MOTOR_OHMS);
  }

  lay() {
    this.laid = this.thing;
    const { into: [x, y], out, inside, home = "", hidden } = THINGS[this.laid];
    const rest = `V${BOTTOM}H${LEFT}V${FOOT}`;
    this.way = `V${TOP}H${x}V${y}`;
    this.wires[1].setAttribute("d", out + rest);
    this.flow.along(`M${LEFT} ${FOOT}${this.way}${inside}${home}${rest}`);
    const gone = FOOT - TOP + (x - LEFT) + (y - TOP);
    this.flow.hole = hidden ? [gone - 4, gone + 34] : null; // no bead is seen in the motor
    for (const one of ["lamp", "motor", "coil"]) this.node.classList.toggle(`has-${one}`, one === this.laid);
    this.call();
    const [waveX, waveY] = { lamp: [0, 0], motor: [724, 308], coil: [COIL + 60, 431] }[this.laid];
    this.steam.setAttribute("transform", `translate(${waveX} ${waveY}) rotate(90) scale(0.85)`);
  }

  /** The name of what takes the current, with its ohms. */
  call() {
    const { names, words, laid, scene } = this;
    const ohms = `${scene.letters ? "R = " : ""}${laid === "lamp" ? BATTERY / LAMP : MOTOR_OHMS} Ω`;
    const name = scene.tiles || laid === "motor" ? words.names.wire : words.names[laid];
    if (laid === "motor") { // there is room for it only under the wheel
      put(names[0], 690, 616, name);
      put(names[1], 690, 648, ohms);
    } else {
      put(names[0], ...(laid === "lamp" ? [704, 450] : [646, 641]), `${name}, ${ohms}`, laid === "lamp" ? "middle" : "end");
      say(names[1], "");
    }
  }

  update(seconds) {
    const { scene, now, motor, goal } = this;
    if (this.laid !== this.thing) this.lay();
    this.node.classList.toggle("has-tiles", Boolean(scene.tiles));
    motor.held = Boolean(scene.split && this.state.blocked);
    motor.step(seconds);
    now.volts = follow(now.volts, goal.volts, seconds * 9);
    now.amps = follow(now.amps, goal.amps, seconds * 9);

    const top = FOOT - now.volts * VOLT;
    this.wires[0].setAttribute("d", `M${LEFT} ${top}${this.way}`);
    this.wires[0].style.stroke = tint(now.volts / BATTERY);
    this.wires[1].style.stroke = tint(0);
    this.fade.set(now.volts / BATTERY, 0);
    this.flow.move(now.amps * PACE * seconds);
    this.tower.show(now.volts);

    const [watts, warm] = [power(now.volts, now.amps), heat(now.amps, MOTOR_OHMS)];
    const hot = scene.split || scene.tiles ? Math.min(1, warm / watts) : 0;
    this.area.set(now.volts, now.amps, hot, seconds);
    this.tiles.show(now.volts, now.amps);
    this.write(top, hot);

    const burning = Boolean(scene.split) && this.heat > 2;
    this.warm.move(this.thing === "lamp" ? 0 : this.heat, seconds);
    this.node.classList.toggle("hot", burning);
    this.node.classList.toggle("held", motor.held);
    this.bulb.shine(this.thing === "lamp" ? 1 : 0);
    this.gears.show(motor.angle * SLOW, burning, seconds);
  }

  /** The current above the area, and what it amounts to inside or beside it. */
  write(top, hot) {
    const { labels, now, scene, words, goal } = this;
    const right = SIDE + now.amps * AMP;
    const [middle, beside] = [(SIDE + right) / 2, right + 18];
    const watts = power(goal.volts, goal.amps);
    const all = hot > 0.9; // nothing but heat
    put(labels.amps, middle, top - 14, `${scene.letters ? "I = " : ""}${plain(goal.amps)} A`);
    put(labels.volts, SIDE - 24, (top + FOOT) / 2 + 12, scene.letters ? "V" : "");
    labels.heat.classList.toggle("within", all);
    if (scene.tiles) { // each square says itself how much it is
      say(labels.watts, "");
      say(labels.heat, "");
    } else if (scene.split) {
      const line = FOOT - (FOOT - top) * hot; // motion above it, heat below
      const said = `${words.heat} ${plain(this.heat)} W`;
      put(labels.watts, beside, (top + line) / 2 + 14, all ? "" : `${words.motion} ${plain(watts - this.heat)} W`, "start");
      if (all) put(labels.heat, middle, (top + FOOT) / 2 + 14, said);
      else put(labels.heat, beside, FOOT - 6, said, "start");
    } else {
      const inside = right - SIDE > 130;
      say(labels.heat, "");
      put(labels.watts, inside ? middle : beside, (top + FOOT) / 2 + 14, `${plain(watts)} W`, inside ? "middle" : "start");
    }
  }
}

/** A source whose voltage can be set, with its volts beside it. */
function source() {
  const one = tower({ x: LEFT, foot: FOOT, volt: VOLT, full: BATTERY });
  const volts = text(LEFT - 44, 0, "", { class: "rung", "text-anchor": "end" });
  return {
    node: svg("g", {}, one.node, volts, text(LEFT - 44, FOOT + 4, "0 V", { class: "rung", "text-anchor": "end", style: `fill:${tint(0, true)}` })),
    show(now) {
      one.show(now);
      volts.setAttribute("y", FOOT - now * VOLT + 14);
      volts.style.fill = tint(now / BATTERY, true);
      say(volts, `${Math.round(now)} V`);
    },
  };
}

/** Squares of 1 W: lines that cut the area, a "1 W" in each, and pale places for those to come. */
function tiles() {
  const [wide, high] = [TILE.amps * AMP, TILE.volts * VOLT];
  const all = [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => ({ row, column })));
  const cuts = svg("path", { class: "cut" });
  const names = all.map(({ row, column }) => text(SIDE + (column + 0.5) * wide, FOOT - (row + 0.5) * high + 10, "1 W", { class: "tile-word" }));
  return {
    ghost: svg("g", { class: "tile-ghosts" }, all.map(({ row, column }) => svg("rect", { x: SIDE + column * wide, y: FOOT - (row + 1) * high, width: wide, height: high }))),
    node: svg("g", {}, cuts, names),
    show(volts, amps) {
      const [right, top] = [SIDE + amps * AMP, FOOT - volts * VOLT];
      const across = [1, 2].map((n) => FOOT - n * high).filter((y) => y > top + 4);
      const down = [1, 2].map((n) => SIDE + n * wide).filter((x) => x < right - 4);
      cuts.setAttribute("d", [...across.map((y) => `M${SIDE} ${y}H${right}`), ...down.map((x) => `M${x} ${FOOT}V${top}`)].join(""));
      names.forEach((one, n) => (one.style.opacity = Math.max(all[n].row, all[n].column) < volts / TILE.volts - 0.8 ? 1 : 0));
    },
  };
}

/** A lamp that looks to the right, joined at (0, 0) and (0, 44) like the LED of the kit. */
function bulb() {
  const light = svg("radialGradient", { id: "bulb-light" }, [[0.2, 0.95], [0.55, 0.4], [1, 0]].map(([offset, opacity]) => svg("stop", { offset, "stop-color": "var(--lit)", "stop-opacity": opacity })));
  const glow = svg("circle", { cx: 112, cy: 22, r: 128, fill: "url(#bulb-light)" });
  return {
    node: svg("g", { class: "bulb" }, light, glow, svg("circle", { class: "bulb-glass", cx: 112, cy: 22, r: 58 }), svg("path", { class: "bulb-wire", d: "M0 0H84L92 12L104 -6L112 50L122 -6L130 32L120 44H0" }),
      svg("rect", { class: "bulb-base", x: 18, y: -10, width: 46, height: 64, rx: 7 }), svg("path", { class: "bulb-ridges", d: "M28 -10V54M41 -10V54M54 -10V54" })),
    shine: (part) => (glow.style.opacity = part * 0.8),
  };
}

/** The yellow gear motor, hanging, with a window in its case: there one sees its wire, in which the voltage falls. Too hot, it turns red. */
function hangingMotor() {
  const one = gearMotor();
  const [fade, d] = [new Fade([52, 0], [140, 0]), `M52 106${zigzag(88, 17, { teeth: 9 })}`];
  fade.set(1, 0);
  const red = svg("path", { class: "winding too-warm", d });
  const [x, y] = MOTOR.wheel;
  let warm = 0;
  return {
    node: svg("g", { transform: `translate(${MOTOR.x} ${MOTOR.y}) rotate(90) scale(${MOTOR.size})` }, one.node,
      fade.node, svg("rect", { class: "motor-window", x: 44, y: 78, width: 104, height: 56, rx: 8 }), svg("path", { class: "winding", stroke: fade.paint, d }), red, svg("g", { transform: `translate(${x} ${y}) rotate(90)` }, shoe(113))),
    show(angle, hot, seconds) {
      one.turn(angle);
      warm = follow(warm, hot ? 1 : 0, seconds * 1.6);
      red.style.setProperty("--heat", warm.toFixed(2));
    },
  };
}
