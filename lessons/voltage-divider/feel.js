// Two resistors of which one changes by itself: a knob, which is one long resistor with a finger on it, and a light sensor. Both stand on the brain's own
// 3.3 V, in the colours and at the height that 3.3 V have in the main picture.

import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { potentiometer } from "../drawing/knob.js";
import { tower } from "../drawing/ladder.js";
import { Stream } from "../drawing/middle.js";
import { robot } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { FIXED, FULL, KNOB, LIGHTS, OWN, TURN, middle, short } from "./circuit.js";

const [LEFT, FOOT, BOTTOM, VOLT] = [132, 604, 648, 97.6]; // of the loop, and units for a volt, as in the main picture
const y = (volts) => FOOT - volts * VOLT;
const TOP = y(OWN) - 54; // of the upper wire
const [KNOBS, LIGHT] = [286, 330]; // x of the resistors
const ENDS = { knob: 462, light: 500 }; // x where the middle wire ends
const BENDS = 9; // at most
const BEADS = 5200; // beads a second at 1 A: these currents are the smallest of the lesson
const [PLACE, RING] = [[640, 262], 112]; // the middle of the opened knob, and how large it is
const LEGS = PLACE[1] + RING + 78; // y where its legs end
const ROOM = { x: 480, y: 76, wide: 300, high: 190 }; // where the robot stands, bright or dark. Clear of the button that holds the picture still
const LIT = { bright: 1, dim: 0.45, dark: 0 }; // how light it is there. Only to be seen

export class Feel {
  angle = 100; // degrees
  light = "bright";
  below = false; // whether the light sensor is the lower one
  now = null; // V of the middle wire, on its way

  constructor({ names, middle: name }) {
    Object.assign(this, { names, called: name });
    this.cell = tower({ x: LEFT, foot: FOOT, volt: VOLT, full: FULL });
    this.cell.show(OWN);
    const wire = (volts) => svg("path", { class: "wire", style: `stroke:${tint(volts / FULL)}` });
    Object.assign(this, { high: wire(OWN), low: wire(0), out: wire(0), whole: stretched(), upper: stretched(), lower: stretched(), beads: new Stream(), standing: new Stream() });
    this.finger = svg("path", { class: "slide-finger", d: "M0 0L30 -17V17Z" });
    this.pot = potentiometer(RING);
    this.leg = svg("path", { class: "wire", d: `M${PLACE[0]} ${LEGS}v62` }); // the middle one goes on to its name
    this.volts = text(0, 0, "", { class: "middle-height" });
    this.name = text(0, 0, name, { class: "middle-name" });
    this.labels = [0, 1].map(() => text(0, 0, "", { class: "middle-ohms", "text-anchor": "end" }));
    this.turned = text(PLACE[0], PLACE[1] - 160, "", { class: "goal-words" });
    this.room = room();
    this.rays = svg("path", { class: "rays", d: [0, 32].map((aside) => `M${94 + aside} -68L${58 + aside} -32m0 -14v14h14`).join("") });
    const rungs = [[OWN, 14], [0, 4]].map(([volts, down]) => text(LEFT - 44, y(volts) + down, `${volts} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(volts / FULL, true)}` }));
    const end = (x, volts) => text(PLACE[0] + x, LEGS + 38, `${volts} V`, { class: "side-volts", style: `fill:${tint(volts / FULL, true)}` });
    this.asKnob = svg("g", {}, this.whole.node, this.finger, this.leg, svg("g", { transform: `translate(${PLACE.join(" ")})` }, this.pot.node), this.turned, end(-48, 0), end(56, OWN), text(PLACE[0], LEGS + 100, name, { class: "middle-name" }));
    this.asLight = svg("g", {}, this.upper.node, this.lower.node, this.rays, this.room.node, this.labels);
    this.node = svg("svg", { class: "feel", viewBox: "0 0 800 700", role: "group" }, this.high, this.low, this.out, this.cell.node, rungs, text(92, TOP - 26, names.own, { class: "source-name", "text-anchor": "start" }), this.asKnob, this.asLight, this.standing.node, this.beads.node, this.name, this.volts);
  }

  open(key) {
    this.kind = key === "learn-13" ? "knob" : "light";
    this.below = key === "practice-2";
    this.light = "bright";
    this.now = null;
    this.asKnob.classList.toggle("away", this.kind !== "knob");
    this.asLight.classList.toggle("away", this.kind !== "light");
  }

  /** The upper and the lower resistor now, in Ω. */
  get pair() {
    if (this.kind === "knob") return [(KNOB * (TURN - this.angle)) / TURN, (KNOB * this.angle) / TURN];
    const own = LIGHTS[this.light];
    return this.below ? [FIXED, own] : [own, FIXED];
  }

  update(seconds) {
    const [upper, lower] = this.pair;
    const goal = middle(OWN, upper, lower);
    this.now = this.now === null ? goal : follow(this.now, goal, seconds * (this.kind === "knob" ? 14 : 4));
    if (Math.abs(this.now - goal) < 0.004) this.now = goal;
    const { now } = this;
    const x = this.kind === "knob" ? KNOBS : LIGHT;
    const here = y(now);
    this.high.setAttribute("d", `M${LEFT} ${y(OWN)}V${TOP}H${x}V${y(OWN)}`);
    this.low.setAttribute("d", `M${x} ${FOOT}V${BOTTOM}H${LEFT}V${FOOT}`);
    const start = this.kind === "knob" ? x + 62 : x;
    const end = ENDS[this.kind];
    this.out.setAttribute("d", `M${start} ${here}H${end}`);
    this.out.style.stroke = tint(now / FULL);
    const inside = this.kind === "knob" ? this.turn(x, here, now) : this.shine(x, here, now, upper, lower, seconds);
    this.beads.run([[LEFT, FOOT], [LEFT, TOP], [x, TOP], ...inside, [x, BOTTOM], [LEFT, BOTTOM], [LEFT, FOOT]], (OWN / (upper + lower)) * BEADS * 36 * seconds);
    this.standing.run([[start + 14, here], [end, here]], 0);
    const middleOf = (start + end) / 2 + (this.kind === "knob" ? 12 : 36); // clear of the resistor and of the finger
    const deep = here > FOOT - 44; // below it would stand on the wire back
    put(this.name, middleOf, here - 22, this.called);
    put(this.volts, middleOf, deep ? here - 70 : here + 46, `${this.kind === "knob" || now === OWN / 2 ? short(now) : now.toFixed(1)} V`);
    this.volts.style.fill = tint(now / FULL, true);
  }

  turn(x, here, now) {
    const corners = this.whole.lay([x, y(OWN)], [x, FOOT], (KNOB / 1000) * 100);
    this.whole.shade(OWN / FULL, 0);
    this.finger.setAttribute("transform", `translate(${x + 32} ${here})`);
    this.pot.show(this.angle, OWN / FULL);
    this.leg.style.stroke = tint(now / FULL);
    say(this.turned, `${this.angle}°`);
    return corners;
  }

  shine(x, here, now, upper, lower, seconds) {
    const bends = (ohms, tall) => Math.min(ohms / 25, BENDS * 100, tall * 4); // one for each 2.5 kΩ, as far as there is room
    const inside = [...this.upper.lay([x, y(OWN)], [x, here], bends(upper, here - y(OWN))), ...this.lower.lay([x, here], [x, FOOT], bends(lower, FOOT - here))];
    this.upper.shade(OWN / FULL, now / FULL);
    this.lower.shade(now / FULL, 0);
    const seen = (tall) => Math.max(0, Math.min(1, (tall - 14) / 20));
    this.upper.node.style.opacity = seen(here - y(OWN));
    this.lower.node.style.opacity = seen(FOOT - here);
    const kilo = (ohms) => `${short(ohms / 1000)} kΩ`;
    const own = this.below ? (here + FOOT) / 2 : (y(OWN) + here) / 2; // the middle of the light sensor
    const other = this.below ? (y(OWN) + here) / 2 : (here + FOOT) / 2;
    put(this.labels[0], x - 58, own + 10, kilo(LIGHTS[this.light]), "end");
    put(this.labels[1], x - 58, other + 10, kilo(FIXED), "end");
    this.rays.setAttribute("transform", `translate(${x} ${own}) scale(1 ${this.below ? -1 : 1})`); // from the side where the middle wire is not
    this.rays.style.opacity = LIT[this.light];
    this.room.show(this.light, seconds);
    return inside;
  }
}

