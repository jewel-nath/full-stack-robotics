// The first picture: a robot from the front, without its cover. Its eyes are the sensor, in its chest is its brain, and in the wire between them is a gap.
// As long as the sound is under way the sensor holds its wire at 5 V.

import { sonar } from "../drawing/chip.js";
import { say, svg, text, tint } from "../drawing/draw.js";
import { Stream } from "../drawing/middle.js";
import { stretched } from "../drawing/stretch.js";
import { FULL, LIMITS, PAIR, middle, short } from "./circuit.js";

const [ANSWER, ZERO] = [312, 488]; // x of the two wires: what the sensor says, and 0 V
const [NECK, LEGS] = [168, 482]; // y where they leave the sensor, and where the brain's legs begin
const GAP = [262, 408]; // y of the gap in the answer wire
const [NODE, ENDS] = [394, [250, 356]]; // y where the second resistor begins, and between which the first one stands then
const HEAD = [400, 98]; // the middle of the sensor
const [PERIOD, UP] = [4.2, [0.3, 3.3]]; // s: one sound after the other, and how long each is under way
const RINGS = 3;

export class Face {
  picked = null; // what was put into the gap: a wire, one resistor or two
  time = 0;

  constructor({ names }) {
    const wire = () => svg("path", { class: "wire" });
    this.eyes = sonar(150);
    this.rings = Array.from({ length: 2 * RINGS }, () => svg("circle", { class: "sound" }));
    Object.assign(this, { above: wire(), below: wire(), zero: wire(), across: wire(), first: stretched(0.9), second: stretched(0.9), moving: new Stream(), standing: [new Stream(), new Stream(), new Stream()] });
    this.slot = svg("g", {}, svg("rect", { class: "slot-box", x: ANSWER - 42, y: GAP[0] + 10, width: 84, height: GAP[1] - GAP[0] - 20, rx: 12 }), text(ANSWER, (GAP[0] + GAP[1]) / 2 + 15, "?", { class: "slot-sign" }));
    this.says = text(ANSWER - 18, 238, "", { class: "side-volts", "text-anchor": "end" });
    this.plate = svg("rect", { class: "chip-plate", x: 408, y: 512, width: 126, height: 52, rx: 9 });
    this.reads = text(471, 549, "", { class: "chip-reads" });
    this.brain = svg("g", { class: "chip" }, [ANSWER, 371, 429, ZERO].map((x) => svg("rect", { class: x === ANSWER ? "leg used" : "leg", x: x - 8, y: LEGS, width: 16, height: 26, rx: 3 })), svg("rect", { class: "chip-body", x: 250, y: LEGS + 16, width: 300, height: 112, rx: 14 }), this.plate, this.reads, text(330, 549, names.brain, { class: "chip-name" }), text(400, 594, `Pin: ${names.most} ${LIMITS.most} V`, { class: "chip-limit" }));
    this.node = svg("svg", { class: "face", viewBox: "0 0 800 700", role: "group" }, this.rings,
      [136, 616].map((x) => svg("rect", { class: "tyre-front", x, y: 436, width: 48, height: 232, rx: 18 })), svg("rect", { class: "robot-body", x: 184, y: NECK + 6, width: 432, height: 482, rx: 40 }), svg("rect", { class: "neck", x: 356, y: NECK - 14, width: 88, height: 24 }), svg("rect", { class: "chest", x: 212, y: NECK + 34, width: 376, height: 426, rx: 24 }),
      this.zero, this.above, this.below, this.across, svg("g", { transform: `translate(${HEAD.join(" ")})` }, this.eyes.node), this.slot, this.first.node, this.second.node, this.brain, this.standing.map((one) => one.node), this.moving.node, this.says,
      text(ANSWER - 20, LEGS - 12, "Pin", { class: "pin-word", "text-anchor": "end" }), text(ZERO + 18, 238, "0 V", { class: "side-volts", "text-anchor": "start", style: `fill:${tint(0, true)}` }), text(582, 106, names.sensor, { class: "source-name", "text-anchor": "start" }));
  }

  /** `picked`: what is in the gap already, or null. */
  open(picked) {
    this.picked = picked;
    this.time = 0;
  }

  update(seconds) {
    this.time += seconds;
    const now = this.time % PERIOD;
    const up = now >= UP[0] && now < UP[1];
    this.sound(now);
    const { picked } = this;
    const [closed, two] = [picked !== null, picked === 2];
    const high = up ? FULL : 0;
    const pin = two ? middle(high, ...PAIR) : high;
    const set = (one, d, volts) => {
      one.setAttribute("d", d);
      one.style.stroke = volts === null ? "" : tint(volts / FULL);
    };
    const [from, to] = two ? ENDS : GAP;
    set(this.above, `M${ANSWER} ${NECK - 24}V${picked === 0 ? LEGS : from}`, high);
    set(this.below, picked === 0 ? "" : `M${ANSWER} ${to}V${LEGS}`, closed ? pin : null);
    set(this.zero, `M${ZERO} ${NECK - 24}V${LEGS}`, 0);
    set(this.across, two ? `M${ANSWER} ${NODE}h26` : "", null);
    this.slot.classList.toggle("away", closed);
    this.first.node.classList.toggle("away", !closed || picked === 0);
    this.second.node.classList.toggle("away", !two);
    const one = this.first.lay([ANSWER, from], [ANSWER, to], 100);
    this.first.shade(high / FULL, pin / FULL);
    const other = this.second.lay([ANSWER + 6, NODE], [ZERO - 6, NODE], 200);
    this.second.shade(pin / FULL, 0);
    if (two) this.across.style.stroke = tint(pin / FULL);
    this.flow(two, up, one, other, from, to, seconds);
    say(this.says, `${high} V`);
    this.says.style.fill = tint(high / FULL, true);
    say(this.reads, closed ? `${short(pin)} V` : "?");
    this.brain.dataset.feels = !closed ? "low" : pin > LIMITS.most ? "over" : pin >= LIMITS.least ? "noticed" : "low";
  }

  /** Beads run only where there is a way back: through both resistors. Elsewhere they stand. */
  flow(two, up, one, other, from, to, seconds) {
    const top = [ANSWER, NECK - 24];
    this.moving.node.classList.toggle("away", !two);
    if (two) this.moving.run([top, ...one, ...other, [ZERO, NODE], [ZERO, NECK - 24]], up ? 60 * seconds : 0);
    const stand = [this.picked === null ? [top, [ANSWER, from]] : two ? null : [top, ...(this.picked === 0 ? [] : one), [ANSWER, LEGS]], two ? [[ANSWER, NODE + 16], [ANSWER, LEGS]] : null, two ? [[ZERO, NODE + 18], [ZERO, LEGS]] : [[ZERO, NECK - 24], [ZERO, LEGS]]];
    this.standing.forEach((row, n) => {
      row.node.classList.toggle("away", !stand[n]);
      if (stand[n]) row.run(stand[n], 0);
    });
  }

  /** Rings that leave the left eye, and a little later those that come back into the right one. */
  sound(now) {
    const { eyes, r } = this.eyes;
    this.rings.forEach((ring, n) => {
      const back = n >= RINGS;
      const part = (now - (back ? UP[1] - 1.5 : UP[0]) - (n % RINGS) * 0.24) / 1.02; // of its way
      const seen = part > 0 && part < 1;
      ring.style.opacity = seen ? 0.85 * (back ? part : 1 - part) : 0;
      if (!seen) return;
      const [x, y] = eyes[Number(back)];
      for (const [name, value] of Object.entries({ cx: HEAD[0] + x, cy: HEAD[1] + y, r: r + (back ? 1 - part : part) * 130 })) ring.setAttribute(name, value);
    });
  }
}