/** The room where the robot stands: a lamp shines, or the moon, and then the robot switches on its own light. */
function room() {
  const { x, y: top, wide, high } = ROOM;
  const floor = top + high - 26;
  const one = robot();
  const sun = svg("g", { class: "lamp-sun", transform: `translate(${x + 60} ${top + 58})` }, svg("circle", { r: 24 }), svg("path", { d: Array.from({ length: 8 }, (_, n) => `M${(34 * Math.cos((n * Math.PI) / 4)).toFixed(1)} ${(34 * Math.sin((n * Math.PI) / 4)).toFixed(1)}L${(46 * Math.cos((n * Math.PI) / 4)).toFixed(1)} ${(46 * Math.sin((n * Math.PI) / 4)).toFixed(1)}`).join("") }));
  const moon = svg("path", { class: "moon", d: `M${x + 66} ${top + 34}a26 26 0 1 0 22 40a22 22 0 0 1 -22 -40Z` });
  const beam = svg("path", { class: "beam", d: `M${x + 176} ${floor - 62}L${x + wide} ${floor - 104}V${floor - 10}Z` });
  const wall = svg("rect", { class: "room-wall", x, y: top, width: wide, height: high, rx: 18 });
  const node = svg("g", { class: "room" }, wall, svg("path", { class: "room-floor", d: `M${x + 2} ${floor}H${x + wide - 2}` }), sun, moon, beam, svg("g", { transform: `translate(${x + 112} ${floor}) scale(0.94)` }, one.node));
  let bright = 1;
  return {
    node,
    show(light, seconds) {
      bright = follow(bright, LIT[light], seconds * 5);
      wall.style.fill = `color-mix(in srgb, var(--paper) ${(bright * 100).toFixed(0)}%, var(--ink))`;
      sun.style.opacity = bright;
      moon.style.opacity = 1 - Math.min(1, bright * 3);
      beam.style.opacity = 0.9 * (1 - Math.min(1, bright * 3));
      node.classList.toggle("night", bright < 0.2);
    },
  };
}
